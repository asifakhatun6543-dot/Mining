import fitz
import os
import re
import uuid
from typing import Dict, Any, List, Tuple
from .schemas import DocumentInfo, PageAnalysis, TextBlock, TextLine, TextSpan

class PDFAnalyzer:
    """Analyzes PDF documents to inspect structure, text spans, fonts, and classification."""

    @staticmethod
    def classify_selection_type(bbox: List[float], line_count: int, avg_font_size: float) -> str:
        """Automatically classifies an editable text object as 'compact-block' or 'vertical-rect'."""
        raw_w = max(1.0, float(bbox[2]) - float(bbox[0]))
        raw_h = max(1.0, float(bbox[3]) - float(bbox[1]))
        f_size = max(6.0, float(avg_font_size or 12.0))
        if line_count > 1 or raw_h >= f_size * 1.85 or (raw_h / raw_w >= 0.95 and raw_h >= 22.0):
            return "vertical-rect"
        return "compact-block"

    @staticmethod
    def group_text_lines_intelligently(lines: List[TextLine]) -> List[TextBlock]:
        """Groups extracted lines into paragraph/column blocks by distance, alignment, and line spacing."""
        if not lines:
            return []

        sorted_lines = sorted(lines, key=lambda ln: (round(ln.bbox[1], 1), round(ln.bbox[0], 1)))
        groups: List[List[TextLine]] = []

        for ln in sorted_lines:
            ln_size = max([sp.size for sp in ln.spans] or [12.0])
            placed = False
            for grp in reversed(groups):
                prev = grp[-1]
                prev_size = max([sp.size for sp in prev.spans] or [12.0])
                ref_size = max(ln_size, prev_size)

                v_gap = ln.bbox[1] - prev.bbox[3]
                if v_gap > max(6.0, ref_size * 1.35) or v_gap < -ref_size * 0.55:
                    continue
                if abs(ln_size - prev_size) > max(3.0, prev_size * 0.35):
                    continue

                # Require horizontal overlap so separate table columns are not merged
                if min(prev.bbox[2], ln.bbox[2]) <= max(prev.bbox[0], ln.bbox[0]):
                    continue

                prev_cx = (prev.bbox[0] + prev.bbox[2]) * 0.5
                ln_cx = (ln.bbox[0] + ln.bbox[2]) * 0.5
                align_tol = max(14.0, ref_size * 1.2)
                aligned = (
                    abs(ln.bbox[0] - prev.bbox[0]) <= align_tol
                    or abs(ln_cx - prev_cx) <= align_tol
                    or abs(ln.bbox[2] - prev.bbox[2]) <= align_tol
                )
                # Determine if this group is a narrow/vertical column (max 2 lines) or compact block (max 3 lines)
                grp_x0 = min(g.bbox[0] for g in grp)
                grp_x1 = max(g.bbox[2] for g in grp)
                grp_w = max(1.0, grp_x1 - grp_x0)
                is_narrow_vertical = grp_w < max(140.0, ref_size * 11.0)
                max_group_lines = 2 if is_narrow_vertical else 3
                if len(grp) >= max_group_lines:
                    continue

                if aligned:
                    grp.append(ln)
                    placed = True
                    break
            if not placed:
                groups.append([ln])

        blocks: List[TextBlock] = []
        for grp in groups:
            x0 = round(min(ln.bbox[0] for ln in grp), 2)
            y0 = round(min(ln.bbox[1] for ln in grp), 2)
            x1 = round(max(ln.bbox[2] for ln in grp), 2)
            y1 = round(max(ln.bbox[3] for ln in grp), 2)
            bbox = [x0, y0, x1, y1]
            avg_size = sum(sp.size for ln in grp for sp in ln.spans) / max(1, sum(len(ln.spans) for ln in grp))
            sel_type = PDFAnalyzer.classify_selection_type(bbox, len(grp), avg_size)
            blocks.append(TextBlock(
                bbox=bbox,
                lines=grp,
                text="\n".join(ln.text for ln in grp),
                type=0,
                selection_type=sel_type
            ))
        return blocks

    @staticmethod
    def analyze_document(file_path: str, original_filename: str) -> Tuple[DocumentInfo, List[PageAnalysis]]:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"PDF file not found at: {file_path}")

        try:
            doc = fitz.open(file_path)
        except Exception as e:
            raise ValueError(f"Unable to read PDF file: {str(e)}")

        is_encrypted = doc.is_encrypted
        if is_encrypted and not doc.authenticate(""):
            doc.close()
            raise ValueError("Document is password protected and cannot be opened without credentials.")

        page_count = len(doc)
        page_dimensions = []
        page_analyses: List[PageAnalysis] = []
        all_detected_fonts = set()
        scanned_page_count = 0
        mixed_page_count = 0
        total_word_count = 0
        unsupported_features = []

        # Check for XFA forms or heavy 3D/portfolio features
        if getattr(doc, "is_form_pdf", False) or doc.is_repaired:
            if doc.is_repaired:
                unsupported_features.append("PDF was damaged and automatically repaired on open.")

        for pno in range(page_count):
            page = doc[pno]
            rect = page.rect
            page_dimensions.append({"width": round(rect.width, 2), "height": round(rect.height, 2)})
            
            # Analyze text and images
            text_page = page.get_text("dict")
            image_list = page.get_images(full=True)
            has_images = len(image_list) > 0
            
            # Build intelligent font resolution dictionary for this page from PDF font resources
            page_font_map: Dict[str, str] = {}
            has_serif_in_page = False
            try:
                for f_info in page.get_fonts():
                    # f_info format: (xref, ext, type, basefont, name, encoding)
                    xref, ext, ftype, basefont, fname, enc = f_info[:6]
                    clean_base = re.sub(r'^[A-Za-z0-9]{6}\+', '', str(basefont or '')).strip()
                    if fname:
                        page_font_map[fname] = clean_base
                    if basefont:
                        page_font_map[basefont] = clean_base
                    page_font_map[str(xref)] = clean_base
                    if any(k in clean_base.lower() for k in [
                        "times", "roman", "serif", "cambria", "georgia", "garamond",
                        "baskerville", "palatino", "minion", "century", "bookman", "lora",
                        "merriweather", "nimbusrom", "freeserif", "liberationserif", "ptserif", "tinos"
                    ]):
                        has_serif_in_page = True
            except Exception:
                pass

            blocks: List[TextBlock] = []
            extracted_lines: List[TextLine] = []
            page_fonts = set()
            page_word_count = 0

            raw_blocks = text_page.get("blocks", [])
            for b in raw_blocks:
                b_type = b.get("type", 0)
                b_bbox = [round(v, 2) for v in b.get("bbox", [0, 0, 0, 0])]
                b_lines: List[TextLine] = []
                b_text_parts = []

                if b_type == 0:  # Text block
                    for line in b.get("lines", []):
                        l_bbox = [round(v, 2) for v in line.get("bbox", [0, 0, 0, 0])]
                        l_spans: List[TextSpan] = []
                        l_text_parts = []

                        for span in line.get("spans", []):
                            span_text = span.get("text", "")
                            if not span_text.strip():
                                continue

                            s_bbox = [round(v, 2) for v in span.get("bbox", [0, 0, 0, 0])]
                            raw_font = span.get("font") or ""
                            resolved_font = page_font_map.get(raw_font, raw_font)
                            if not resolved_font or resolved_font.lower() in ("unknown", "none"):
                                resolved_font = raw_font or ("Times-Roman" if has_serif_in_page else "Helvetica")

                            clean_font = re.sub(r'^[A-Za-z0-9]{6}\+', '', resolved_font).strip()
                            s_font = clean_font or "Helvetica"

                            s_size = round(span.get("size", 12.0), 2)
                            s_color = span.get("color", 0)
                            s_flags = span.get("flags", 0)
                            s_origin = [round(v, 2) for v in span.get("origin", [s_bbox[0], s_bbox[3]])]

                            # Intelligent Serif and Monospace classification
                            font_lower = s_font.lower()
                            is_serif = (s_flags & 4 != 0) or any(k in font_lower for k in [
                                "times", "roman", "serif", "cambria", "georgia", "garamond",
                                "baskerville", "palatino", "minion", "century", "bookman", "lora",
                                "merriweather", "nimbusrom", "freeserif", "liberationserif", "ptserif", "tinos"
                            ])
                            is_mono = (s_flags & 8 != 0) or any(k in font_lower for k in [
                                "courier", "mono", "consolas", "code", "typewriter", "menlo", "fira", "jetbrains"
                            ])

                            if is_serif:
                                s_flags = s_flags | 4
                                if "times" in font_lower or "roman" in font_lower:
                                    s_font = "Times-Roman"
                            elif is_mono:
                                s_flags = s_flags | 8
                            elif has_serif_in_page and (s_font.lower() in ("helvetica", "arial", "f1", "t1_0", "tt0", "")):
                                # If page is predominantly serif circular/document, default to Times-Roman
                                s_flags = s_flags | 4
                                s_font = "Times-Roman"

                            page_fonts.add(s_font)
                            all_detected_fonts.add(s_font)
                            words_in_span = len(span_text.split())
                            page_word_count += words_in_span

                            s_sel_type = PDFAnalyzer.classify_selection_type(s_bbox, 1, s_size)
                            l_spans.append(TextSpan(
                                text=span_text,
                                bbox=s_bbox,
                                font=s_font,
                                size=s_size,
                                color=s_color,
                                flags=s_flags,
                                origin=s_origin,
                                baseline_y=s_origin[1],
                                selection_type=s_sel_type
                            ))
                            l_text_parts.append(span_text)

                        line_text = " ".join(l_text_parts)
                        if l_spans:
                            line_obj = TextLine(
                                bbox=l_bbox,
                                spans=l_spans,
                                text=line_text,
                                baseline_y=l_spans[0].baseline_y
                            )
                            b_lines.append(line_obj)
                            extracted_lines.append(line_obj)
                            b_text_parts.append(line_text)

                if b_type == 1:
                    blocks.append(TextBlock(
                        bbox=b_bbox,
                        lines=[],
                        text="",
                        type=1,
                        selection_type="compact-block"
                    ))

            blocks = PDFAnalyzer.group_text_lines_intelligently(extracted_lines) + blocks

            total_word_count += page_word_count
            has_text = page_word_count > 0

            # Classification: Scanned vs Native Text vs Mixed
            is_scanned = False
            if has_images and page_word_count < 15:
                # Page is predominantly an image with little or no extractable text
                is_scanned = True
                scanned_page_count += 1
            elif has_images and has_text:
                mixed_page_count += 1

            page_analysis = PageAnalysis(
                page_number=pno,
                width=round(rect.width, 2),
                height=round(rect.height, 2),
                rotation=page.rotation,
                has_text=has_text,
                has_images=has_images,
                is_scanned=is_scanned,
                word_count=page_word_count,
                blocks=blocks,
                fonts=sorted(list(page_fonts))
            )
            page_analyses.append(page_analysis)

        is_doc_scanned = (scanned_page_count == page_count and page_count > 0)
        is_doc_mixed = (mixed_page_count > 0 or (scanned_page_count > 0 and not is_doc_scanned))
        has_insufficient_text = (total_word_count < (page_count * 10))

        doc_info = DocumentInfo(
            document_id=str(uuid.uuid4()),
            filename=original_filename,
            page_count=page_count,
            page_dimensions=page_dimensions,
            is_encrypted=is_encrypted,
            is_scanned=is_doc_scanned,
            is_mixed=is_doc_mixed,
            metadata=dict(doc.metadata or {}),
            detected_fonts=sorted(list(all_detected_fonts)),
            has_insufficient_text=has_insufficient_text,
            unsupported_features=unsupported_features
        )

        doc.close()
        return doc_info, page_analyses
