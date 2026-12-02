import os
import re
import shutil
import subprocess
import tempfile
import uuid
import zipfile
from typing import Any, Dict, List, Optional, Tuple

import fitz

INTEGRITY_DISCLOSURE = (
    "Converted files are reconstructed editable copies, not authenticated originals. "
    "Conversion does not preserve original PDF digital-signature validity."
)


class ConversionError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class DocumentConversionService:
    """
    Layout-aware document conversion service for all 6 directions:
    - Office -> PDF: LibreOffice Headless (full formatting, tables, charts, images)
    - PDF -> Office: pdf2docx / PyMuPDF + openpyxl / python-pptx
    """

    SUPPORTED_DIRECTIONS = {
        "pdf-to-word",
        "word-to-pdf",
        "pdf-to-excel",
        "excel-to-pdf",
        "pdf-to-pptx",
        "pptx-to-pdf",
    }

    @staticmethod
    def find_libreoffice() -> Optional[str]:
        for cmd in ("soffice", "libreoffice"):
            found = shutil.which(cmd)
            if found:
                return found
        for win_path in (
            r"C:\Program Files\LibreOffice\program\soffice.exe",
            r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
        ):
            if os.path.exists(win_path):
                return win_path
        return None

    @staticmethod
    def get_capabilities() -> Dict[str, Any]:
        soffice = DocumentConversionService.find_libreoffice()
        has_pdf2docx = False
        has_openpyxl = False
        has_pptx = False
        has_docx = False
        try:
            import pdf2docx  # noqa: F401
            has_pdf2docx = True
        except ImportError:
            pass
        try:
            import openpyxl  # noqa: F401
            has_openpyxl = True
        except ImportError:
            pass
        try:
            import pptx  # noqa: F401
            has_pptx = True
        except ImportError:
            pass
        try:
            import docx  # noqa: F401
            has_docx = True
        except ImportError:
            pass

        return {
            "libreoffice_headless": bool(soffice),
            "libreoffice_path": soffice,
            "pdf2docx": has_pdf2docx,
            "openpyxl": has_openpyxl,
            "python_pptx": has_pptx,
            "python_docx": has_docx,
            "pymupdf": True,
            "office_to_pdf_ready": bool(soffice),
            "pdf_to_office_ready": True,
            "integrity_disclosure": INTEGRITY_DISCLOSURE,
        }

    @staticmethod
    def inspect_pdf_permissions(pdf_path: str) -> Dict[str, Any]:
        doc = fitz.open(pdf_path)
        try:
            if doc.is_encrypted and not doc.authenticate(""):
                raise ConversionError(
                    "PDF is password-protected/encrypted and cannot be converted without authorization credentials.",
                    status_code=403,
                )
            has_sig = False
            for page in doc:
                for w in (page.widgets() or []):
                    if getattr(w, "field_type", None) == fitz.PDF_WIDGET_TYPE_SIGNATURE:
                        has_sig = True
                        break
                if has_sig:
                    break
            # Also check AcroForm /Sig dictionaries
            if not has_sig:
                try:
                    for xref in range(1, doc.xref_length()):
                        obj_str = doc.xref_object(xref, compressed=False)
                        if "/Type /Sig" in obj_str or "/FT /Sig" in obj_str:
                            has_sig = True
                            break
                except Exception:
                    pass
            return {
                "page_count": len(doc),
                "has_digital_signature": has_sig,
                "permissions": doc.permissions,
            }
        finally:
            doc.close()

    @staticmethod
    def validate_output_file(out_path: str, expected_ext: str) -> None:
        if not os.path.exists(out_path) or os.path.getsize(out_path) == 0:
            raise ConversionError("Conversion produced an empty output file.", status_code=500)
        with open(out_path, "rb") as f:
            head = f.read(8)
        if expected_ext == ".pdf":
            if not head.startswith(b"%PDF-"):
                raise ConversionError("Converted output is not a valid PDF.", status_code=500)
        elif expected_ext in (".docx", ".xlsx", ".pptx"):
            if not zipfile.is_zipfile(out_path):
                raise ConversionError(f"Converted output is not a valid OpenXML {expected_ext} package.", status_code=500)

    @staticmethod
    def office_to_pdf(input_path: str, job_dir: str, timeout_sec: int = 120) -> Tuple[str, Dict[str, Any]]:
        soffice = DocumentConversionService.find_libreoffice()
        if not soffice:
            raise ConversionError(
                "LibreOffice Headless (soffice) is not installed on this server. "
                "Full-document Office-to-PDF rendering requires LibreOffice Headless (see backend/Dockerfile).",
                status_code=503,
            )

        profile_dir = os.path.join(job_dir, "lo_profile")
        os.makedirs(profile_dir, exist_ok=True)
        cmd = [
            soffice,
            "--headless",
            "--norestore",
            "--nodefault",
            "--nofirststartwizard",
            f"-env:UserInstallation=file://{profile_dir}",
            "--convert-to",
            "pdf",
            "--outdir",
            job_dir,
            input_path,
        ]
        try:
            proc = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                timeout=timeout_sec,
                check=False,
            )
        except subprocess.TimeoutExpired:
            raise ConversionError("LibreOffice conversion timed out.", status_code=504)

        base_name = os.path.splitext(os.path.basename(input_path))[0]
        out_pdf = os.path.join(job_dir, f"{base_name}.pdf")
        if proc.returncode != 0 or not os.path.exists(out_pdf):
            err_msg = proc.stderr.decode("utf-8", errors="replace").strip()
            raise ConversionError(
                f"LibreOffice failed to render document to PDF (code {proc.returncode}): {err_msg or 'unknown error'}",
                status_code=500,
            )

        DocumentConversionService.validate_output_file(out_pdf, ".pdf")
        return out_pdf, {
            "engine": "libreoffice-headless",
            "integrity_notice": INTEGRITY_DISCLOSURE,
            "limitations": "Custom system fonts not installed in the container may be substituted by Liberation/DejaVu metrics.",
        }

    @staticmethod
    def pdf_to_word(input_path: str, job_dir: str) -> Tuple[str, Dict[str, Any]]:
        meta = DocumentConversionService.inspect_pdf_permissions(input_path)
        out_docx = os.path.join(job_dir, os.path.splitext(os.path.basename(input_path))[0] + ".docx")

        try:
            from pdf2docx import Converter
            cv = Converter(input_path)
            cv.convert(out_docx)
            cv.close()
            DocumentConversionService.validate_output_file(out_docx, ".docx")
            return out_docx, {
                "engine": "pdf2docx",
                "has_digital_signature": meta["has_digital_signature"],
                "integrity_notice": INTEGRITY_DISCLOSURE,
                "limitations": "Complex multi-layered vector graphics or scanned pages without OCR may require manual adjustment.",
            }
        except ImportError:
            pass

        # Structured PyMuPDF + python-docx layout reconstruction fallback
        try:
            from docx import Document
            from docx.shared import Pt
        except ImportError:
            raise ConversionError("Neither pdf2docx nor python-docx is installed on server.", status_code=503)

        pdf_doc = fitz.open(input_path)
        word_doc = Document()
        try:
            for p_idx, page in enumerate(pdf_doc):
                if p_idx > 0:
                    word_doc.add_page_break()
                text_dict = page.get_text("dict")
                for block in text_dict.get("blocks", []):
                    if block.get("type") != 0:
                        continue
                    lines_text = []
                    max_size = 11.0
                    is_bold = False
                    for ln in block.get("lines", []):
                        spans_txt = [sp.get("text", "") for sp in ln.get("spans", []) if sp.get("text", "").strip()]
                        if spans_txt:
                            lines_text.append(" ".join(spans_txt))
                        for sp in ln.get("spans", []):
                            max_size = max(max_size, float(sp.get("size", 11.0)))
                            if sp.get("flags", 0) & 16:
                                is_bold = True
                    if not lines_text:
                        continue
                    p = word_doc.add_paragraph()
                    run = p.add_run("\n".join(lines_text))
                    run.font.size = Pt(round(max_size, 1))
                    run.bold = is_bold
            word_doc.save(out_docx)
        finally:
            pdf_doc.close()

        DocumentConversionService.validate_output_file(out_docx, ".docx")
        return out_docx, {
            "engine": "pymupdf-python-docx",
            "has_digital_signature": meta["has_digital_signature"],
            "integrity_notice": INTEGRITY_DISCLOSURE,
            "limitations": "Install pdf2docx for full table/image/column layout reconstruction.",
        }

    @staticmethod
    def pdf_to_excel(input_path: str, job_dir: str) -> Tuple[str, Dict[str, Any]]:
        meta = DocumentConversionService.inspect_pdf_permissions(input_path)
        try:
            import openpyxl
            from openpyxl.styles import Font, PatternFill
        except ImportError:
            raise ConversionError("openpyxl is not installed on server.", status_code=503)

        out_xlsx = os.path.join(job_dir, os.path.splitext(os.path.basename(input_path))[0] + ".xlsx")
        pdf_doc = fitz.open(input_path)
        wb = openpyxl.Workbook()
        wb.remove(wb.active)

        num_re = re.compile(r"^[-+]?\$?\d{1,3}(?:,\d{3})*(?:\.\d+)?%?$|^[-+]?\d+(?:\.\d+)?$")
        try:
            for p_idx, page in enumerate(pdf_doc):
                ws = wb.create_sheet(title=f"Page_{p_idx + 1}")
                tables = []
                if hasattr(page, "find_tables"):
                    try:
                        tables = page.find_tables().tables or []
                    except Exception:
                        tables = []

                row_cursor = 1
                if tables:
                    for tbl in tables:
                        extracted = tbl.extract() or []
                        for r_i, row in enumerate(extracted):
                            for c_i, cell in enumerate(row):
                                val_str = (cell or "").strip()
                                val: Any = val_str
                                if val_str and num_re.match(val_str):
                                    try:
                                        cleaned = val_str.replace(",", "").replace("$", "").replace("%", "")
                                        val = float(cleaned) / 100.0 if val_str.endswith("%") else (int(cleaned) if "." not in cleaned else float(cleaned))
                                    except ValueError:
                                        val = val_str
                                c = ws.cell(row=row_cursor, column=c_i + 1, value=val)
                                if r_i == 0:
                                    c.font = Font(bold=True)
                                    c.fill = PatternFill("solid", fgColor="E2E8F0")
                            row_cursor += 1
                        row_cursor += 1
                else:
                    # Fallback: cluster lines by Y and split by 2+ spaces or X gaps
                    words = page.get_text("words") or []
                    words.sort(key=lambda w: (round(w[1], 1), w[0]))
                    lines: List[List[Any]] = []
                    for w in words:
                        if not lines or abs(w[1] - lines[-1][0][1]) > 5.0:
                            lines.append([w])
                        else:
                            lines[-1].append(w)
                    for ln in lines:
                        ln.sort(key=lambda w: w[0])
                        col = 1
                        buf = [ln[0][4]]
                        for idx in range(1, len(ln)):
                            if ln[idx][0] - ln[idx - 1][2] > 14.0:
                                ws.cell(row=row_cursor, column=col, value=" ".join(buf))
                                col += 1
                                buf = [ln[idx][4]]
                            else:
                                buf.append(ln[idx][4])
                        ws.cell(row=row_cursor, column=col, value=" ".join(buf))
                        row_cursor += 1

            if len(wb.sheetnames) == 0:
                wb.create_sheet(title="Sheet1")
            wb.save(out_xlsx)
        finally:
            pdf_doc.close()

        DocumentConversionService.validate_output_file(out_xlsx, ".xlsx")
        return out_xlsx, {
            "engine": "pymupdf-openpyxl",
            "has_digital_signature": meta["has_digital_signature"],
            "integrity_notice": INTEGRITY_DISCLOSURE,
            "limitations": "Scanned image tables without OCR text cannot be extracted into cells.",
        }

    @staticmethod
    def pdf_to_pptx(input_path: str, job_dir: str) -> Tuple[str, Dict[str, Any]]:
        meta = DocumentConversionService.inspect_pdf_permissions(input_path)
        try:
            from pptx import Presentation
            from pptx.util import Pt
        except ImportError:
            raise ConversionError("python-pptx is not installed on server.", status_code=503)

        out_pptx = os.path.join(job_dir, os.path.splitext(os.path.basename(input_path))[0] + ".pptx")
        pdf_doc = fitz.open(input_path)
        prs = Presentation()
        blank_layout = prs.slide_layouts[6]
        try:
            if len(pdf_doc) > 0:
                r0 = pdf_doc[0].rect
                prs.slide_width = int(r0.width * 12700)
                prs.slide_height = int(r0.height * 12700)

            for page in pdf_doc:
                slide = prs.slides.add_slide(blank_layout)
                text_dict = page.get_text("dict")
                for block in text_dict.get("blocks", []):
                    if block.get("type") != 0:
                        continue
                    bx0, by0, bx1, by1 = block.get("bbox", [0, 0, 100, 20])
                    tx_box = slide.shapes.add_textbox(
                        int(max(0, bx0) * 12700),
                        int(max(0, by0) * 12700),
                        int(max(20, bx1 - bx0) * 12700),
                        int(max(14, by1 - by0) * 12700),
                    )
                    tf = tx_box.text_frame
                    tf.word_wrap = True
                    first = True
                    for ln in block.get("lines", []):
                        p = tf.paragraphs[0] if first else tf.add_paragraph()
                        first = False
                        for sp in ln.get("spans", []):
                            txt = sp.get("text", "")
                            if not txt:
                                continue
                            run = p.add_run()
                            run.text = txt
                            run.font.size = Pt(round(float(sp.get("size", 12.0)), 1))
                            run.font.bold = bool(sp.get("flags", 0) & 16)
                            run.font.italic = bool(sp.get("flags", 0) & 2)
            prs.save(out_pptx)
        finally:
            pdf_doc.close()

        DocumentConversionService.validate_output_file(out_pptx, ".pptx")
        return out_pptx, {
            "engine": "pymupdf-python-pptx",
            "has_digital_signature": meta["has_digital_signature"],
            "integrity_notice": INTEGRITY_DISCLOSURE,
            "limitations": "Complex vector backgrounds are not rasterized as slide backgrounds in pure-text extraction.",
        }
