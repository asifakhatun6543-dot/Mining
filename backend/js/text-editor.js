/**
 * OpenPDF Studio - Professional In-Place WYSIWYG Text Editor
 * 
 * Features:
 * 1. Selected text gets an in-place bounding box with 8 circular resize handles.
 * 2. Floating horizontal mini-toolbar right above the text:
 *    [ ✥ | OK | Font ⌄ | Size ⌄ | B | I | U | Color ⌄ | 🗑 | ••• ]
 * 3. Exact automatic font and font size matching from original PDF typography.
 * 4. Comprehensive font library: 100+ standard, editorial, sans-serif, monospace, Indic, and script fonts.
 * 5. Unlimited re-editing: click any previously modified text to edit again in-place.
 * 6. True command-pattern Undo and Redo with complete visual DOM & state reversal.
 */

import { State } from "./state.js?v=5.3";
import { HistoryManager } from "./history.js?v=5.3";

export const FONT_DEFINITIONS = [
  // Standard & System (with metric-compatible cross-platform web fonts for Android/iOS/Linux)
  { key: "times-roman", label: "Times New Roman", group: "Standard & System", css: '"Times New Roman", Tinos, Times, "Liberation Serif", "Nimbus Roman No9 L", serif' },
  { key: "calibri", label: "Calibri", group: "Standard & System", css: 'Calibri, Carlito, "Segoe UI", Arimo, Arial, sans-serif' },
  { key: "arial", label: "Arial", group: "Standard & System", css: 'Arial, Arimo, "Helvetica Neue", Helvetica, "Liberation Sans", sans-serif' },
  { key: "helvetica", label: "Helvetica", group: "Standard & System", css: 'Helvetica, "Helvetica Neue", Arimo, Arial, "Liberation Sans", sans-serif' },
  { key: "georgia", label: "Georgia", group: "Standard & System", css: 'Georgia, Caladea, "Times New Roman", Tinos, serif' },
  { key: "cambria", label: "Cambria", group: "Standard & System", css: 'Cambria, Caladea, Georgia, serif' },
  { key: "cambria-math", label: "Cambria Math", group: "Standard & System", css: '"Cambria Math", Cambria, serif' },
  { key: "constantia", label: "Constantia", group: "Standard & System", css: 'Constantia, "Times New Roman", serif' },
  { key: "calisto-mt", label: "Calisto MT", group: "Standard & System", css: '"Calisto MT", "Book Antiqua", Palatino, serif' },
  { key: "garamond", label: "Garamond", group: "Standard & System", css: 'Garamond, "EB Garamond", serif' },
  { key: "palatino", label: "Palatino", group: "Standard & System", css: '"Palatino Linotype", "Book Antiqua", Palatino, serif' },
  { key: "verdana", label: "Verdana", group: "Standard & System", css: 'Verdana, Geneva, sans-serif' },
  { key: "tahoma", label: "Tahoma", group: "Standard & System", css: 'Tahoma, Verdana, "Segoe UI", sans-serif' },
  { key: "trebuchet", label: "Trebuchet MS", group: "Standard & System", css: '"Trebuchet MS", "Lucida Sans", sans-serif' },
  { key: "century-gothic", label: "Century Gothic", group: "Standard & System", css: '"Century Gothic", "Apple Gothic", sans-serif' },

  // Editorial & Book Serif
  { key: "charter", label: "Charter", group: "Serif & Editorial", css: 'Charter, "Bitstream Charter", serif' },
  { key: "caladea", label: "Caladea", group: "Serif & Editorial", css: 'Caladea, "Cambria", serif' },
  { key: "computer-modern", label: "Computer Modern", group: "Serif & Editorial", css: '"Computer Modern", "Latin Modern Roman", serif' },
  { key: "dejavu-serif", label: "DejaVu Serif", group: "Serif & Editorial", css: '"DejaVu Serif", serif' },
  { key: "droid-serif", label: "Droid Serif", group: "Serif & Editorial", css: '"Droid Serif", serif' },
  { key: "fontin", label: "Fontin", group: "Serif & Editorial", css: 'Fontin, Georgia, serif' },
  { key: "frank-ruhl-libre", label: "Frank Ruhl Libre", group: "Serif & Editorial", css: '"Frank Ruhl Libre", serif' },
  { key: "gentium-plus", label: "Gentium Plus", group: "Serif & Editorial", css: '"Gentium Plus", Gentium, serif' },
  { key: "ibm-plex-serif", label: "IBM Plex Serif", group: "Serif & Editorial", css: '"IBM Plex Serif", Georgia, serif' },
  { key: "libera", label: "Libera", group: "Serif & Editorial", css: 'Libera, Georgia, serif' },
  { key: "liberation-serif", label: "Liberation Serif", group: "Serif & Editorial", css: '"Liberation Serif", "Times New Roman", serif' },
  { key: "linux-libertine", label: "Linux Libertine", group: "Serif & Editorial", css: '"Linux Libertine", "Times New Roman", serif' },
  { key: "lora", label: "Lora", group: "Serif & Editorial", css: 'Lora, Georgia, serif' },
  { key: "merriweather", label: "Merriweather", group: "Serif & Editorial", css: 'Merriweather, Georgia, serif' },
  { key: "noto-serif", label: "Noto Serif", group: "Serif & Editorial", css: '"Noto Serif", Georgia, serif' },
  { key: "playfair-display", label: "Playfair Display", group: "Serif & Editorial", css: '"Playfair Display", Georgia, serif' },
  { key: "pt-serif", label: "PT Serif", group: "Serif & Editorial", css: '"PT Serif", Georgia, serif' },
  { key: "roboto-slab", label: "Roboto Slab", group: "Serif & Editorial", css: '"Roboto Slab", Georgia, serif' },
  { key: "source-serif-4", label: "Source Serif 4", group: "Serif & Editorial", css: '"Source Serif 4", Georgia, serif' },
  { key: "alegreya", label: "Alegreya", group: "Serif & Editorial", css: 'Alegreya, Georgia, serif' },
  { key: "cormorant-garamond", label: "Cormorant Garamond", group: "Serif & Editorial", css: '"Cormorant Garamond", Garamond, serif' },
  { key: "crimson-text", label: "Crimson Text", group: "Serif & Editorial", css: '"Crimson Text", Georgia, serif' },
  { key: "dm-serif-display", label: "DM Serif Display", group: "Serif & Editorial", css: '"DM Serif Display", Georgia, serif' },
  { key: "eczar", label: "Eczar", group: "Serif & Editorial", css: 'Eczar, serif' },
  { key: "instrument-serif", label: "Instrument Serif", group: "Serif & Editorial", css: '"Instrument Serif", serif' },
  { key: "spectral", label: "Spectral", group: "Serif & Editorial", css: 'Spectral, Georgia, serif' },
  { key: "vollkorn", label: "Vollkorn", group: "Serif & Editorial", css: 'Vollkorn, Georgia, serif' },
  { key: "zilla-slab", label: "Zilla Slab", group: "Serif & Editorial", css: '"Zilla Slab", Georgia, serif' },
  { key: "cinzel", label: "Cinzel", group: "Serif & Editorial", css: 'Cinzel, Georgia, serif' },

  // Modern Sans-Serif
  { key: "inter", label: "Inter", group: "Modern Sans-Serif", css: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { key: "roboto", label: "Roboto", group: "Modern Sans-Serif", css: 'Roboto, Arial, sans-serif' },
  { key: "roboto-condensed", label: "Roboto Condensed", group: "Modern Sans-Serif", css: '"Roboto Condensed", Roboto, sans-serif' },
  { key: "poppins", label: "Poppins", group: "Modern Sans-Serif", css: 'Poppins, Arial, sans-serif' },
  { key: "montserrat", label: "Montserrat", group: "Modern Sans-Serif", css: 'Montserrat, Arial, sans-serif' },
  { key: "open-sans", label: "Open Sans", group: "Modern Sans-Serif", css: '"Open Sans", Arial, sans-serif' },
  { key: "lato", label: "Lato", group: "Modern Sans-Serif", css: 'Lato, Arial, sans-serif' },
  { key: "nunito", label: "Nunito", group: "Modern Sans-Serif", css: 'Nunito, Arial, sans-serif' },
  { key: "nunito-sans", label: "Nunito Sans", group: "Modern Sans-Serif", css: '"Nunito Sans", Arial, sans-serif' },
  { key: "dejavu-sans", label: "DejaVu Sans", group: "Modern Sans-Serif", css: '"DejaVu Sans", sans-serif' },
  { key: "dejavu-sans-condensed", label: "DejaVu Sans Condensed", group: "Modern Sans-Serif", css: '"DejaVu Sans Condensed", sans-serif' },
  { key: "droid-sans", label: "Droid Sans", group: "Modern Sans-Serif", css: '"Droid Sans", sans-serif' },
  { key: "fira-sans", label: "Fira Sans", group: "Modern Sans-Serif", css: '"Fira Sans", sans-serif' },
  { key: "fira-sans-condensed", label: "Fira Sans Condensed", group: "Modern Sans-Serif", css: '"Fira Sans Condensed", sans-serif' },
  { key: "ibm-plex-sans", label: "IBM Plex Sans", group: "Modern Sans-Serif", css: '"IBM Plex Sans", sans-serif' },
  { key: "ibm-plex-sans-condensed", label: "IBM Plex Sans Condensed", group: "Modern Sans-Serif", css: '"IBM Plex Sans Condensed", sans-serif' },
  { key: "liberation-sans", label: "Liberation Sans", group: "Modern Sans-Serif", css: '"Liberation Sans", Arial, sans-serif' },
  { key: "merriweather-sans", label: "Merriweather Sans", group: "Modern Sans-Serif", css: '"Merriweather Sans", sans-serif' },
  { key: "noto-sans", label: "Noto Sans", group: "Modern Sans-Serif", css: '"Noto Sans", sans-serif' },
  { key: "pt-sans", label: "PT Sans", group: "Modern Sans-Serif", css: '"PT Sans", sans-serif' },
  { key: "quicksand", label: "Quicksand", group: "Modern Sans-Serif", css: 'Quicksand, sans-serif' },
  { key: "raleway", label: "Raleway", group: "Modern Sans-Serif", css: 'Raleway, sans-serif' },
  { key: "source-sans-3", label: "Source Sans 3", group: "Modern Sans-Serif", css: '"Source Sans 3", sans-serif' },
  { key: "ubuntu", label: "Ubuntu", group: "Modern Sans-Serif", css: 'Ubuntu, sans-serif' },
  { key: "work-sans", label: "Work Sans", group: "Modern Sans-Serif", css: '"Work Sans", sans-serif' },
  { key: "alegreya-sans", label: "Alegreya Sans", group: "Modern Sans-Serif", css: '"Alegreya Sans", sans-serif' },
  { key: "archivo", label: "Archivo", group: "Modern Sans-Serif", css: 'Archivo, sans-serif' },
  { key: "barlow", label: "Barlow", group: "Modern Sans-Serif", css: 'Barlow, sans-serif' },
  { key: "barlow-condensed", label: "Barlow Condensed", group: "Modern Sans-Serif", css: '"Barlow Condensed", sans-serif' },
  { key: "cabin", label: "Cabin", group: "Modern Sans-Serif", css: 'Cabin, sans-serif' },
  { key: "cairo", label: "Cairo", group: "Modern Sans-Serif", css: 'Cairo, sans-serif' },
  { key: "comfortaa", label: "Comfortaa", group: "Modern Sans-Serif", css: 'Comfortaa, sans-serif' },
  { key: "dm-sans", label: "DM Sans", group: "Modern Sans-Serif", css: '"DM Sans", sans-serif' },
  { key: "dosis", label: "Dosis", group: "Modern Sans-Serif", css: 'Dosis, sans-serif' },
  { key: "exo-2", label: "Exo 2", group: "Modern Sans-Serif", css: '"Exo 2", sans-serif' },
  { key: "josefin-sans", label: "Josefin Sans", group: "Modern Sans-Serif", css: '"Josefin Sans", sans-serif' },
  { key: "karla", label: "Karla", group: "Modern Sans-Serif", css: 'Karla, sans-serif' },
  { key: "lexend", label: "Lexend", group: "Modern Sans-Serif", css: 'Lexend, sans-serif' },
  { key: "manrope", label: "Manrope", group: "Modern Sans-Serif", css: 'Manrope, sans-serif' },
  { key: "mulish", label: "Mulish", group: "Modern Sans-Serif", css: 'Mulish, sans-serif' },
  { key: "outfit", label: "Outfit", group: "Modern Sans-Serif", css: 'Outfit, sans-serif' },
  { key: "rubik", label: "Rubik", group: "Modern Sans-Serif", css: 'Rubik, sans-serif' },
  { key: "space-grotesk", label: "Space Grotesk", group: "Modern Sans-Serif", css: '"Space Grotesk", sans-serif' },
  { key: "urbanist", label: "Urbanist", group: "Modern Sans-Serif", css: 'Urbanist, sans-serif' },

  // Monospace & Code
  { key: "courier", label: "Courier New", group: "Monospace & Code", css: '"Courier New", Cousine, Courier, "Liberation Mono", monospace' },
  { key: "consolas", label: "Consolas", group: "Monospace & Code", css: 'Consolas, "Courier New", monospace' },
  { key: "dejavu-sans-mono", label: "DejaVu Sans Mono", group: "Monospace & Code", css: '"DejaVu Sans Mono", monospace' },
  { key: "fira-code", label: "Fira Code", group: "Monospace & Code", css: '"Fira Code", monospace' },
  { key: "fira-mono", label: "Fira Mono", group: "Monospace & Code", css: '"Fira Mono", monospace' },
  { key: "ibm-plex-mono", label: "IBM Plex Mono", group: "Monospace & Code", css: '"IBM Plex Mono", monospace' },
  { key: "jetbrains-mono", label: "JetBrains Mono", group: "Monospace & Code", css: '"JetBrains Mono", monospace' },
  { key: "liberation-mono", label: "Liberation Mono", group: "Monospace & Code", css: '"Liberation Mono", monospace' },
  { key: "noto-sans-mono", label: "Noto Sans Mono", group: "Monospace & Code", css: '"Noto Sans Mono", monospace' },
  { key: "roboto-mono", label: "Roboto Mono", group: "Monospace & Code", css: '"Roboto Mono", monospace' },
  { key: "source-code-pro", label: "Source Code Pro", group: "Monospace & Code", css: '"Source Code Pro", monospace' },
  { key: "ubuntu-mono", label: "Ubuntu Mono", group: "Monospace & Code", css: '"Ubuntu Mono", monospace' },
  { key: "dm-mono", label: "DM Mono", group: "Monospace & Code", css: '"DM Mono", monospace' },
  { key: "inconsolata", label: "Inconsolata", group: "Monospace & Code", css: 'Inconsolata, monospace' },
  { key: "space-mono", label: "Space Mono", group: "Monospace & Code", css: '"Space Mono", monospace' },

  // Indic & Global (Noto)
  { key: "noto-sans-devanagari", label: "Noto Sans Devanagari (Hindi)", group: "Indic & Global", css: '"Noto Sans Devanagari", sans-serif' },
  { key: "noto-serif-devanagari", label: "Noto Serif Devanagari", group: "Indic & Global", css: '"Noto Serif Devanagari", serif' },
  { key: "noto-sans-bengali", label: "Noto Sans Bengali", group: "Indic & Global", css: '"Noto Sans Bengali", sans-serif' },
  { key: "noto-serif-bengali", label: "Noto Serif Bengali", group: "Indic & Global", css: '"Noto Serif Bengali", serif' },
  { key: "noto-sans-arabic", label: "Noto Sans Arabic", group: "Indic & Global", css: '"Noto Sans Arabic", sans-serif' },
  { key: "noto-naskh-arabic", label: "Noto Naskh Arabic", group: "Indic & Global", css: '"Noto Naskh Arabic", serif' },
  { key: "noto-nastaliq-urdu", label: "Noto Nastaliq Urdu", group: "Indic & Global", css: '"Noto Nastaliq Urdu", serif' },
  { key: "noto-sans-tamil", label: "Noto Sans Tamil", group: "Indic & Global", css: '"Noto Sans Tamil", sans-serif' },
  { key: "noto-sans-telugu", label: "Noto Sans Telugu", group: "Indic & Global", css: '"Noto Sans Telugu", sans-serif' },
  { key: "noto-sans-gujarati", label: "Noto Sans Gujarati", group: "Indic & Global", css: '"Noto Sans Gujarati", sans-serif' },
  { key: "noto-sans-gurmukhi", label: "Noto Sans Gurmukhi", group: "Indic & Global", css: '"Noto Sans Gurmukhi", sans-serif' },
  { key: "noto-sans-kannada", label: "Noto Sans Kannada", group: "Indic & Global", css: '"Noto Sans Kannada", sans-serif' },
  { key: "noto-sans-malayalam", label: "Noto Sans Malayalam", group: "Indic & Global", css: '"Noto Sans Malayalam", sans-serif' },

  // Display & Headlines
  { key: "oswald", label: "Oswald", group: "Display & Headlines", css: 'Oswald, sans-serif' },
  { key: "bebas-neue", label: "Bebas Neue", group: "Display & Headlines", css: '"Bebas Neue", sans-serif' },
  { key: "anton", label: "Anton", group: "Display & Headlines", css: 'Anton, sans-serif' },
  { key: "archivo-black", label: "Archivo Black", group: "Display & Headlines", css: '"Archivo Black", sans-serif' },
  { key: "bungee", label: "Bungee", group: "Display & Headlines", css: 'Bungee, cursive' },
  { key: "abril-fatface", label: "Abril Fatface", group: "Display & Headlines", css: '"Abril Fatface", cursive' },
  { key: "impact", label: "Impact", group: "Display & Headlines", css: 'Impact, Charcoal, sans-serif' },

  // Handwriting & Script
  { key: "caveat", label: "Caveat", group: "Handwriting & Script", css: 'Caveat, cursive' },
  { key: "kalam", label: "Kalam", group: "Handwriting & Script", css: 'Kalam, cursive' },
  { key: "dancing-script", label: "Dancing Script", group: "Handwriting & Script", css: '"Dancing Script", cursive' },
  { key: "pacifico", label: "Pacifico", group: "Handwriting & Script", css: 'Pacifico, cursive' },
  { key: "great-vibes", label: "Great Vibes", group: "Handwriting & Script", css: '"Great Vibes", cursive' },
  { key: "allura", label: "Allura", group: "Handwriting & Script", css: 'Allura, cursive' },
  { key: "patrick-hand", label: "Patrick Hand", group: "Handwriting & Script", css: '"Patrick Hand", cursive' },
  { key: "permanent-marker", label: "Permanent Marker", group: "Handwriting & Script", css: '"Permanent Marker", cursive' },
  { key: "indie-flower", label: "Indie Flower", group: "Handwriting & Script", css: '"Indie Flower", cursive' },
  { key: "comic-sans", label: "Comic Sans MS", group: "Handwriting & Script", css: '"Comic Sans MS", "Comic Sans", cursive' }
];

export class InlineTextEditor {
  constructor() {
    this.activeBoxEl = null;
    this.miniToolbarEl = null;
    this.moreMenuEl = null;
    this.currentSpanData = null;
    
    // Formatting state
    this.currentFont = "times-roman";
    this.currentFontSize = 14;
    this.isBold = false;
    this.isItalic = false;
    this.isUnderline = false;
    this.currentAlignment = "left";
    this.currentColorHex = "#000000";
    this.currentColorRgb = [0.0, 0.0, 0.0];
    this.currentBgColorHex = "#ffffff";
    this.currentBgColorRgb = [1.0, 1.0, 1.0];
    this.currentLetterSpacing = 0;
    this.currentOpacity = 1.0;
    this.currentAngleDeg = 0;
    this.userChangedFont = false;
    this.userChangedStyle = false;
    this.currentFitMode = "expand"; // Default to expand bounds rather than shrink font size
    this._loadedGoogleFonts = new Set();
    this._measureCache = new Map();
    this._documentFonts = [];
    this.fontDropdownEl = null;

    this._createDOM();
    this._initEvents();
  }

  get isVisible() {
    return !!(this.activeBoxEl && this.currentSpanData);
  }

  _getUnifiedFontList() {
    const merged = [...FONT_DEFINITIONS, ...(this._documentFonts || [])];
    const seen = new Set();
    const unique = [];
    for (const f of merged) {
      if (!f || !f.key || !f.label) continue;
      const norm = f.label.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (seen.has(norm) || seen.has(f.key)) continue;
      seen.add(norm);
      seen.add(f.key);
      unique.push({
        key: f.key,
        label: f.label,
        css: f.css || `"${f.label}", sans-serif`,
        isDocumentFont: !!f.isDocumentFont
      });
    }
    unique.sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: "base" }));
    return unique;
  }

  _renderUnifiedFontList(filterQuery = "") {
    const listEl = this.fontDropdownEl?.querySelector("#mt-font-list");
    if (!listEl) return;

    const q = (filterQuery || "").trim().toLowerCase();
    const allFonts = this._getUnifiedFontList();
    const filtered = q
      ? allFonts.filter(f => f.label.toLowerCase().includes(q) || f.key.toLowerCase().includes(q))
      : allFonts;

    listEl.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.style.padding = "12px 10px";
      empty.style.fontSize = "12px";
      empty.style.color = "#64748b";
      empty.style.textAlign = "center";
      empty.textContent = "No matching fonts found";
      listEl.appendChild(empty);
      return;
    }

    const isDark = document.documentElement.classList.contains("dark") ||
      document.body.classList.contains("dark-mode") ||
      document.body.dataset.theme === "dark";

    filtered.forEach(f => {
      const isSelected = f.key === this.currentFont;
      const item = document.createElement("button");
      item.type = "button";
      item.className = `unified-font-item${isSelected ? " selected" : ""}`;
      item.dataset.fontKey = f.key;
      item.style.cssText = `
        width: 100%;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 7px 10px;
        border: none;
        border-radius: 6px;
        background: ${isSelected ? (isDark ? "rgba(37, 99, 235, 0.25)" : "#eff6ff") : "transparent"};
        color: ${isDark ? "#f1f5f9" : "#0f172a"};
        font-size: 13px;
        text-align: left;
        cursor: pointer;
        transition: background 0.12s ease;
      `;

      const check = document.createElement("span");
      check.textContent = isSelected ? "✓" : "";
      check.style.cssText = "width: 14px; font-weight: 800; color: #2563eb; flex-shrink: 0; font-size: 13px;";

      const name = document.createElement("span");
      name.textContent = f.label;
      name.style.cssText = `flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ${f.css}; font-weight: ${isSelected ? "700" : "500"};`;

      item.appendChild(check);
      item.appendChild(name);

      item.addEventListener("mouseenter", () => {
        if (!isSelected) item.style.background = isDark ? "rgba(255,255,255,0.08)" : "#f1f5f9";
      });
      item.addEventListener("mouseleave", () => {
        if (!isSelected) item.style.background = "transparent";
      });
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        this._setSelectedFont(f.key);
        this.userChangedFont = true;
        this.userChangedStyle = true;
        this._closeFontDropdown();
        this._updateFontStatusBadge();
        this._updateEditableStyle();
        this._checkTextOverflow();
      });

      listEl.appendChild(item);
    });
  }

  _setSelectedFont(fontKey) {
    this.currentFont = fontKey;
    const allFonts = this._getUnifiedFontList();
    const match = allFonts.find(f => f.key === fontKey);
    const labelEl = this.miniToolbarEl?.querySelector("#mt-font-trigger-label");
    if (labelEl) {
      labelEl.textContent = match ? match.label : fontKey;
    }
  }

  _openFontDropdown() {
    if (!this.fontDropdownEl || !this.miniToolbarEl) return;
    const trigger = this.miniToolbarEl.querySelector("#mt-font-trigger");
    if (!trigger) return;

    const isDark = document.documentElement.classList.contains("dark") ||
      document.body.classList.contains("dark-mode") ||
      document.body.dataset.theme === "dark";

    this.fontDropdownEl.style.background = isDark ? "#0f172a" : "#ffffff";
    this.fontDropdownEl.style.borderColor = isDark ? "rgba(255,255,255,0.14)" : "#cbd5e1";

    const searchInput = this.fontDropdownEl.querySelector("#mt-font-search");
    if (searchInput) {
      searchInput.value = "";
      searchInput.style.background = isDark ? "#1e293b" : "#f8fafc";
      searchInput.style.color = isDark ? "#f8fafc" : "#0f172a";
      searchInput.style.borderColor = isDark ? "rgba(255,255,255,0.14)" : "#cbd5e1";
    }

    this._renderUnifiedFontList("");

    const rect = trigger.getBoundingClientRect();
    this.fontDropdownEl.style.display = "flex";
    this.fontDropdownEl.style.left = `${Math.max(8, Math.min(window.innerWidth - 252, rect.left))}px`;
    this.fontDropdownEl.style.top = `${Math.min(window.innerHeight - 310, rect.bottom + 6)}px`;

    const selectedItem = this.fontDropdownEl.querySelector(".unified-font-item.selected");
    if (selectedItem) {
      requestAnimationFrame(() => {
        selectedItem.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
    }
    setTimeout(() => searchInput?.focus(), 20);
  }

  _closeFontDropdown() {
    if (this.fontDropdownEl) {
      this.fontDropdownEl.style.display = "none";
    }
  }

  _createDOM() {
    // 1. Floating Mini-Toolbar
    this.miniToolbarEl = document.createElement("div");
    this.miniToolbarEl.className = "floating-mini-toolbar";
    this.miniToolbarEl.style.display = "none";
    this.miniToolbarEl.style.maxWidth = "calc(100vw - 16px)";
    this.miniToolbarEl.style.boxSizing = "border-box";
    this.miniToolbarEl.style.flexWrap = "wrap";

    if (this._isAndroidApp()) {
      this.miniToolbarEl.innerHTML = `
        <!-- Commit / Edit Mode Button (Edit text -> Done) -->
        <button type="button" class="mini-btn ok-btn" id="mt-ok-btn" title="Edit or confirm text (Enter)">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          <span id="mt-ok-label">Done</span>
        </button>

        <!-- Quick Font Size + / - (T↑ / T↓) -->
        <button type="button" class="mini-btn" id="mt-size-up" title="Increase Font Size" style="padding: 0 7px; height: 30px; font-weight: 700; font-size: 12px;">T&uarr;</button>
        <button type="button" class="mini-btn" id="mt-size-down" title="Decrease Font Size" style="padding: 0 7px; height: 30px; font-weight: 700; font-size: 12px;">T&darr;</button>

        <!-- Settings Gear Button (Opens Integrated Bottom Settings Panel) -->
        <button type="button" class="mini-btn" id="mt-more-btn" title="Text Settings" style="height: 30px; padding: 0 7px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>

        <!-- Delete Button -->
        <button type="button" class="mini-btn delete-btn" id="mt-delete-btn" title="Delete text" style="height: 30px; padding: 0 7px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
        <span id="mt-overflow-pill" style="display: none; font-size: 10px; font-weight: 700; color: #b45309; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 4px; padding: 1px 5px; cursor: pointer;" title="Replacement text exceeds available width. Click to scale down.">⚠ Fit</span>
        <div id="mt-error-banner" style="display: none; width: 100%; max-width: 100%; box-sizing: border-box; flex-basis: 100%; flex-wrap: wrap; margin-top: 4px; padding: 5px 8px; background: #fef2f2; border: 1px solid #fca5a5; border-radius: 6px; color: #b91c1c; font-size: 11px; align-items: center; justify-content: space-between; gap: 6px;">
          <span id="mt-error-text" style="flex: 1 1 180px; min-width: 0; word-break: break-word; line-height: 1.3;"></span>
          <button type="button" id="mt-error-retry" style="background: #dc2626; color: #fff; border: none; border-radius: 4px; padding: 2px 7px; font-size: 10.5px; font-weight: 600; cursor: pointer;">Retry</button>
          <button type="button" id="mt-error-cancel" style="background: #fff; color: #475569; border: 1px solid #cbd5e1; border-radius: 4px; padding: 2px 7px; font-size: 10.5px; font-weight: 600; cursor: pointer;">Cancel</button>
        </div>
      `;
    } else {
      this.miniToolbarEl.innerHTML = `
        <!-- Drag Handle -->
        <div class="mini-btn drag-handle" id="mt-drag-btn" title="Drag toolbar / text box" style="cursor: move; padding: 0 4px; height: 26px; display: flex; align-items: center; justify-content: center; color: #64748b;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="9" cy="5" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="5" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="15" cy="19" r="1.5"/></svg>
        </div>

        <!-- Commit / Edit Mode Button (Edit text -> Done) -->
        <button type="button" class="mini-btn ok-btn" id="mt-ok-btn" title="Edit or confirm text (Enter)">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          <span id="mt-ok-label">Done</span>
        </button>

        <!-- Quick Font Size - / + (T↓ / T↑) -->
        <button type="button" class="mini-btn" id="mt-size-down" title="Decrease Font Size" style="padding: 0 5px; height: 26px; font-weight: 700; font-size: 11px;">T&darr;</button>
        <button type="button" class="mini-btn" id="mt-size-up" title="Increase Font Size" style="padding: 0 5px; height: 26px; font-weight: 700; font-size: 11px;">T&uarr;</button>

        <div class="mini-separator"></div>

        <!-- Unified A-Z Searchable Font Trigger (No Categories) -->
        <button type="button" class="mini-select" id="mt-font-trigger" title="Select Font Family" style="max-width: 118px; height: 26px; font-size: 11.5px; padding: 0 6px; display: inline-flex; align-items: center; justify-content: space-between; gap: 4px; cursor: pointer;">
          <span id="mt-font-trigger-label" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Times New Roman</span>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink:0;"><polyline points="6 9 12 15 18 9"/></svg>
        </button>

        <!-- Font Size Input -->
        <input type="number" class="mini-size-input" id="mt-font-size" value="12" min="4" max="144" step="0.5" title="Font Size (pt)" style="width: 38px; height: 26px; font-size: 11.5px; text-align: center; padding: 0 2px;">

        <!-- Style Dropdown (B with dropdown arrow, opens B / I / U popover) -->
        <div style="position: relative;" id="mt-style-dropdown-wrap">
          <button type="button" class="mini-btn" id="mt-style-btn" title="Style (B / I / U)" style="padding: 0 6px; height: 26px; font-weight: 700; font-size: 11px; display: flex; align-items: center; gap: 3px;">
            <span>B</span>
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="6 9 12 15 18 9"/></svg>
          </button>

          <!-- Style Popover Dropdown -->
          <div id="mt-style-popover" style="display: none; position: absolute; top: calc(100% + 4px); left: 0; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; box-shadow: 0 4px 14px rgba(0,0,0,0.18); padding: 4px; gap: 4px; z-index: 1200; flex-direction: row; align-items: center;">
            <button type="button" class="mini-btn" id="mt-bold-btn" title="Bold" style="font-weight: 800; font-family: serif; width: 28px; height: 28px; border-radius: 4px;">B</button>
            <button type="button" class="mini-btn" id="mt-italic-btn" title="Italic" style="font-style: italic; font-family: serif; width: 28px; height: 28px; border-radius: 4px;">I</button>
            <button type="button" class="mini-btn" id="mt-underline-btn" title="Underline" style="text-decoration: underline; width: 28px; height: 28px; border-radius: 4px;">U</button>
          </div>
        </div>

        <div class="mini-separator"></div>

        <!-- Text Color Picker -->
        <div style="display: flex; align-items: center; position: relative;">
          <input type="color" id="mt-color-picker" class="mini-color-picker" value="#000000" title="Text Color" style="width: 22px; height: 22px; border-radius: 50%; border: 1px solid #cbd5e1; cursor: pointer;">
        </div>

        <!-- Delete Button -->
        <button type="button" class="mini-btn delete-btn" id="mt-delete-btn" title="Delete text" style="height: 26px; padding: 0 6px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>

        <!-- Settings Gear Button (Opens Integrated Bottom Settings Panel) -->
        <button type="button" class="mini-btn" id="mt-more-btn" title="Text Settings" style="height: 26px; padding: 0 6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>
        <span id="mt-overflow-pill" style="display: none; font-size: 10px; font-weight: 700; color: #b45309; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 4px; padding: 1px 5px; cursor: pointer;" title="Replacement text exceeds available width. Click to scale down.">⚠ Fit</span>
        <div id="mt-error-banner" style="display: none; width: 100%; max-width: 100%; box-sizing: border-box; flex-basis: 100%; flex-wrap: wrap; margin-top: 4px; padding: 5px 8px; background: #fef2f2; border: 1px solid #fca5a5; border-radius: 6px; color: #b91c1c; font-size: 11px; align-items: center; justify-content: space-between; gap: 6px;">
          <span id="mt-error-text" style="flex: 1 1 180px; min-width: 0; word-break: break-word; line-height: 1.3;"></span>
          <button type="button" id="mt-error-retry" style="background: #dc2626; color: #fff; border: none; border-radius: 4px; padding: 2px 7px; font-size: 10.5px; font-weight: 600; cursor: pointer;">Retry</button>
          <button type="button" id="mt-error-cancel" style="background: #fff; color: #475569; border: 1px solid #cbd5e1; border-radius: 4px; padding: 2px 7px; font-size: 10.5px; font-weight: 600; cursor: pointer;">Cancel</button>
        </div>
      `;
    }

    // 2. Integrated Bottom Settings Panel (Non-dimming, scrollable, with Font sub-view)
    this.moreMenuEl = document.createElement("div");
    this.moreMenuEl.id = "mt-bottom-settings-panel";
    this.moreMenuEl.className = "bottom-settings-panel";
    this.moreMenuEl.style.display = "none";

    this.moreMenuEl.innerHTML = `
      <div id="bs-settings-view" class="bs-view">
        <div class="bs-header">
          <button type="button" id="bs-cancel-btn" class="bs-header-btn">Cancel</button>
          <span class="bs-title">Text Settings</span>
          <button type="button" id="bs-apply-btn" class="bs-header-btn bs-apply">Apply</button>
        </div>
        <div class="bs-scroll-body">
          <div class="bs-row bs-row-clickable" id="bs-font-row">
            <span class="bs-label">Font</span>
            <span class="bs-value-wrap"><span id="bs-font-value">Arial</span> <span class="bs-chevron">&rsaquo;</span></span>
          </div>
          <div class="bs-row">
            <span class="bs-label">Font size</span>
            <div class="bs-stepper">
              <button type="button" id="bs-size-minus" class="bs-step-btn">&minus;</button>
              <span id="bs-size-value" class="bs-step-val">12</span>
              <button type="button" id="bs-size-plus" class="bs-step-btn">+</button>
            </div>
          </div>
          <div class="bs-row">
            <span class="bs-label">Font style</span>
            <div class="bs-btn-group">
              <button type="button" id="bs-bold-btn" class="bs-toggle-btn" style="font-weight:800;">B</button>
              <button type="button" id="bs-italic-btn" class="bs-toggle-btn" style="font-style:italic;">I</button>
              <button type="button" id="bs-underline-btn" class="bs-toggle-btn" style="text-decoration:underline;">U</button>
            </div>
          </div>
          <div class="bs-row">
            <span class="bs-label">Font color</span>
            <input type="color" id="bs-color-picker" value="#000000" class="bs-color-input" />
          </div>
          <div class="bs-row">
            <span class="bs-label">Horizontal align</span>
            <div class="bs-btn-group">
              <button type="button" id="mt-align-left" class="bs-toggle-btn" title="Left">L</button>
              <button type="button" id="mt-align-center" class="bs-toggle-btn" title="Center">C</button>
              <button type="button" id="mt-align-right" class="bs-toggle-btn" title="Right">R</button>
            </div>
          </div>
          <div class="bs-row">
            <span class="bs-label">Character spacing</span>
            <div class="bs-stepper">
              <button type="button" id="bs-cspace-minus" class="bs-step-btn">&minus;</button>
              <span id="bs-cspace-value" class="bs-step-val">0</span>
              <button type="button" id="bs-cspace-plus" class="bs-step-btn">+</button>
            </div>
          </div>
          <div class="bs-row">
            <span class="bs-label">Line spacing</span>
            <div class="bs-stepper">
              <button type="button" id="bs-lspace-minus" class="bs-step-btn">&minus;</button>
              <span id="bs-lspace-value" class="bs-step-val">1.15</span>
              <button type="button" id="bs-lspace-plus" class="bs-step-btn">+</button>
            </div>
          </div>
          <div class="bs-row">
            <span class="bs-label">Fit Mode</span>
            <select id="mt-fit-select" class="bs-select">
              <option value="expand" selected>Expand Bounds</option>
              <option value="scale_down">Scale Font Down</option>
              <option value="exact">Exact BBox</option>
            </select>
          </div>
          <div id="mt-font-status" style="font-size: 11px; opacity: 0.8; padding: 6px 2px;"></div>
        </div>
      </div>

      <div id="bs-font-view" class="bs-view" style="display:none;">
        <div class="bs-header">
          <button type="button" id="bs-font-back-btn" class="bs-header-btn">&lsaquo; Back</button>
          <span class="bs-title">Select Font</span>
          <span style="width:48px;"></span>
        </div>
        <div style="padding: 8px 14px 4px 14px;">
          <input type="search" id="bs-font-search" placeholder="Search fonts..." autocomplete="off" spellcheck="false" class="bs-search-input" />
        </div>
        <div id="bs-font-list" class="bs-scroll-body"></div>
      </div>
    `;

    this.moreMenuEl.addEventListener("click", (e) => e.stopPropagation());
    this.moreMenuEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    this.miniToolbarEl.addEventListener("mousedown", (e) => {
      if (e.target && e.target.tagName !== "INPUT" && e.target.tagName !== "SELECT") {
        e.preventDefault();
      }
    });

    this._syncToolbarMount();
    const onViewportChange = () => {
      this._syncToolbarMount();
      if (this.activeBoxEl) this._positionMiniToolbar(this.activeBoxEl);
    };
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("orientationchange", () => setTimeout(onViewportChange, 120));

    // 3. Unified Searchable A-Z Font Picker Popover (No Categories)
    this.fontDropdownEl = document.createElement("div");
    this.fontDropdownEl.id = "mt-font-dropdown";
    this.fontDropdownEl.style.cssText = `
      display: none;
      position: fixed;
      width: 244px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.2);
      padding: 8px;
      flex-direction: column;
      gap: 6px;
      z-index: 1300;
    `;
    this.fontDropdownEl.innerHTML = `
      <input type="search" id="mt-font-search" placeholder="Search fonts..." autocomplete="off" spellcheck="false" style="width: 100%; box-sizing: border-box; padding: 6px 9px; border-radius: 7px; border: 1px solid #cbd5e1; font-size: 12.5px; outline: none;" />
      <div id="mt-font-list" style="max-height: 240px; overflow-y: auto; scroll-behavior: smooth; display: flex; flex-direction: column; gap: 2px;"></div>
    `;
    this.fontDropdownEl.addEventListener("click", (e) => e.stopPropagation());
    this.fontDropdownEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    document.body.appendChild(this.fontDropdownEl);

    this._bindMiniToolbarEvents();
  }

  _bindMiniToolbarEvents() {
    this.miniToolbarEl.querySelector("#mt-ok-btn")?.addEventListener("click", () => {
      const editableDiv = this.activeBoxEl?.querySelector(".inplace-text-editable");
      if (editableDiv && editableDiv.contentEditable !== "true") {
        this._enterInlineTypingMode();
        return;
      }
      this.applyEdit();
    });
    this.miniToolbarEl.querySelector("#mt-size-down")?.addEventListener("click", () => {
      const next = Math.max(4, (Number(this.currentFontSize) || 12) - 1);
      this.currentFontSize = next;
      this.userChangedStyle = true;
      const sizeInput = this.miniToolbarEl.querySelector("#mt-font-size");
      if (sizeInput) sizeInput.value = next;
      this._updateEditableStyle();
      this._checkTextOverflow();
    });
    this.miniToolbarEl.querySelector("#mt-size-up")?.addEventListener("click", () => {
      const next = Math.min(144, (Number(this.currentFontSize) || 12) + 1);
      this.currentFontSize = next;
      this.userChangedStyle = true;
      const sizeInput = this.miniToolbarEl.querySelector("#mt-font-size");
      if (sizeInput) sizeInput.value = next;
      this._updateEditableStyle();
      this._checkTextOverflow();
    });
    this.miniToolbarEl.querySelector("#mt-delete-btn")?.addEventListener("click", () => this.applyDelete());
    this.miniToolbarEl.querySelector("#mt-error-retry")?.addEventListener("click", () => this.applyEdit());
    this.miniToolbarEl.querySelector("#mt-error-cancel")?.addEventListener("click", () => this.cancel());

    // Style Dropdown (B with popover dropdown for B / I / U)
    const styleBtn = this.miniToolbarEl.querySelector("#mt-style-btn");
    const stylePopover = this.miniToolbarEl.querySelector("#mt-style-popover");
    if (styleBtn && stylePopover) {
      const togglePopover = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        const isShown = stylePopover.style.display === "flex";
        stylePopover.style.display = isShown ? "none" : "flex";
        if (!isShown && this._isMobileLayout()) {
          const btnRect = styleBtn.getBoundingClientRect();
          stylePopover.style.position = "fixed";
          stylePopover.style.top = `${Math.max(58, Math.round(btnRect.top - 42))}px`;
          stylePopover.style.left = `${Math.max(8, Math.min(Math.round(btnRect.left), window.innerWidth - 110))}px`;
          stylePopover.style.bottom = "auto";
        } else if (!isShown) {
          stylePopover.style.position = "absolute";
          stylePopover.style.left = "0";
        }
        if (this.moreMenuEl) this.moreMenuEl.style.display = "none";
      };

      styleBtn.addEventListener("click", togglePopover);
      styleBtn.addEventListener("touchend", (e) => {
        e.stopPropagation();
        togglePopover(e);
      });

      // Prevent clicks/taps inside the popover from dismissing it
      stylePopover.addEventListener("click", (e) => e.stopPropagation());
      stylePopover.addEventListener("touchend", (e) => e.stopPropagation());

      // Dismiss popover when clicking/tapping outside
      const outsideDismiss = (e) => {
        if (!stylePopover.contains(e.target) && !styleBtn.contains(e.target)) {
          stylePopover.style.display = "none";
        }
      };
      document.addEventListener("click", outsideDismiss);
      document.addEventListener("touchend", outsideDismiss);
    }

    const updateStyleBtnState = () => {
      if (!styleBtn) return;
      const hasStyle = this.isBold || this.isItalic || this.isUnderline;
      styleBtn.style.color = hasStyle ? "#2563eb" : "#334155";
      styleBtn.style.background = hasStyle ? "#eff6ff" : "transparent";
    };

    // Bold / Italic / Underline inside dropdown
    const boldBtn = this.miniToolbarEl.querySelector("#mt-bold-btn");
    boldBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.isBold = !this.isBold;
      this.userChangedStyle = true;
      boldBtn.classList.toggle("active", this.isBold);
      updateStyleBtnState();
      this._updateEditableStyle();
    });

    const italicBtn = this.miniToolbarEl.querySelector("#mt-italic-btn");
    italicBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.isItalic = !this.isItalic;
      this.userChangedStyle = true;
      italicBtn.classList.toggle("active", this.isItalic);
      updateStyleBtnState();
      this._updateEditableStyle();
    });

    const underlineBtn = this.miniToolbarEl.querySelector("#mt-underline-btn");
    underlineBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.isUnderline = !this.isUnderline;
      this.userChangedStyle = true;
      underlineBtn.classList.toggle("active", this.isUnderline);
      updateStyleBtnState();
      this._updateEditableStyle();
    });

    // Unified Searchable Font Picker Trigger & Search Input
    const fontTrigger = this.miniToolbarEl.querySelector("#mt-font-trigger");
    fontTrigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = this.fontDropdownEl?.style.display === "flex";
      if (isOpen) {
        this._closeFontDropdown();
      } else {
        this._openFontDropdown();
      }
    });

    const fontSearch = this.fontDropdownEl?.querySelector("#mt-font-search");
    fontSearch?.addEventListener("input", (e) => {
      this._renderUnifiedFontList(e.target.value);
    });

    document.addEventListener("click", (e) => {
      if (this.fontDropdownEl && this.fontDropdownEl.style.display === "flex") {
        if (!this.fontDropdownEl.contains(e.target) && e.target !== fontTrigger && !fontTrigger?.contains(e.target)) {
          this._closeFontDropdown();
        }
      }
    });

    // Font Size
    const sizeInput = this.miniToolbarEl.querySelector("#mt-font-size");
    sizeInput?.addEventListener("input", (e) => {
      this.currentFontSize = parseFloat(e.target.value) || 12;
      this.userChangedStyle = true;
      this._updateEditableStyle();
      this._checkTextOverflow();
    });

    // Text Color
    const colorPicker = this.miniToolbarEl.querySelector("#mt-color-picker");
    colorPicker?.addEventListener("input", (e) => {
      this.currentColorHex = e.target.value;
      this.currentColorRgb = this._hexToRgbArray(e.target.value);
      this.userChangedStyle = true;
      this._updateEditableStyle();
    });

    // Overflow "Fit" quick-action pill
    const overflowPill = this.miniToolbarEl.querySelector("#mt-overflow-pill");
    overflowPill?.addEventListener("click", (e) => {
      e.stopPropagation();
      this._fitFontSizeToAvailableWidth();
    });

    // Settings Gear Button -> Opens Integrated Bottom Settings Panel
    const moreBtn = this.miniToolbarEl.querySelector("#mt-more-btn");
    const settingsView = this.moreMenuEl.querySelector("#bs-settings-view");
    const fontView = this.moreMenuEl.querySelector("#bs-font-view");

    const syncPanelControls = () => {
      const p = this._pendingSettings || {};
      const allFonts = this._getUnifiedFontList();
      const fMatch = allFonts.find(f => f.key === p.font);
      const fv = this.moreMenuEl.querySelector("#bs-font-value");
      if (fv) fv.textContent = fMatch ? fMatch.label : (p.font || "Arial");
      const sv = this.moreMenuEl.querySelector("#bs-size-value");
      if (sv) sv.textContent = String(p.fontSize ?? 12);
      this.moreMenuEl.querySelector("#bs-bold-btn")?.classList.toggle("active", !!p.isBold);
      this.moreMenuEl.querySelector("#bs-italic-btn")?.classList.toggle("active", !!p.isItalic);
      this.moreMenuEl.querySelector("#bs-underline-btn")?.classList.toggle("active", !!p.isUnderline);
      const cp = this.moreMenuEl.querySelector("#bs-color-picker");
      if (cp) cp.value = p.colorHex || "#000000";
      const csv = this.moreMenuEl.querySelector("#bs-cspace-value");
      if (csv) csv.textContent = String(p.letterSpacing ?? 0);
      const lsv = this.moreMenuEl.querySelector("#bs-lspace-value");
      if (lsv) lsv.textContent = String(p.lineHeight ?? 1.15);
      this.moreMenuEl.querySelector("#mt-align-left")?.classList.toggle("active", (p.alignment || "left") === "left");
      this.moreMenuEl.querySelector("#mt-align-center")?.classList.toggle("active", p.alignment === "center");
      this.moreMenuEl.querySelector("#mt-align-right")?.classList.toggle("active", p.alignment === "right");
      const fs = this.moreMenuEl.querySelector("#mt-fit-select");
      if (fs) fs.value = p.fitMode || "expand";
    };

    const renderPanelFontList = (query = "") => {
      const listEl = this.moreMenuEl.querySelector("#bs-font-list");
      if (!listEl) return;
      const q = query.trim().toLowerCase();
      const allFonts = this._getUnifiedFontList();
      const filtered = q ? allFonts.filter(f => f.label.toLowerCase().includes(q) || f.key.toLowerCase().includes(q)) : allFonts;
      listEl.innerHTML = "";
      if (filtered.length === 0) {
        listEl.innerHTML = `<div style="padding:14px;text-align:center;opacity:0.6;font-size:12.5px;">No matching fonts</div>`;
        return;
      }
      filtered.forEach(f => {
        const isSel = (this._pendingSettings?.font || this.currentFont) === f.key;
        const row = document.createElement("button");
        row.type = "button";
        row.className = `bs-font-item${isSel ? " selected" : ""}`;
        row.style.fontFamily = f.css;
        row.innerHTML = `<span>${f.label}</span><span class="bs-font-check">${isSel ? "&#10003;" : ""}</span>`;
        row.addEventListener("click", () => {
          if (this._pendingSettings) {
            this._pendingSettings.font = f.key;
            this._pendingSettings.userChangedFont = true;
          }
          syncPanelControls();
          if (fontView) fontView.style.display = "none";
          if (settingsView) settingsView.style.display = "flex";
        });
        listEl.appendChild(row);
      });
    };

    moreBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (document.activeElement && document.activeElement.classList?.contains("inplace-text-editable")) {
        document.activeElement.blur();
      }
      this._syncToolbarMount();
      const ws = document.getElementById("center-workspace");
      const prevTop = ws ? ws.scrollTop : 0;
      const prevLeft = ws ? ws.scrollLeft : 0;
      if (stylePopover) stylePopover.style.display = "none";
      const isOpen = this.moreMenuEl.style.display === "flex";
      if (isOpen) {
        this.moreMenuEl.style.display = "none";
        if (ws) requestAnimationFrame(() => { ws.scrollTop = prevTop; ws.scrollLeft = prevLeft; });
        return;
      }
      this._pendingSettings = {
        font: this.currentFont,
        userChangedFont: !!this.userChangedFont,
        fontSize: this.currentFontSize,
        isBold: this.isBold,
        isItalic: this.isItalic,
        isUnderline: this.isUnderline,
        colorHex: this.currentColorHex,
        letterSpacing: this.currentLetterSpacing || 0,
        lineHeight: this.currentLineHeight || 1.15,
        alignment: this.currentAlignment || "left",
        fitMode: this.currentFitMode || "expand"
      };
      syncPanelControls();
      if (settingsView) settingsView.style.display = "flex";
      if (fontView) fontView.style.display = "none";
      this.moreMenuEl.style.display = "flex";
      if (ws) requestAnimationFrame(() => { ws.scrollTop = prevTop; ws.scrollLeft = prevLeft; });
    });

    this.moreMenuEl.querySelector("#bs-cancel-btn")?.addEventListener("click", () => {
      this._pendingSettings = null;
      this.moreMenuEl.style.display = "none";
    });

    this.moreMenuEl.querySelector("#bs-apply-btn")?.addEventListener("click", () => {
      const p = this._pendingSettings;
      if (p) {
        if (p.userChangedFont || p.font !== this.currentFont) {
          this.userChangedFont = true;
          this.userChangedStyle = true;
          this._setSelectedFont(p.font);
        }
        if (p.fontSize !== this.currentFontSize || p.isBold !== this.isBold || p.isItalic !== this.isItalic || p.isUnderline !== this.isUnderline || p.colorHex !== this.currentColorHex) {
          this.userChangedStyle = true;
        }
        this.currentFontSize = p.fontSize;
        this.isBold = p.isBold;
        this.isItalic = p.isItalic;
        this.isUnderline = p.isUnderline;
        this.currentColorHex = p.colorHex;
        this.currentColorRgb = this._hexToRgbArray(p.colorHex);
        this.currentLetterSpacing = p.letterSpacing;
        this.currentLineHeight = p.lineHeight;
        this.currentAlignment = p.alignment;
        this.currentFitMode = p.fitMode;

        const sizeInput = this.miniToolbarEl.querySelector("#mt-font-size");
        if (sizeInput) sizeInput.value = this.currentFontSize;
        const cp = this.miniToolbarEl.querySelector("#mt-color-picker");
        if (cp) cp.value = this.currentColorHex;
        this._setAlignment(this.currentAlignment);
        this._updateFontStatusBadge();
        this._updateEditableStyle();
        this._checkTextOverflow();
      }
      this.moreMenuEl.style.display = "none";
    });

    this.moreMenuEl.querySelector("#bs-font-row")?.addEventListener("click", () => {
      if (settingsView) settingsView.style.display = "none";
      if (fontView) fontView.style.display = "flex";
      const s = this.moreMenuEl.querySelector("#bs-font-search");
      if (s) s.value = "";
      renderPanelFontList("");
      setTimeout(() => s?.focus(), 40);
    });

    this.moreMenuEl.querySelector("#bs-font-back-btn")?.addEventListener("click", () => {
      if (fontView) fontView.style.display = "none";
      if (settingsView) settingsView.style.display = "flex";
    });

    this.moreMenuEl.querySelector("#bs-font-search")?.addEventListener("input", (e) => {
      renderPanelFontList(e.target.value);
    });

    this.moreMenuEl.querySelector("#bs-size-minus")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.fontSize = Math.max(4, Math.round((this._pendingSettings.fontSize - 0.5) * 10) / 10);
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-size-plus")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.fontSize = Math.min(144, Math.round((this._pendingSettings.fontSize + 0.5) * 10) / 10);
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-bold-btn")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.isBold = !this._pendingSettings.isBold;
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-italic-btn")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.isItalic = !this._pendingSettings.isItalic;
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-underline-btn")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.isUnderline = !this._pendingSettings.isUnderline;
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-color-picker")?.addEventListener("input", (e) => {
      if (!this._pendingSettings) return;
      this._pendingSettings.colorHex = e.target.value;
    });
    this.moreMenuEl.querySelector("#bs-cspace-minus")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.letterSpacing = Math.max(-2, Math.round((this._pendingSettings.letterSpacing - 0.2) * 10) / 10);
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-cspace-plus")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.letterSpacing = Math.min(10, Math.round((this._pendingSettings.letterSpacing + 0.2) * 10) / 10);
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-lspace-minus")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.lineHeight = Math.max(0.8, Math.round((this._pendingSettings.lineHeight - 0.05) * 100) / 100);
      syncPanelControls();
    });
    this.moreMenuEl.querySelector("#bs-lspace-plus")?.addEventListener("click", () => {
      if (!this._pendingSettings) return;
      this._pendingSettings.lineHeight = Math.min(2.5, Math.round((this._pendingSettings.lineHeight + 0.05) * 100) / 100);
      syncPanelControls();
    });

    this.moreMenuEl.querySelector("#mt-align-left")?.addEventListener("click", () => {
      if (this._pendingSettings) { this._pendingSettings.alignment = "left"; syncPanelControls(); }
    });
    this.moreMenuEl.querySelector("#mt-align-center")?.addEventListener("click", () => {
      if (this._pendingSettings) { this._pendingSettings.alignment = "center"; syncPanelControls(); }
    });
    this.moreMenuEl.querySelector("#mt-align-right")?.addEventListener("click", () => {
      if (this._pendingSettings) { this._pendingSettings.alignment = "right"; syncPanelControls(); }
    });
    this.moreMenuEl.querySelector("#mt-fit-select")?.addEventListener("change", (e) => {
      if (this._pendingSettings) this._pendingSettings.fitMode = e.target.value;
    });

    // Drag to move in-place box
    this._bindDragHandler();
  }

  _bindDragHandler() {
    const dragBtn = this.miniToolbarEl?.querySelector("#mt-drag-btn");
    if (!dragBtn) return;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    const startDrag = (clientX, clientY) => {
      if (!this.activeBoxEl) return;
      isDragging = true;
      startX = clientX;
      startY = clientY;
      origLeft = parseFloat(this.activeBoxEl.style.left) || 0;
      origTop = parseFloat(this.activeBoxEl.style.top) || 0;
    };

    const doDrag = (clientX, clientY) => {
      if (!isDragging || !this.activeBoxEl) return;
      const dx = clientX - startX;
      const dy = clientY - startY;
      this.activeBoxEl.style.left = `${origLeft + dx}px`;
      this.activeBoxEl.style.top = `${origTop + dy}px`;
      this._positionMiniToolbar(this.activeBoxEl);
    };

    const stopDrag = () => {
      if (isDragging) isDragging = false;
    };

    dragBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      startDrag(e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", (e) => doDrag(e.clientX, e.clientY));
    window.addEventListener("mouseup", stopDrag);

    // Mobile touch support
    dragBtn.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        startDrag(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener("touchmove", (e) => {
      if (isDragging && e.touches.length === 1) {
        doDrag(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener("touchend", stopDrag);
    window.addEventListener("touchcancel", stopDrag);
  }

  _setAlignment(alignment) {
    this.currentAlignment = alignment;
    this.moreMenuEl.querySelector("#mt-align-left")?.classList.toggle("active", alignment === "left");
    this.moreMenuEl.querySelector("#mt-align-center")?.classList.toggle("active", alignment === "center");
    this.moreMenuEl.querySelector("#mt-align-right")?.classList.toggle("active", alignment === "right");
    this._updateEditableStyle();
  }

  populateDocumentFonts(detectedFonts) {
    this._documentFonts = [];
    if (!detectedFonts || detectedFonts.length === 0) return;

    const unique = [...new Set(detectedFonts)];
    unique.forEach(f => {
      const clean = (f || "").replace(/^[A-Za-z0-9]{6}\+/, "").trim();
      if (!clean) return;
      this._documentFonts.push({
        key: clean,
        label: clean,
        css: `"${clean}", sans-serif`,
        isDocumentFont: true
      });
    });
  }

  _detectAndSelectFont(fontName, flags = 0) {
    const clean = (fontName || "").replace(/^[A-Za-z0-9]{6}\+/, "").trim();
    // Normalize string: strip all non-alphanumeric chars
    const normClean = clean.toLowerCase().replace(/[^a-z0-9]/g, "");

    const isSerif = (flags & 4) !== 0 || /times|roman|tmsrmn|serif|cambria|georgia|garamond|baskerville|palatino|minion|century|bookman|lora|merriweather|nimbusrom|freeserif|liberationserif|tinos/.test(normClean);
    const isMono = (flags & 8) !== 0 || /courier|mono|consolas|code|typewriter|menlo|fira|jetbrains/.test(normClean);

    let matchedKey = "";

    // 1. Direct fast-path: Times New Roman & common Serif font aliases
    if (/times|roman|tmsrmn|nimbusrom|tinos|liberationserif|freeserif/.test(normClean)) {
      matchedKey = "times-roman";
    }

    // 2. Check normalized label or key containment
    if (!matchedKey) {
      const sortedDefs = [...FONT_DEFINITIONS].sort((a, b) => {
        const aNorm = a.label.toLowerCase().replace(/[^a-z0-9]/g, "").length;
        const bNorm = b.label.toLowerCase().replace(/[^a-z0-9]/g, "").length;
        return bNorm - aNorm;
      });

      for (const def of sortedDefs) {
        const defKeyNorm = def.key.toLowerCase().replace(/[^a-z0-9]/g, "");
        const defLabelNorm = def.label.toLowerCase().replace(/[^a-z0-9]/g, "");

        if (normClean === defKeyNorm || normClean === defLabelNorm ||
            normClean.includes(defKeyNorm) || normClean.includes(defLabelNorm)) {
          matchedKey = def.key;
          break;
        }
      }
    }

    // 3. Comprehensive pattern & alias fallbacks
    if (!matchedKey) {
      if (/times|roman|tmsrmn/.test(normClean)) matchedKey = "times-roman";
      else if (/calibri|carlito/.test(normClean)) matchedKey = "calibri";
      else if (/caladea/.test(normClean)) matchedKey = "caladea";
      else if (/calisto/.test(normClean)) matchedKey = "calisto-mt";
      else if (/cambriamath/.test(normClean)) matchedKey = "cambria-math";
      else if (/cambria/.test(normClean)) matchedKey = "cambria";
      else if (/charter/.test(normClean)) matchedKey = "charter";
      else if (/computermodern|latinmodern/.test(normClean)) matchedKey = "computer-modern";
      else if (/constantia/.test(normClean)) matchedKey = "constantia";
      else if (/consolas/.test(normClean)) matchedKey = "consolas";
      else if (/courier/.test(normClean)) matchedKey = "courier";
      else if (/dejavusanscondensed/.test(normClean)) matchedKey = "dejavu-sans-condensed";
      else if (/dejavusansmono/.test(normClean)) matchedKey = "dejavu-sans-mono";
      else if (/dejavuserif/.test(normClean)) matchedKey = "dejavu-serif";
      else if (/dejavusans|dejavu/.test(normClean)) matchedKey = "dejavu-sans";
      else if (/droidserif/.test(normClean)) matchedKey = "droid-serif";
      else if (/droidsans/.test(normClean)) matchedKey = "droid-sans";
      else if (/firacode/.test(normClean)) matchedKey = "fira-code";
      else if (/firamono/.test(normClean)) matchedKey = "fira-mono";
      else if (/firasanscondensed/.test(normClean)) matchedKey = "fira-sans-condensed";
      else if (/firasans/.test(normClean)) matchedKey = "fira-sans";
      else if (/fontin/.test(normClean)) matchedKey = "fontin";
      else if (/frankruhl/.test(normClean)) matchedKey = "frank-ruhl-libre";
      else if (/gentium/.test(normClean)) matchedKey = "gentium-plus";
      else if (/ibmplexmono/.test(normClean)) matchedKey = "ibm-plex-mono";
      else if (/ibmplexserif/.test(normClean)) matchedKey = "ibm-plex-serif";
      else if (/ibmplex/.test(normClean)) matchedKey = "ibm-plex-sans";
      else if (/jetbrains/.test(normClean)) matchedKey = "jetbrains-mono";
      else if (/liberationmono/.test(normClean)) matchedKey = "liberation-mono";
      else if (/liberationserif/.test(normClean)) matchedKey = "liberation-serif";
      else if (/liberationsans/.test(normClean)) matchedKey = "liberation-sans";
      else if (/libera/.test(normClean)) matchedKey = "libera";
      else if (/linuxlibertine/.test(normClean)) matchedKey = "linux-libertine";
      else if (/lora/.test(normClean)) matchedKey = "lora";
      else if (/merriweathersans/.test(normClean)) matchedKey = "merriweather-sans";
      else if (/merriweather/.test(normClean)) matchedKey = "merriweather";
      else if (/montserrat/.test(normClean)) matchedKey = "montserrat";
      else if (/notosansmono/.test(normClean)) matchedKey = "noto-sans-mono";
      else if (/notosansdevanagari/.test(normClean)) matchedKey = "noto-sans-devanagari";
      else if (/notoserifdevanagari/.test(normClean)) matchedKey = "noto-serif-devanagari";
      else if (/notosansbengali/.test(normClean)) matchedKey = "noto-sans-bengali";
      else if (/notoserifbengali/.test(normClean)) matchedKey = "noto-serif-bengali";
      else if (/notosansarabic/.test(normClean)) matchedKey = "noto-sans-arabic";
      else if (/notonaskharabic/.test(normClean)) matchedKey = "noto-naskh-arabic";
      else if (/notonastaliq/.test(normClean)) matchedKey = "noto-nastaliq-urdu";
      else if (/notosanstamil/.test(normClean)) matchedKey = "noto-sans-tamil";
      else if (/notosanstelugu/.test(normClean)) matchedKey = "noto-sans-telugu";
      else if (/notosansgujarati/.test(normClean)) matchedKey = "noto-sans-gujarati";
      else if (/notosansgurmukhi/.test(normClean)) matchedKey = "noto-sans-gurmukhi";
      else if (/notosanskannada/.test(normClean)) matchedKey = "noto-sans-kannada";
      else if (/notosansmalayalam/.test(normClean)) matchedKey = "noto-sans-malayalam";
      else if (/notoserif/.test(normClean)) matchedKey = "noto-serif";
      else if (/notosans/.test(normClean)) matchedKey = "noto-sans";
      else if (/nunitosans/.test(normClean)) matchedKey = "nunito-sans";
      else if (/nunito/.test(normClean)) matchedKey = "nunito";
      else if (/opensans/.test(normClean)) matchedKey = "open-sans";
      else if (/oswald/.test(normClean)) matchedKey = "oswald";
      else if (/pacifico/.test(normClean)) matchedKey = "pacifico";
      else if (/poppins/.test(normClean)) matchedKey = "poppins";
      else if (/ptsans/.test(normClean)) matchedKey = "pt-sans";
      else if (/ptserif/.test(normClean)) matchedKey = "pt-serif";
      else if (/playfair/.test(normClean)) matchedKey = "playfair-display";
      else if (/arial|helv/.test(normClean)) matchedKey = "arial";
      else if (/georgia/.test(normClean)) matchedKey = "georgia";
      else if (/garamond/.test(normClean)) matchedKey = "garamond";
      else if (/palatino/.test(normClean)) matchedKey = "palatino";
      else if (/verdana/.test(normClean)) matchedKey = "verdana";
      else if (/tahoma/.test(normClean)) matchedKey = "tahoma";
      else if (/trebuchet/.test(normClean)) matchedKey = "trebuchet";
      else if (/centurygothic|gothic/.test(normClean)) matchedKey = "century-gothic";
      else if (/inter/.test(normClean)) matchedKey = "inter";
      else if (/roboto/.test(normClean)) matchedKey = "roboto";
      else if (/lato/.test(normClean)) matchedKey = "lato";
    }

    const unified = this._getUnifiedFontList();
    if (!matchedKey && clean && !/^(unknown|standardbase14|g_d\d+_f\d+)$/i.test(normClean)) {
      const displayLabel = clean.replace(/[-_,](Regular|Bold|Italic|Oblique|Medium|SemiBold|Light|MT|PSMT)+$/i, "").trim() || clean;
      const customKey = displayLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || clean;
      const existingCustom = unified.find(f => f.key === customKey);
      if (existingCustom) {
        matchedKey = existingCustom.key;
      } else {
        this._documentFonts.push({
          key: customKey,
          label: displayLabel,
          css: `"${displayLabel}", "${clean}", ${isMono ? "monospace" : (isSerif ? "serif" : "sans-serif")}`,
          isDocumentFont: true
        });
        matchedKey = customKey;
      }
    }

    if (!matchedKey) {
      if (isMono) matchedKey = "courier";
      else if (isSerif) matchedKey = "times-roman";
      else {
        const docFonts = State.documentInfo?.detected_fonts || [];
        const hasSerifInDoc = docFonts.some(f => /times|roman|serif|georgia|cambria|tinos/i.test(f));
        matchedKey = hasSerifInDoc ? "times-roman" : "arial";
      }
    }

    this._setSelectedFont(matchedKey);
    return matchedKey;
  }

  _getCssFontFamily(fontKey) {
    if (fontKey === "times-roman" || /times|roman|tinos/i.test(fontKey)) {
      return '"Times New Roman", Tinos, Times, "Liberation Serif", "Nimbus Roman No9 L", serif';
    }
    const found = FONT_DEFINITIONS.find(f => f.key === fontKey);
    if (found) return found.css;
    return `"${fontKey}", Arimo, Arial, sans-serif`;
  }

  _getSpanCssFontFamily(fontKey, loadedFontName, userChangedFont) {
    const baseCss = this._getCssFontFamily(fontKey);
    if (!userChangedFont && loadedFontName) {
      return `"${loadedFontName}", ${baseCss}`;
    }
    return baseCss;
  }

  _ensureGoogleFontLoaded(fontKey) {
    const GOOGLE_FONT_MAP = {
      "roboto": "Roboto:ital,wght@0,400;0,700;1,400;1,700",
      "roboto-condensed": "Roboto+Condensed:ital,wght@0,400;0,700;1,400;1,700",
      "roboto-slab": "Roboto+Slab:wght@400;700",
      "roboto-mono": "Roboto+Mono:ital,wght@0,400;0,700;1,400;1,700",
      "open-sans": "Open+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "lato": "Lato:ital,wght@0,400;0,700;1,400;1,700",
      "poppins": "Poppins:ital,wght@0,400;0,700;1,400;1,700",
      "montserrat": "Montserrat:ital,wght@0,400;0,700;1,400;1,700",
      "merriweather": "Merriweather:ital,wght@0,400;0,700;1,400;1,700",
      "merriweather-sans": "Merriweather+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "lora": "Lora:ital,wght@0,400;0,700;1,400;1,700",
      "pt-sans": "PT+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "pt-serif": "PT+Serif:ital,wght@0,400;0,700;1,400;1,700",
      "source-sans-3": "Source+Sans+3:ital,wght@0,400;0,700;1,400;1,700",
      "source-serif-4": "Source+Serif+4:ital,wght@0,400;0,700;1,400;1,700",
      "source-code-pro": "Source+Code+Pro:wght@400;700",
      "ibm-plex-sans": "IBM+Plex+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "ibm-plex-serif": "IBM+Plex+Serif:ital,wght@0,400;0,700;1,400;1,700",
      "ibm-plex-mono": "IBM+Plex+Mono:wght@400;700",
      "noto-sans": "Noto+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "noto-serif": "Noto+Serif:ital,wght@0,400;0,700;1,400;1,700",
      "noto-sans-devanagari": "Noto+Sans+Devanagari:wght@400;700",
      "noto-serif-devanagari": "Noto+Serif+Devanagari:wght@400;700",
      "noto-sans-bengali": "Noto+Sans+Bengali:wght@400;700",
      "noto-sans-arabic": "Noto+Sans+Arabic:wght@400;700",
      "nunito": "Nunito:ital,wght@0,400;0,700;1,400;1,700",
      "nunito-sans": "Nunito+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "raleway": "Raleway:ital,wght@0,400;0,700;1,400;1,700",
      "ubuntu": "Ubuntu:ital,wght@0,400;0,700;1,400;1,700",
      "work-sans": "Work+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "dm-sans": "DM+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "rubik": "Rubik:ital,wght@0,400;0,700;1,400;1,700",
      "oswald": "Oswald:wght@400;700",
      "playfair-display": "Playfair+Display:ital,wght@0,400;0,700;1,400;1,700",
      "garamond": "EB+Garamond:ital,wght@0,400;0,700;1,400;1,700",
      "fira-sans": "Fira+Sans:ital,wght@0,400;0,700;1,400;1,700",
      "fira-code": "Fira+Code:wght@400;700",
      "manrope": "Manrope:wght@400;700",
      "mulish": "Mulish:ital,wght@0,400;0,700;1,400;1,700",
      "outfit": "Outfit:wght@400;700",
      "quicksand": "Quicksand:wght@400;700",
      "karla": "Karla:ital,wght@0,400;0,700;1,400;1,700",
      "barlow": "Barlow:ital,wght@0,400;0,700;1,400;1,700"
    };

    const spec = GOOGLE_FONT_MAP[fontKey];
    if (!spec || this._loadedGoogleFonts.has(fontKey)) return;
    this._loadedGoogleFonts.add(fontKey);

    try {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
      document.head.appendChild(link);
    } catch (_) {}
  }

  _calibrateLetterSpacing(span) {
    try {
      const text = span.original_text || span.text || "";
      if (!text || text.length < 3) return 0;
      const targetWidth = (span.bbox[2] - span.bbox[0]);
      if (!targetWidth || targetWidth < 10) return 0;

      const c = document.createElement("canvas");
      const ctx = c.getContext("2d");
      const wt = this.isBold ? "bold" : "normal";
      const st = this.isItalic ? "italic" : "normal";
      ctx.font = `${st} ${wt} ${this.currentFontSize}px ${this._getCssFontFamily(this.currentFont)}`;
      const measured = ctx.measureText(text).width;
      if (!measured || measured < 5) return 0;

      const ratio = targetWidth / measured;
      // Only calibrate subtle metric differences (within ±16%)
      if (ratio >= 0.84 && ratio <= 1.16) {
        const diffPerChar = (targetWidth - measured) / Math.max(1, text.length - 1);
        return Math.max(-0.6, Math.min(1.2, Math.round(diffPerChar * 100) / 100));
      }
      return 0;
    } catch (_) {
      return 0;
    }
  }

  _updateEditableStyle() {
    if (!this.activeBoxEl) return;
    const editableDiv = this.activeBoxEl.querySelector(".inplace-text-editable");
    if (!editableDiv) return;

    const scale = State.zoomScale;
    this._ensureGoogleFontLoaded(this.currentFont);
    this.activeBoxEl.style.backgroundImage = "none";
    this.activeBoxEl.style.backgroundColor = "transparent";
    const loadedFont = this.currentSpanData?.span?.loadedFontName;
    editableDiv.style.fontFamily = this._getSpanCssFontFamily(this.currentFont, loadedFont, this.userChangedFont);
    editableDiv.style.fontSize = `${this.currentFontSize * scale}px`;
    editableDiv.style.fontWeight = this.isBold ? "bold" : "normal";
    editableDiv.style.fontStyle = this.isItalic ? "italic" : "normal";
    editableDiv.style.textDecoration = this.isUnderline ? "underline" : "none";
    const isSelectPreview = editableDiv.contentEditable !== "true" && !this.userChangedStyle && !this._hasTypedInBox;
    editableDiv.style.color = isSelectPreview ? "transparent" : this.currentColorHex;
    editableDiv.style.textAlign = this.currentAlignment;
    editableDiv.style.letterSpacing = this.currentLetterSpacing ? `${this.currentLetterSpacing * scale}px` : "normal";
  }

  _initEvents() {
    State.subscribe("spanSelected", (selectedData) => {
      if (State.activeTool === "edit-text" || State.activeTool === "select") {
        this.openForSpan(selectedData);
      } else if (State.activeTool === "redact") {
        this.quickRedactSpan(selectedData, false);
      } else if (State.activeTool === "whiteout") {
        this.quickRedactSpan(selectedData, true);
      }
    });

    State.subscribe("documentLoaded", (docInfo) => {
      this.populateDocumentFonts(docInfo.detected_fonts || []);
    });

    State.subscribe("documentReset", () => {
      const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
    });

    State.subscribe("pageRendered", ({ pageIndex }) => {
      this.reRenderPageEdits(pageIndex);
    });

    State.subscribe("zoomChanged", () => {
      if (this.activeBoxEl && this.currentSpanData) {
        const { pageIndex, span } = this.currentSpanData;
        const liveDiv = this.activeBoxEl.querySelector(".inplace-text-editable");
        const textToShow = liveDiv ? liveDiv.innerText : (span.currentText !== undefined ? span.currentText : span.text);
        const savedRect = this.customBoxRect ? { ...this.customBoxRect } : null;
        this._buildInPlaceBox(pageIndex, span, span._origHighlightEl, textToShow, savedRect);
      }
      for (let p = 0; p < State.pageCount; p++) {
        this.reRenderPageEdits(p);
      }
    });

    // Close active editor when clicking outside on the viewport
    document.addEventListener("click", (e) => {
      if (!this.activeBoxEl || !this.currentSpanData) return;
      // Prevent immediate mobile synthesized click from closing freshly opened editor
      if (Date.now() - (this._openedAt || 0) < 350) return;

      // Don't close if clicking on the editor box, mini toolbar, or more menu
      if (this.activeBoxEl.contains(e.target) || 
          this.miniToolbarEl.contains(e.target) || 
          this.moreMenuEl.contains(e.target)) return;
      // Don't close if clicking on a text span highlight or zoom controls
      if (e.target.closest(".text-span-highlight") || e.target.closest(".floating-bottom-pill")) return;
      // Auto-apply the current edit when clicking away
      this.applyEdit();
    });
  }

  openForSpan(selectedData) {
    if (this.currentSpanData && this.activeBoxEl) {
      this.applyEdit();
    }

    this._openedAt = Date.now();
    this.currentSpanData = selectedData;
    const { pageIndex, span, element } = selectedData;
    this.userChangedFont = !!span.userChangedFont;
    this.userChangedStyle = !!span.userChangedStyle;
    this.currentOpacity = span.opacity !== undefined ? span.opacity : 1.0;
    this.currentAngleDeg = span.angleDeg || 0;

    // Use current replacement text if already edited, otherwise original text
    const textToShow = span.currentText !== undefined ? span.currentText : span.text;

    // 1. Auto-detect exact original font (prioritize real embedded font name from commonObjs!)
    const flags = span.flags || 0;
    const isSerifFlag = (flags & 4) !== 0;
    const isMonoFlag = (flags & 1) !== 0 || (flags & 8) !== 0;

    let fontToUse = span.currentFont || span.rawFontName || span.font;
    if (!fontToUse || fontToUse === "Standard Base-14" || fontToUse.toLowerCase() === "unknown") {
      if (isMonoFlag) fontToUse = "courier";
      else if (isSerifFlag) fontToUse = "times-roman";
      else fontToUse = "arial";
    }

    this._detectAndSelectFont(fontToUse, flags);
    this._ensureGoogleFontLoaded(this.currentFont);

    const fontLower = (span.rawFontName || fontToUse || "").toLowerCase();

    // 2. AUTOMATIC FONT SIZE: preserve exact numeric PDF font size without rounding
    const rawSize = span.currentFontSize !== undefined ? span.currentFontSize : (span.size || 12);
    this.currentFontSize = Number(rawSize) || 12;

    // 3. AUTOMATIC BOLD / ITALIC / UNDERLINE
    const metaBold = ((flags & 16) !== 0 || (flags & 262144) !== 0 || /bold|black|heavy|semibold|demi|extrabold|700|800|900|[-,]bd\b|[-_]b\b/.test(fontLower));
    this.isBold = span.isBold !== undefined ? span.isBold : metaBold;
    this.isItalic = span.isItalic !== undefined
      ? span.isItalic
      : ((flags & 2) !== 0 || (flags & 64) !== 0 || /italic|oblique|slant|[-,]it\b/.test(fontLower));
    this.isUnderline = span.isUnderline !== undefined ? span.isUnderline : false;

    // 4. AUTOMATIC EXACT COLOR MATCHING FROM PDF GRAPHICS STATE
    if (span.currentColorHex) {
      this.currentColorHex = span.currentColorHex;
      this.currentColorRgb = span.currentColorRgb || this._hexToRgbArray(span.currentColorHex);
    } else if (span.hasOpColor || span.color !== undefined) {
      const colorInt = span.color || 0;
      const r = (colorInt >> 16) & 255;
      const g = (colorInt >> 8) & 255;
      const b = colorInt & 255;
      this.currentColorHex = `#${[r, g, b].map(x => x.toString(16).padStart(2, "0")).join("")}`;
      this.currentColorRgb = [r / 255, g / 255, b / 255];
    } else {
      this.currentColorHex = "#000000";
      this.currentColorRgb = [0, 0, 0];
    }

    // 6. Calibrate exact horizontal letter spacing to match PDF glyph rhythm
    this.currentLetterSpacing = span.letterSpacing !== undefined
      ? span.letterSpacing
      : this._calibrateLetterSpacing(span);

    // 7. Auto-detect horizontal alignment
    if (span.currentAlignment) {
      this.currentAlignment = span.currentAlignment;
    } else {
      const pageDim = State.pageDimensions[pageIndex] || { width: 612, height: 792 };
      const distLeft = span.bbox[0];
      const distRight = pageDim.width - span.bbox[2];
      const isCentered = Math.abs(distLeft - distRight) < 35 && (span.bbox[2] - span.bbox[0]) < pageDim.width * 0.75;
      this.currentAlignment = isCentered ? "center" : "left";
    }

    // Update Mini-Toolbar controls
    this._setSelectedFont(this.currentFont);

    const sizeInput = this.miniToolbarEl.querySelector("#mt-font-size");
    if (sizeInput) {
      sizeInput.value = this.currentFontSize;
      sizeInput.step = "0.5";
    }

    this.miniToolbarEl.querySelector("#mt-bold-btn")?.classList.toggle("active", this.isBold);
    this.miniToolbarEl.querySelector("#mt-italic-btn")?.classList.toggle("active", this.isItalic);
    this.miniToolbarEl.querySelector("#mt-underline-btn")?.classList.toggle("active", this.isUnderline);
    const styleBtn = this.miniToolbarEl.querySelector("#mt-style-btn");
    if (styleBtn) {
      const hasStyle = this.isBold || this.isItalic || this.isUnderline;
      styleBtn.style.color = hasStyle ? "#2563eb" : "#334155";
      styleBtn.style.background = hasStyle ? "#eff6ff" : "transparent";
    }

    const colorPicker = this.miniToolbarEl.querySelector("#mt-color-picker");
    if (colorPicker) colorPicker.value = this.currentColorHex;
    this._setAlignment(this.currentAlignment);

    // Build In-Place Bounding Box right over the text (Word-style)
    this._buildInPlaceBox(pageIndex, span, element, textToShow);
    this._updateFontStatusBadge();
    this._checkTextOverflow();
  }

  _updateFontStatusBadge() {
    const statusEl = this.moreMenuEl?.querySelector("#mt-font-status");
    if (!statusEl || !this.currentSpanData) return;
    const { span } = this.currentSpanData;
    const origName = span.rawFontName || span.font || "Unknown";
    if (!this.userChangedFont && span.loadedFontName) {
      const subsetNote = span.isSubset ? " • Subset (fallback if missing glyphs)" : "";
      statusEl.innerHTML = `<strong style="color:#059669;">Original:</strong> ${origName} (Embedded${subsetNote})`;
    } else if (this.userChangedFont) {
      statusEl.innerHTML = `<strong style="color:#2563eb;">Custom:</strong> ${this.currentFont} (orig: ${origName})`;
    } else {
      statusEl.innerHTML = `<strong style="color:#d97706;">Fallback:</strong> ${this.currentFont} (orig: ${origName})`;
    }
  }

  _showCommitError(message) {
    const banner = this.miniToolbarEl?.querySelector("#mt-error-banner");
    const textEl = this.miniToolbarEl?.querySelector("#mt-error-text");
    if (banner && textEl) {
      textEl.textContent = message || "Could not apply text edit to this PDF.";
      banner.style.display = "flex";
    }
    if (this.activeBoxEl) {
      this.activeBoxEl.style.borderColor = "#dc2626";
      this._positionMiniToolbar(this.activeBoxEl);
    }
  }

  _clearCommitError() {
    const banner = this.miniToolbarEl?.querySelector("#mt-error-banner");
    if (banner) banner.style.display = "none";
    if (this.activeBoxEl) this.activeBoxEl.style.borderColor = "#2563eb";
  }

  _checkTextOverflow() {
    const pill = this.miniToolbarEl?.querySelector("#mt-overflow-pill");
    if (!pill || !this.activeBoxEl || !this.currentSpanData) return;
    const editableDiv = this.activeBoxEl.querySelector(".inplace-text-editable");
    if (!editableDiv) return;

    const { pageIndex, span } = this.currentSpanData;
    const pageDim = State.pageDimensions[pageIndex] || { width: 612, height: 792 };
    const text = editableDiv.innerText || "";
    const boxRect = this.customBoxRect || { x0: span.bbox[0], y0: span.bbox[1], x1: span.bbox[2], y1: span.bbox[3], hasCustomWidth: false, hasCustomHeight: false };
    const availW = boxRect.hasCustomWidth
      ? Math.max(16, boxRect.x1 - boxRect.x0)
      : Math.max(20, pageDim.width - boxRect.x0 - 12);

    const cacheKey = `${this.currentFont}|${this.currentFontSize}|${this.isBold}|${this.isItalic}|${text}`;
    let measuredW = this._measureCache.get(cacheKey);
    if (measuredW === undefined) {
      const c = document.createElement("canvas");
      const ctx = c.getContext("2d");
      const wt = this.isBold ? "bold" : "normal";
      const st = this.isItalic ? "italic" : "normal";
      ctx.font = `${st} ${wt} ${this.currentFontSize}px ${this._getSpanCssFontFamily(this.currentFont, span.loadedFontName, this.userChangedFont)}`;
      measuredW = Math.max(...text.split("\n").map(line => ctx.measureText(line || " ").width));
      if (this._measureCache.size > 200) this._measureCache.clear();
      this._measureCache.set(cacheKey, measuredW);
    }

    const scale = State.zoomScale || 1;
    const contentOverflowsHeight = boxRect.hasCustomHeight && editableDiv.scrollHeight > (this.activeBoxEl.clientHeight + 3 * scale);
    const contentOverflowsWidth = boxRect.hasCustomWidth
      ? editableDiv.scrollWidth > (this.activeBoxEl.clientWidth + 3 * scale)
      : measuredW > availW;

    if (contentOverflowsWidth || contentOverflowsHeight) {
      pill.style.display = "inline-block";
      this.activeBoxEl.style.borderColor = "#f59e0b";
    } else {
      pill.style.display = "none";
      this.activeBoxEl.style.borderColor = "#2563eb";
    }
  }

  _fitFontSizeToAvailableWidth() {
    if (!this.activeBoxEl || !this.currentSpanData) return;
    const editableDiv = this.activeBoxEl.querySelector(".inplace-text-editable");
    if (!editableDiv) return;
    const { pageIndex, span } = this.currentSpanData;
    const pageDim = State.pageDimensions[pageIndex] || { width: 612, height: 792 };
    const availW = Math.max(20, pageDim.width - span.bbox[0] - 12);
    const text = editableDiv.innerText || "";

    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    const wt = this.isBold ? "bold" : "normal";
    const st = this.isItalic ? "italic" : "normal";
    ctx.font = `${st} ${wt} ${this.currentFontSize}px ${this._getSpanCssFontFamily(this.currentFont, span.loadedFontName, this.userChangedFont)}`;
    const measuredW = Math.max(...text.split("\n").map(line => ctx.measureText(line || " ").width), 1);

    if (measuredW > availW) {
      const nextSize = Math.max(5, Math.floor((this.currentFontSize * (availW / measuredW)) * 2) / 2);
      this.currentFontSize = nextSize;
      this.userChangedStyle = true;
      const sizeInput = this.miniToolbarEl.querySelector("#mt-font-size");
      if (sizeInput) sizeInput.value = nextSize;
      this._updateEditableStyle();
      this._checkTextOverflow();
    }
  }

  _classifySelectionBlock(baseRect, textToShow, fontSize) {
    const rawW = Math.max(1, (baseRect.x1 - baseRect.x0));
    const rawH = Math.max(1, (baseRect.y1 - baseRect.y0));
    const lines = String(textToShow || "").split(/\r?\n/).filter(Boolean);
    const fSize = Math.max(6, Number(fontSize) || 12);
    if (lines.length > 1 || rawH >= fSize * 1.85 || (rawH / rawW >= 0.95 && rawH >= 22)) {
      return "vertical-rect";
    }
    return "compact-block";
  }

  _collectSpansInBox(pageIndex, pdfRect) {
    const analysis = window.app?.selectionManager?.extractedPages?.get(pageIndex);
    if (!analysis || !Array.isArray(analysis.blocks)) {
      return { spans: [], lines: [], combinedText: "" };
    }
    const found = [];
    for (const block of analysis.blocks) {
      if (block.type !== 0 || !block.lines) continue;
      for (const line of block.lines) {
        for (const sp of (line.spans || [])) {
          if (!sp.text || !sp.text.trim()) continue;
          const [sx0, sy0, sx1, sy1] = sp.bbox;
          const cx = (sx0 + sx1) * 0.5;
          const cy = (sy0 + sy1) * 0.5;
          if (
            cx >= pdfRect.x0 - 4 &&
            cx <= pdfRect.x1 + 4 &&
            cy >= pdfRect.y0 - 4 &&
            cy <= pdfRect.y1 + 4
          ) {
            found.push(sp);
          }
        }
      }
    }
    found.sort((a, b) => a.bbox[1] - b.bbox[1] || a.bbox[0] - b.bbox[0]);
    const lines = [];
    for (const sp of found) {
      const last = lines[lines.length - 1];
      if (last && Math.abs(sp.bbox[1] - last[0].bbox[1]) <= 4) {
        last.push(sp);
      } else {
        lines.push([sp]);
      }
    }
    const combinedText = lines
      .map(ln => ln.map(s => (s.currentText !== undefined ? s.currentText : s.text)).join(" ").trim())
      .filter(Boolean)
      .join("\n");
    return { spans: found, lines, combinedText };
  }

  _buildInPlaceBox(pageIndex, span, originalHighlightEl, textToShow, preservedRect = null) {
    if (this.activeBoxEl) {
      this.activeBoxEl.remove();
      this.activeBoxEl = null;
    }

    const overlayLayer = document.getElementById(`page-overlay-${pageIndex}`);
    if (!overlayLayer) return;

    if (span._coverEl) {
      span._coverEl.style.visibility = "hidden";
    }
    if (originalHighlightEl) {
      originalHighlightEl.style.visibility = "hidden";
    }

    this._hasTypedInBox = false;
    const scale = State.zoomScale;
    const pageDim = State.pageDimensions[pageIndex] || { width: 612, height: 792 };
    const initBbox = (!preservedRect && Array.isArray(span._groupBbox) && span._groupBbox.length >= 4)
      ? span._groupBbox
      : span.bbox;
    const baseRect = preservedRect || {
      x0: initBbox[0],
      y0: initBbox[1],
      x1: initBbox[2],
      y1: initBbox[3],
      hasCustomWidth: false,
      hasCustomHeight: false,
      moved: false
    };
    const { x0, y0, x1, y1 } = baseRect;
    const minW = (!preservedRect && this._isAndroidApp()) ? 70 : 18;
    const minH = (!preservedRect && this._isAndroidApp()) ? 65 : 14;
    const width = Math.max(minW, (x1 - x0) * scale);
    const height = Math.max(minH, (y1 - y0) * scale);
    this._regionSelection = null;
    const blockType = (!preservedRect && span._groupSelectionType)
      ? span._groupSelectionType
      : this._classifySelectionBlock(baseRect, textToShow, this.currentFontSize);
    const isVerticalRect = blockType === "vertical-rect";

    this.customBoxRect = { ...baseRect };
    this._clearCommitError();

    const box = document.createElement("div");
    box.className = `inplace-text-box word-style-editor selection-${blockType}`;
    box.dataset.selectionType = blockType;
    box.style.position = "absolute";
    box.style.left = `${x0 * scale}px`;
    box.style.top = `${y0 * scale}px`;
    box.style.minWidth = `${width}px`;
    box.style.width = (baseRect.hasCustomWidth || isVerticalRect) ? `${width}px` : "max-content";
    box.style.maxWidth = (baseRect.hasCustomWidth || isVerticalRect) ? `${width}px` : `calc(100% - ${x0 * scale + 4}px)`;
    box.style.height = `${height}px`;
    box.style.minHeight = `${height}px`;
    const isTouch = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    box.style.boxSizing = "border-box";
    box.style.background = "transparent";
    box.style.overflow = "hidden";
    box.style.border = "1.5px solid #2563eb";
    box.style.borderRadius = "0";
    box.style.boxShadow = "none";
    box.style.padding = "0";
    box.style.display = "inline-flex";
    box.style.alignItems = "flex-start";
    box.style.zIndex = "80";

    const editableDiv = document.createElement("div");
    editableDiv.className = "inplace-text-editable";
    editableDiv.contentEditable = isTouch ? "false" : "true";
    editableDiv.spellcheck = false;
    editableDiv.innerText = textToShow;
    editableDiv.style.whiteSpace = (baseRect.hasCustomWidth || isVerticalRect) ? "pre-wrap" : "pre";
    editableDiv.style.wordBreak = (baseRect.hasCustomWidth || isVerticalRect) ? "break-word" : "normal";
    editableDiv.style.minWidth = `${Math.max(18, (x1 - x0) * scale)}px`;
    editableDiv.style.width = (baseRect.hasCustomWidth || isVerticalRect) ? "100%" : "auto";
    editableDiv.style.padding = "0";
    editableDiv.style.margin = "0";
    editableDiv.style.outline = "none";
    editableDiv.style.border = "none";
    editableDiv.style.background = "transparent";
    editableDiv.style.lineHeight = "1";
    editableDiv.style.webkitFontSmoothing = "antialiased";
    editableDiv.style.textRendering = "optimizeLegibility";
    editableDiv.style.cursor = isTouch ? "move" : "text";
    editableDiv.style.userSelect = isTouch ? "none" : "text";

    const okLabel = this.miniToolbarEl?.querySelector("#mt-ok-label");
    if (okLabel) okLabel.textContent = isTouch ? "Edit text" : "Done";

    box.appendChild(editableDiv);

    // 4 White Circular Corner Handles (NW, NE, SW, SE) with mouse + touch support
    const handleDirs = ["nw", "ne", "sw", "se"];
    handleDirs.forEach(dir => {
      const handle = document.createElement("div");
      handle.className = `text-resize-handle handle-${dir}`;
      handle.dataset.handle = dir;
      handle.title = `Resize (${dir.toUpperCase()})`;

      // Prevent accidental page scrolling on Android/mobile while touching/dragging a resize handle
      handle.addEventListener("touchstart", (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, { passive: false });
      handle.addEventListener("touchmove", (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, { passive: false });

      handle.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const workspaceEl = document.getElementById("center-workspace");
        const prevTouchAction = workspaceEl ? workspaceEl.style.touchAction : "";
        if (workspaceEl) workspaceEl.style.touchAction = "none";
        const startX = e.clientX;
        const startY = e.clientY;
        const curScale = State.zoomScale || 1;
        const startRect = {
          left: parseFloat(box.style.left) || (this.customBoxRect.x0 * curScale),
          top: parseFloat(box.style.top) || (this.customBoxRect.y0 * curScale),
          width: box.getBoundingClientRect().width,
          height: box.getBoundingClientRect().height
        };
        const minW = 24;
        const minH = Math.max(14, this.currentFontSize * curScale * 1.1);

        try { handle.setPointerCapture(e.pointerId); } catch (_) {}

        const onMove = (mv) => {
          const dx = mv.clientX - startX;
          const dy = mv.clientY - startY;
          let newL = startRect.left;
          let newT = startRect.top;
          let newW = startRect.width;
          let newH = startRect.height;

          if (dir.includes("e")) newW = Math.max(minW, startRect.width + dx);
          if (dir.includes("s")) newH = Math.max(minH, startRect.height + dy);
          if (dir.includes("w")) {
            const proposedW = Math.max(minW, startRect.width - dx);
            newL = startRect.left + (startRect.width - proposedW);
            newW = proposedW;
          }
          if (dir.includes("n")) {
            const proposedH = Math.max(minH, startRect.height - dy);
            newT = startRect.top + (startRect.height - proposedH);
            newH = proposedH;
          }

          newL = Math.max(0, Math.min(pageDim.width * curScale - minW, newL));
          newT = Math.max(0, Math.min(pageDim.height * curScale - minH, newT));
          newW = Math.min(pageDim.width * curScale - newL, newW);
          newH = Math.min(pageDim.height * curScale - newT, newH);

          box.style.left = `${newL}px`;
          box.style.top = `${newT}px`;
          if (dir.includes("e") || dir.includes("w")) {
            box.style.width = `${newW}px`;
            box.style.minWidth = `${newW}px`;
            box.style.maxWidth = `${newW}px`;
            editableDiv.style.whiteSpace = "pre-wrap";
            editableDiv.style.wordBreak = "break-word";
            this.customBoxRect.hasCustomWidth = true;
          }
          if (dir.includes("n") || dir.includes("s")) {
            box.style.height = `${newH}px`;
            box.style.minHeight = `${newH}px`;
            this.customBoxRect.hasCustomHeight = true;
          }

          this.customBoxRect.x0 = newL / curScale;
          this.customBoxRect.y0 = newT / curScale;
          this.customBoxRect.x1 = (newL + newW) / curScale;
          this.customBoxRect.y1 = (newT + newH) / curScale;
          if (dir.includes("w") || dir.includes("n")) {
            this.customBoxRect.moved = true;
          }
          this._positionMiniToolbar(box);
          this._checkTextOverflow();
        };

        const onUp = (upEv) => {
          if (workspaceEl) workspaceEl.style.touchAction = prevTouchAction;
          try { handle.releasePointerCapture(upEv.pointerId); } catch (_) {}
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });

      box.appendChild(handle);
    });

    // Smooth drag-to-move: anywhere on box in Select/Move mode, or along border while typing
    box.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".text-resize-handle")) return;
      if (e.target !== box && editableDiv.contentEditable === "true") return;
      e.preventDefault();
      e.stopPropagation();
      const workspaceEl = document.getElementById("center-workspace");
      const prevTouchAction = workspaceEl ? workspaceEl.style.touchAction : "";
      if (workspaceEl) workspaceEl.style.touchAction = "none";
      const startX = e.clientX;
      const startY = e.clientY;
      const curScale = State.zoomScale || 1;
      const startLeft = parseFloat(box.style.left) || 0;
      const startTop = parseFloat(box.style.top) || 0;
      const boxW = box.getBoundingClientRect().width;
      const boxH = box.getBoundingClientRect().height;

      const onMove = (mv) => {
        const newL = Math.max(0, Math.min(pageDim.width * curScale - boxW, startLeft + (mv.clientX - startX)));
        const newT = Math.max(0, Math.min(pageDim.height * curScale - boxH, startTop + (mv.clientY - startY)));
        box.style.left = `${newL}px`;
        box.style.top = `${newT}px`;
        this.customBoxRect.x0 = newL / curScale;
        this.customBoxRect.y0 = newT / curScale;
        this.customBoxRect.x1 = (newL + boxW) / curScale;
        this.customBoxRect.y1 = (newT + boxH) / curScale;
        this.customBoxRect.moved = true;
        this._positionMiniToolbar(box);
      };
      const onUp = () => {
        if (workspaceEl) workspaceEl.style.touchAction = prevTouchAction;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });

    editableDiv.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      if (editableDiv.contentEditable !== "true") {
        this._enterInlineTypingMode();
      }
    });

    overlayLayer.appendChild(box);
    this.activeBoxEl = box;

    this._updateEditableStyle();
    this._positionMiniToolbar(box);

    editableDiv.addEventListener("input", () => {
      this._positionMiniToolbar(box);
      this._checkTextOverflow();
    });

    if (!isTouch) {
      setTimeout(() => {
        editableDiv.focus();
        const range = document.createRange();
        range.selectNodeContents(editableDiv);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }, 50);
    }

    box.addEventListener("click", (e) => e.stopPropagation());
    box.addEventListener("mousedown", (e) => e.stopPropagation());
    box.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });

    editableDiv.addEventListener("focus", () => {
      this._suppressActiveSpanOnCanvas();
    });

    editableDiv.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this.applyEdit();
      } else if (e.key === "Escape") {
        this.cancel();
      }
    });

    const onScrollReposition = () => {
      if (this.activeBoxEl) this._positionMiniToolbar(this.activeBoxEl);
    };
    window.addEventListener("scroll", onScrollReposition, { passive: true });
    document.getElementById("center-workspace")?.addEventListener("scroll", onScrollReposition, { passive: true });
  }

  async _suppressActiveSpanOnCanvas() {
    if (!this.currentSpanData || !this.activeBoxEl || this._isSuppressingCanvas) return;
    const { pageIndex, span } = this.currentSpanData;
    const editableDiv = this.activeBoxEl.querySelector(".inplace-text-editable");
    const renderer = window.app?.renderer;
    if (!renderer || typeof renderer.renderPageWithSuppressedEdits !== "function") return;
    if (
      State.activeSuppressEdit &&
      State.activeSuppressEdit.page_number === pageIndex &&
      Math.abs(State.activeSuppressEdit.bbox[0] - span.bbox[0]) < 1 &&
      Math.abs(State.activeSuppressEdit.bbox[1] - span.bbox[1]) < 1
    ) {
      return;
    }
    this._isSuppressingCanvas = true;
    try {
      State.activeSuppressEdit = {
        page_number: pageIndex,
        original_text: span.original_text || span.text,
        replacement_text: "",
        bbox: [...span.bbox],
        baseline_y: span.baselineY,
        forceSuppress: true
      };
      await renderer.renderPageWithSuppressedEdits(pageIndex);
      const suppressed = renderer.isSpanSuppressedOnCanvas(pageIndex, span.bbox);
      if (editableDiv) {
        editableDiv.style.background = suppressed ? "transparent" : "rgba(255, 255, 255, 0.94)";
      }
    } catch (_) {
      if (editableDiv) editableDiv.style.background = "rgba(255, 255, 255, 0.94)";
    } finally {
      this._isSuppressingCanvas = false;
    }
  }

  _enterInlineTypingMode() {
    if (!this.activeBoxEl) return;
    const editableDiv = this.activeBoxEl.querySelector(".inplace-text-editable");
    if (!editableDiv) return;
    editableDiv.contentEditable = "true";
    this._hasTypedInBox = true;
    editableDiv.style.color = this.currentColorHex;
    editableDiv.style.background = "transparent";
    if (this.activeBoxEl) {
      this.activeBoxEl.style.background = "transparent";
    }
    this._suppressActiveSpanOnCanvas();
    editableDiv.style.cursor = "text";
    editableDiv.style.userSelect = "text";
    const okLabel = this.miniToolbarEl?.querySelector("#mt-ok-label");
    if (okLabel) okLabel.textContent = "Done";
    setTimeout(() => {
      editableDiv.focus();
      const range = document.createRange();
      range.selectNodeContents(editableDiv);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }, 30);
  }

  _isAndroidApp() {
    return typeof window !== "undefined" && (Boolean(window.FlutterBridge) || document.documentElement.classList.contains("direct-editor-mode"));
  }

  _isMobileLayout() {
    return typeof window !== "undefined" && window.innerWidth <= 768;
  }

  _syncToolbarMount() {
    if (!this.miniToolbarEl || !this.moreMenuEl) return;
    if (this.miniToolbarEl.parentElement !== document.body) {
      document.body.appendChild(this.miniToolbarEl);
    }
    const dock = document.getElementById("mobile-bottom-dock");
    if (this._isAndroidApp() && this._isMobileLayout() && dock) {
      if (this.moreMenuEl.parentElement !== dock) dock.appendChild(this.moreMenuEl);
    } else {
      if (this.moreMenuEl.parentElement !== document.body) document.body.appendChild(this.moreMenuEl);
    }
  }

  _positionMiniToolbar(box) {
    if (!box || !this.miniToolbarEl) return;
    this._syncToolbarMount();
    this.miniToolbarEl.style.display = "flex";
    this.miniToolbarEl.style.position = "fixed";
    const rect = box.getBoundingClientRect();
    const actualWidth = this.miniToolbarEl.offsetWidth || 310;
    const actualHeight = this.miniToolbarEl.offsetHeight || 36;
    const screenWidth = window.innerWidth;

    const minTop = screenWidth <= 768 ? 58 : 54;
    let top = rect.top - actualHeight - 8;
    if (top < minTop) {
      top = rect.bottom + 8;
    }
    const bottomLimit = screenWidth <= 768 ? (window.innerHeight - 72) : (window.innerHeight - 8);
    if (top + actualHeight > bottomLimit) {
      top = Math.max(minTop, bottomLimit - actualHeight);
    }

    // Horizontally center toolbar over text, clamped safely within screen borders
    let left = rect.left + (rect.width - actualWidth) / 2;
    const maxLeft = Math.max(8, screenWidth - actualWidth - 8);
    left = Math.max(8, Math.min(left, maxLeft));

    this.miniToolbarEl.style.top = `${Math.round(top)}px`;
    this.miniToolbarEl.style.left = `${Math.round(left)}px`;

    // Ensure style popover does not get clipped off screen bottom
    const stylePopover = this.miniToolbarEl.querySelector("#mt-style-popover");
    if (stylePopover) {
      if (top + actualHeight + 52 > window.innerHeight) {
        stylePopover.style.top = "auto";
        stylePopover.style.bottom = "calc(100% + 4px)";
      } else {
        stylePopover.style.top = "calc(100% + 4px)";
        stylePopover.style.bottom = "auto";
      }
    }
  }

  async applyEdit() {
    if (!this.currentSpanData || !this.activeBoxEl || this._isApplyingEdit) return false;
    this._isApplyingEdit = true;
    this._clearCommitError();

    const okBtn = this.miniToolbarEl?.querySelector("#mt-ok-btn");
    const prevOkHtml = okBtn ? okBtn.innerHTML : "";
    if (okBtn) {
      okBtn.disabled = true;
      okBtn.innerHTML = "...";
    }

    try {
      const { pageIndex, span, element } = this.currentSpanData;
      const editableDiv = this.activeBoxEl.querySelector(".inplace-text-editable");
      const replacementText = editableDiv ? editableDiv.innerText.trim() : (span.currentText || span.text);

      // Multi-line 135x73px region commit: update each changed line's span cleanly without overlapping
      if (this._regionSelection && this._regionSelection.lines.length > 1) {
        const editedLines = (editableDiv ? editableDiv.innerText : replacementText).split(/\r?\n/);
        const regionLines = this._regionSelection.lines;
        let anyChanged = false;
        for (let li = 0; li < regionLines.length; li++) {
          const lnSpans = regionLines[li];
          const primarySpan = lnSpans[0];
          const origLine = lnSpans.map(s => (s.currentText !== undefined ? s.currentText : s.text)).join(" ").trim();
          const newLine = (editedLines[li] !== undefined ? editedLines[li] : "").trim();
          if (newLine !== origLine || this.userChangedStyle || this.userChangedFont) {
            anyChanged = true;
            primarySpan.original_text = primarySpan.original_text || primarySpan.text;
            primarySpan.currentText = newLine;
            primarySpan.currentFont = this.currentFont;
            primarySpan.userChangedFont = !!this.userChangedFont;
            primarySpan.userChangedStyle = !!this.userChangedStyle;
            primarySpan.currentFontSize = this.currentFontSize;
            primarySpan.isBold = this.isBold;
            primarySpan.isItalic = this.isItalic;
            primarySpan.isUnderline = this.isUnderline;
            primarySpan.currentColorHex = this.currentColorHex;
            primarySpan.currentColorRgb = [...this.currentColorRgb];
            const lineBbox = [
              Math.min(...lnSpans.map(s => s.bbox[0])),
              Math.min(...lnSpans.map(s => s.bbox[1])),
              Math.max(...lnSpans.map(s => s.bbox[2])),
              Math.max(...lnSpans.map(s => s.bbox[3]))
            ];
            State.addTextEdit({
              page_number: pageIndex,
              original_text: lnSpans.map(s => s.original_text || s.text).join(" ").trim(),
              replacement_text: newLine,
              bbox: lineBbox,
              target_bbox: lineBbox,
              baseline_y: primarySpan.baselineY,
              target_baseline_y: primarySpan.baselineY,
              font_name: this.currentFont,
              original_font: primarySpan.rawFontName || primarySpan.font,
              loaded_font_name: primarySpan.loadedFontName || "",
              user_changed_font: !!this.userChangedFont,
              user_changed_style: !!this.userChangedStyle,
              opacity: this.currentOpacity !== undefined ? this.currentOpacity : 1.0,
              angle_deg: this.currentAngleDeg || 0,
              font_size: this.currentFontSize,
              text_color: [...this.currentColorRgb],
              is_bold: this.isBold,
              is_italic: this.isItalic,
              is_underline: this.isUnderline,
              letter_spacing: this.currentLetterSpacing || 0,
              line_height: this.currentLineHeight || 1.15,
              alignment: this.currentAlignment || "left",
              fit_mode: this.currentFitMode || "expand"
            });
          }
        }
        const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
        if (anyChanged) {
          this.reRenderPageEdits(pageIndex);
          const renderer = window.app?.renderer;
          if (renderer && typeof renderer.renderPage === "function") {
            await renderer.renderPage(pageIndex);
          }
        }
        return true;
      }

      // Capture previous state for undo
      const previousText = span.currentText !== undefined ? span.currentText : (span.original_text || span.text);
      const previousFont = span.currentFont || span.font;
      const previousFontSize = span.currentFontSize || span.size;
      const previousBold = span.isBold;
      const previousItalic = span.isItalic;
      const previousUnderline = span.isUnderline;
      const previousColorHex = span.currentColorHex;
      const previousColorRgb = span.currentColorRgb;
      const previousAlignment = span.currentAlignment;

      // Deep-copy the previous edit if one exists, so undo can restore it
      const previousEdit = State.pendingTextEdits.find(e => 
        e.page_number === pageIndex &&
        Math.abs(e.bbox[0] - span.bbox[0]) < 1 &&
        Math.abs(e.bbox[1] - span.bbox[1]) < 1
      );
      const previousEditCopy = previousEdit ? { ...previousEdit } : null;
      const isFirstEdit = !previousEdit;

      // Update span state with current editor values
      span.original_text = span.original_text || span.text;
      span.currentText = replacementText;
      span.currentFont = this.currentFont;
      span.userChangedFont = !!this.userChangedFont;
      span.userChangedStyle = !!this.userChangedStyle;
      span.opacity = this.currentOpacity;
      span.angleDeg = this.currentAngleDeg;
      span.currentFontSize = this.currentFontSize;
      span.isBold = this.isBold;
      span.isItalic = this.isItalic;
      span.isUnderline = this.isUnderline;
      span.currentColorHex = this.currentColorHex;
      span.currentColorRgb = [...this.currentColorRgb];
      span.letterSpacing = this.currentLetterSpacing;
      span.currentAlignment = this.currentAlignment;

      const boxRect = this.customBoxRect;
      const hasCustomSizeOrPos = !!(boxRect && (boxRect.moved || boxRect.hasCustomWidth || boxRect.hasCustomHeight));
      const targetBbox = hasCustomSizeOrPos
        ? [boxRect.x0, boxRect.y0, boxRect.x1, boxRect.y1]
        : [...span.bbox];
      const deltaY = boxRect && boxRect.moved ? (boxRect.y0 - span.bbox[1]) : 0;
      const targetBaselineY = (span.baselineY !== undefined && span.baselineY !== null)
        ? (span.baselineY + deltaY)
        : undefined;

      const editItem = {
        page_number: pageIndex,
        original_text: span.original_text,
        replacement_text: replacementText,
        bbox: [...span.bbox],
        target_bbox: targetBbox,
        baseline_y: span.baselineY,
        target_baseline_y: targetBaselineY,
        has_custom_width: !!(boxRect && boxRect.hasCustomWidth),
        has_custom_height: !!(boxRect && boxRect.hasCustomHeight),
        forceSuppress: hasCustomSizeOrPos,
        font_name: this.currentFont,
        original_font: span.rawFontName || span.font,
        loaded_font_name: span.loadedFontName || "",
        user_changed_font: !!this.userChangedFont,
        user_changed_style: !!this.userChangedStyle,
        opacity: this.currentOpacity !== undefined ? this.currentOpacity : 1.0,
        angle_deg: this.currentAngleDeg || 0,
        font_size: this.currentFontSize,
        fit_mode: this.currentFitMode,
        alignment: this.currentAlignment,
        is_bold: this.isBold,
        is_italic: this.isItalic,
        is_underline: this.isUnderline,
        flags: span.flags || 0,
        text_color: [...this.currentColorRgb],
        text_color_hex: this.currentColorHex,
        letter_spacing: this.currentLetterSpacing
      };

      State.addTextEdit(editItem);

      // Store original highlight element reference
      const originalHighlightEl = span._origHighlightEl || (element && !element.classList.contains("edited-text-overlay") ? element : null);
      if (!span._origHighlightEl && originalHighlightEl) {
        span._origHighlightEl = originalHighlightEl;
      }

      const prevState = {
        previousText,
        previousFont,
        previousFontSize,
        previousBold,
        previousItalic,
        previousUnderline,
        previousColorHex,
        previousColorRgb,
        previousAlignment
      };

      const restorePreviousState = () => {
        if (isFirstEdit) {
          State.removeTextEdit(editItem);
          span.currentText = span.original_text;
          delete span.currentFont;
          delete span.currentFontSize;
          delete span.isBold;
          delete span.isItalic;
          delete span.isUnderline;
          delete span.currentColorHex;
          delete span.currentColorRgb;
          delete span.currentAlignment;
          if (span._coverEl) {
            span._coverEl.remove();
            span._coverEl = null;
          }
          if (span._origHighlightEl) {
            span._origHighlightEl.style.display = "";
          }
        } else {
          State.updateTextEdit(editItem, previousEditCopy);
          span.currentText = prevState.previousText;
          span.currentFont = prevState.previousFont;
          span.currentFontSize = prevState.previousFontSize;
          span.isBold = prevState.previousBold;
          span.isItalic = prevState.previousItalic;
          span.isUnderline = prevState.previousUnderline;
          span.currentColorHex = prevState.previousColorHex;
          span.currentColorRgb = prevState.previousColorRgb;
          span.currentAlignment = prevState.previousAlignment;
        }
      };

      const renderer = window.app?.renderer;
      if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
        const ok = await renderer.renderPageWithSuppressedEdits(pageIndex);
        const appliedOnCanvas = !!ok && !!renderer.isSpanSuppressedOnCanvas?.(pageIndex, editItem.bbox);
        if (!appliedOnCanvas) {
          restorePreviousState();
          await renderer.renderPageWithSuppressedEdits(pageIndex).catch(() => false);
          const errMsg = (renderer.lastPreviewWarnings && renderer.lastPreviewWarnings[0]) ||
            "Could not commit text edit to this PDF object. Your typed text is preserved so you can adjust or cancel.";
          this._showCommitError(errMsg);
          State.emit("toast", { type: "error", message: errMsg });
          return false;
        }

        HistoryManager.record({
          type: "text_edit",
          description: `Edit: "${previousText.substring(0, 20)}" → "${replacementText.substring(0, 20)}"`,
          undo: () => {
            restorePreviousState();
            renderer.renderPageWithSuppressedEdits(pageIndex).then((rOk) => {
              if (rOk) this.reRenderPageEdits(pageIndex);
              else renderer.renderPage(pageIndex);
            });
            const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
          },
          redo: () => {
            State.addTextEdit(editItem);
            span.currentText = replacementText;
            span.currentFont = editItem.font_name;
            span.currentFontSize = editItem.font_size;
            span.isBold = editItem.is_bold;
            span.isItalic = editItem.is_italic;
            span.isUnderline = editItem.is_underline;
            span.currentColorHex = editItem.text_color_hex;
            span.currentColorRgb = editItem.text_color;
            span.currentAlignment = editItem.alignment;
            renderer.renderPageWithSuppressedEdits(pageIndex).then((rOk) => {
              if (rOk) this.reRenderPageEdits(pageIndex);
            });
            const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
          }
        });

        this.reRenderPageEdits(pageIndex);
        const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
        return true;
      } else {
        this._renderVisualTextReplacement(pageIndex, span, replacementText, span._origHighlightEl, editItem);
        const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
        return true;
      }
    } finally {
      this._isApplyingEdit = false;
      if (okBtn) {
        okBtn.disabled = false;
        okBtn.innerHTML = prevOkHtml;
      }
    }
  }

  applyDelete() {
    if (!this.currentSpanData) return;
    const { pageIndex, span, element } = this.currentSpanData;

    const previousText = span.currentText !== undefined ? span.currentText : (span.original_text || span.text);
    const previousEdit = State.pendingTextEdits.find(e => 
      e.page_number === pageIndex &&
      Math.abs(e.bbox[0] - span.bbox[0]) < 1 &&
      Math.abs(e.bbox[1] - span.bbox[1]) < 1
    );
    const previousEditCopy = previousEdit ? { ...previousEdit } : null;

    const deleteItem = {
      page_number: pageIndex,
      original_text: span.original_text || span.text,
      replacement_text: "",
      bbox: span.bbox,
      baseline_y: span.baselineY,
      font_name: this.currentFont,
      font_size: this.currentFontSize,
      alignment: this.currentAlignment
    };

    State.addTextEdit(deleteItem);
    span.currentText = "";

    const originalHighlightEl = span._origHighlightEl || (element && !element.classList.contains("edited-text-overlay") ? element : null);
    if (!span._origHighlightEl && originalHighlightEl) {
      span._origHighlightEl = originalHighlightEl;
    }

    const restoreDelete = () => {
      if (!previousEditCopy) {
        State.removeTextEdit(deleteItem);
        span.currentText = span.original_text;
        if (span._coverEl) {
          span._coverEl.remove();
          span._coverEl = null;
        }
        if (originalHighlightEl) originalHighlightEl.style.display = "";
      } else {
        State.updateTextEdit(deleteItem, previousEditCopy);
        span.currentText = previousText;
      }
    };

    this.hide();

    const renderer = window.app?.renderer;
    if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
      renderer.renderPageWithSuppressedEdits(pageIndex).then((ok) => {
        const appliedOnCanvas = !!ok && !!renderer.isSpanSuppressedOnCanvas?.(pageIndex, deleteItem.bbox);
        if (!appliedOnCanvas) {
          restoreDelete();
          return;
        }

        HistoryManager.record({
          type: "text_delete",
          description: `Delete: "${previousText}"`,
          undo: () => {
            restoreDelete();
            renderer.renderPageWithSuppressedEdits(pageIndex).then((rOk) => {
              if (rOk) this.reRenderPageEdits(pageIndex);
            });
            const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
          },
          redo: () => {
            State.addTextEdit(deleteItem);
            span.currentText = "";
            renderer.renderPageWithSuppressedEdits(pageIndex).then((rOk) => {
              if (rOk) this.reRenderPageEdits(pageIndex);
            });
            const hadSuppress = !!State.activeSuppressEdit;
      const suppressPage = State.activeSuppressEdit?.page_number;
      State.activeSuppressEdit = null;
      this.hide();
      if (hadSuppress && suppressPage !== undefined) {
        const renderer = window.app?.renderer;
        if (renderer && typeof renderer.renderPageWithSuppressedEdits === "function") {
          renderer.renderPageWithSuppressedEdits(suppressPage);
        }
      }
          }
        });

        this.reRenderPageEdits(pageIndex);
      });
    } else {
      this._renderVisualTextReplacement(pageIndex, span, "", originalHighlightEl, deleteItem);
    }
  }

  quickRedactSpan(selectedData, isWhiteout = false) {
    const { pageIndex, span, element } = selectedData;
    const redactionItem = {
      page_number: pageIndex,
      bbox: span.bbox,
      color: isWhiteout ? [1.0, 1.0, 1.0] : [0.0, 0.0, 0.0],
      fill: true,
      text_to_redact: span.original_text || span.text,
      is_whiteout: isWhiteout
    };

    State.addRedaction(redactionItem);

    const overlayLayer = document.getElementById(`page-overlay-${pageIndex}`);
    let box = null;
    if (overlayLayer) {
      const scale = State.zoomScale;
      const [x0, y0, x1, y1] = span.bbox;
      box = document.createElement("div");
      box.className = "redaction-preview-box";
      box.style.position = "absolute";
      box.style.left = `${(x0 - 1) * scale}px`;
      box.style.top = `${(y0 - 1) * scale}px`;
      box.style.width = `${(x1 - x0 + 2) * scale}px`;
      box.style.height = `${(y1 - y0 + 2) * scale}px`;
      box.style.background = isWhiteout ? "#ffffff" : "#000000";
      box.style.zIndex = "5";
      overlayLayer.appendChild(box);
    }

    if (element) element.style.display = "none";

    HistoryManager.record({
      type: isWhiteout ? "whiteout" : "redaction",
      description: `${isWhiteout ? "Whiteout" : "Blackout"}: "${span.text}"`,
      undo: () => {
        State.removeRedaction(redactionItem);
        if (box) box.remove();
        if (element) element.style.display = "block";
      },
      redo: () => {
        State.addRedaction(redactionItem);
        if (box && overlayLayer) overlayLayer.appendChild(box);
        if (element) element.style.display = "none";
      }
    });
  }

  _renderVisualTextReplacement(pageIndex, origSpan, replacementText, highlightElement, editItem) {
    const overlayLayer = document.getElementById(`page-overlay-${pageIndex}`);
    if (!overlayLayer) return;

    const scale = State.zoomScale;
    const [x0, y0, x1, y1] = origSpan.bbox;
    const origWidth = (x1 - x0) * scale;
    const origHeight = (y1 - y0) * scale;

    let cover = origSpan._coverEl;
    if (!cover || !cover.parentElement) {
      cover = document.createElement("div");
      cover.className = "text-span-highlight edited-text-overlay";
      origSpan._coverEl = cover;
      overlayLayer.appendChild(cover);

      // Re-editing handler with pointerup & click support and debouncing for mobile touch
      let lastReEdit = 0;
      const triggerReEdit = (e) => {
        const now = Date.now();
        if (now - lastReEdit < 250) return;
        lastReEdit = now;
        e.stopPropagation();
        e.preventDefault();

        if (State.activeTool === "redact") {
          this.quickRedactSpan({ pageIndex, span: origSpan, element: cover }, false);
        } else if (State.activeTool === "whiteout") {
          this.quickRedactSpan({ pageIndex, span: origSpan, element: cover }, true);
        } else {
          State.setActiveTool("edit-text");
          this.openForSpan({
            pageIndex,
            span: origSpan,
            element: cover
          });
        }
      };

      cover.addEventListener("pointerup", triggerReEdit);
      cover.addEventListener("click", triggerReEdit);

      // Prevent pointerdown and mousedown from propagating to canvas tools
      cover.addEventListener("pointerdown", (e) => e.stopPropagation());
      cover.addEventListener("mousedown", (e) => e.stopPropagation());
    }

    const isRenderedOnPdfCanvas = !!window.app?.renderer?.isSpanSuppressedOnCanvas?.(pageIndex, editItem.bbox);
    const fontSizePt = editItem.font_size || origSpan.size;
    const topCoord = (editItem.baseline_y !== undefined && editItem.baseline_y !== null)
      ? (editItem.baseline_y - fontSizePt * 0.85)
      : y0;
    cover.style.position = "absolute";
    cover.style.left = `${x0 * scale}px`;
    cover.style.top = `${topCoord * scale}px`;
    cover.style.minWidth = `${origWidth}px`;
    cover.style.width = "max-content";
    cover.style.maxWidth = `calc(100% - ${x0 * scale + 4}px)`;
    cover.style.height = `${Math.max(origHeight, fontSizePt * 1.15 * scale)}px`;
    cover.style.minHeight = `${origHeight}px`;
    cover.style.backgroundColor = "transparent";
    cover.style.backgroundImage = "none";
    cover.style.zIndex = "6";
    cover.style.visibility = "visible";
    cover.title = `Edited: "${replacementText}" (Click to edit again)`;
    cover.style.display = "block";
    cover.style.padding = "0";
    cover.style.cursor = "pointer";
    cover.style.pointerEvents = "auto";
    cover.style.overflow = "visible";

    if (editItem.alignment === "center") {
      cover.style.textAlign = "center";
    } else if (editItem.alignment === "right") {
      cover.style.textAlign = "right";
    } else {
      cover.style.textAlign = "left";
    }

    // Modified PDF text is rendered directly by PDF.js on the canvas; keep hit-target text transparent so duplicate text is never drawn.
    const letterSpacingVal = editItem.letter_spacing !== undefined ? editItem.letter_spacing : (origSpan.letterSpacing || 0);

    cover.innerHTML = "";
    const textEl = document.createElement("span");
    textEl.textContent = replacementText;
    textEl.style.color = "transparent";
    textEl.style.fontSize = `${(editItem.font_size || origSpan.size) * scale}px`;
    textEl.style.fontFamily = this._getSpanCssFontFamily(
      editItem.font_name,
      editItem.loaded_font_name || origSpan.loadedFontName,
      editItem.user_changed_font
    );
    textEl.style.fontWeight = editItem.is_bold ? "bold" : "normal";
    textEl.style.fontStyle = editItem.is_italic ? "italic" : "normal";
    textEl.style.textDecoration = editItem.is_underline ? "underline" : "none";
    textEl.style.letterSpacing = letterSpacingVal ? `${letterSpacingVal * scale}px` : "normal";
    textEl.style.whiteSpace = "pre";
    textEl.style.lineHeight = "1";
    textEl.style.webkitFontSmoothing = "antialiased";
    textEl.style.textRendering = "optimizeLegibility";
    textEl.style.pointerEvents = "none"; // Text inside cover shouldn't eat clicks

    cover.appendChild(textEl);

    if (highlightElement && highlightElement !== cover) {
      highlightElement.style.display = "none";
    }
  }

  reRenderPageEdits(pageIndex) {
    const pageEdits = State.pendingTextEdits.filter(e => e.page_number === pageIndex);
    if (!pageEdits || pageEdits.length === 0) return;

    const overlayLayer = document.getElementById(`page-overlay-${pageIndex}`);
    if (!overlayLayer) return;

    // Retrieve extracted page analysis to locate spans
    const analysis = window.app?.selectionManager?.extractedPages?.get(pageIndex);

    pageEdits.forEach(edit => {
      // Find matching span
      let span = null;
      if (analysis) {
        for (const block of (analysis.blocks || [])) {
          if (block.type !== 0) continue;
          for (const line of (block.lines || [])) {
            for (const s of (line.spans || [])) {
              if (Math.abs(s.bbox[0] - edit.bbox[0]) < 1.5 && Math.abs(s.bbox[1] - edit.bbox[1]) < 1.5) {
                span = s;
                break;
              }
            }
            if (span) break;
          }
          if (span) break;
        }
      }

      if (!span) {
        // Fallback: construct span descriptor from edit item
        span = {
          bbox: [...edit.bbox],
          text: edit.original_text,
          original_text: edit.original_text,
          currentText: edit.replacement_text,
          font: edit.original_font,
          currentFont: edit.font_name,
          size: edit.font_size,
          currentFontSize: edit.font_size,
          isBold: edit.is_bold,
          isItalic: edit.is_italic,
          isUnderline: edit.is_underline,
          currentColorHex: edit.text_color_hex,
          currentColorRgb: edit.text_color,
          currentAlignment: edit.alignment,
          flags: edit.flags || 0
        };
      }

      // Hide raw highlight if it exists
      if (span._origHighlightEl) {
        span._origHighlightEl.style.display = "none";
      }

      // Ensure cover element is rendered with current zoom scale
      this._renderVisualTextReplacement(pageIndex, span, edit.replacement_text, span._origHighlightEl, edit);
    });
  }

  cancel() {
    if (this.currentSpanData && this.currentSpanData.span && this.currentSpanData.span._coverEl) {
      this.currentSpanData.span._coverEl.style.visibility = "visible";
    }
    this.hide();
  }

  hide() {
    if (this.activeBoxEl) {
      this.activeBoxEl.remove();
      this.activeBoxEl = null;
    }
    this._clearCommitError();
    this.customBoxRect = null;
    if (this._regionSelection && Array.isArray(this._regionSelection.spans)) {
      this._regionSelection.spans.forEach(rs => {
        if (rs._origHighlightEl) rs._origHighlightEl.style.visibility = "";
      });
      this._regionSelection = null;
    }
    if (this.currentSpanData?.element) {
      this.currentSpanData.element.style.visibility = "";
    }
    this.miniToolbarEl.style.display = "none";
    this.moreMenuEl.style.display = "none";
    this.currentSpanData = null;
    document.querySelectorAll(".text-span-highlight.selected").forEach(el => el.classList.remove("selected"));
  }

  _hexToRgbArray(hex) {
    const c = hex.replace("#", "");
    const r = parseInt(c.slice(0, 2), 16) / 255.0;
    const g = parseInt(c.slice(2, 4), 16) / 255.0;
    const b = parseInt(c.slice(4, 6), 16) / 255.0;
    return [r, g, b];
  }

  _rgbArrayToHex(rgbArr) {
    if (!rgbArr || rgbArr.length < 3) return "#000000";
    const toHex = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
    return `#${toHex(rgbArr[0])}${toHex(rgbArr[1])}${toHex(rgbArr[2])}`;
  }
}
