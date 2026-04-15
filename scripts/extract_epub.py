#!/usr/bin/env python3
"""Extract ePUB content into a React-ready JSON + image assets."""

import json
import os
import re
import zipfile
from html.parser import HTMLParser
from pathlib import Path

EPUB_PATH = Path(__file__).resolve().parent.parent / "2C SLM.epub"
OUTPUT_DIR = Path(__file__).resolve().parent.parent / "chem2c-manual"
IMAGES_DIR = OUTPUT_DIR / "public" / "images"
DATA_DIR = OUTPUT_DIR / "src" / "data"

# Chapter order from the ePUB spine
CHAPTERS = [
    {
        "file": "OEBPS/cover.xhtml",
        "id": "cover",
        "title": "Cover",
        "category": "front",
    },
    {
        "file": "OEBPS/0_-_2C_Acknowledgements_-_TOC_-_Intro_20260409.xhtml",
        "id": "introduction",
        "title": "Introduction",
        "category": "front",
    },
    {
        "file": "OEBPS/1_-_Redox_Titrations.xhtml",
        "id": "redox-titrations",
        "title": "Redox Titrations",
        "category": "experiment",
    },
    {
        "file": "OEBPS/1.5_-_Nomenclature_of_Transition_Metal_Complexes.xhtml",
        "id": "nomenclature",
        "title": "Nomenclature of Transition Metal Complexes",
        "category": "experiment",
    },
    {
        "file": "OEBPS/2_-_Electrochemical_Cells.xhtml",
        "id": "electrochemical-cells",
        "title": "Electrochemical Cells",
        "category": "experiment",
    },
    {
        "file": "OEBPS/3_-_EDTA_Titrations.xhtml",
        "id": "edta-titrations",
        "title": "EDTA Titrations",
        "category": "experiment",
    },
    {
        "file": "OEBPS/4_-_Inorganic_Qualitative_Analysis_trial.xhtml",
        "id": "qualitative-analysis",
        "title": "Inorganic Qualitative Analysis",
        "category": "experiment",
    },
    {
        "file": "OEBPS/5_-_Synthesis_of_a_Transition_Metal_Coordination_Complex.xhtml",
        "id": "synthesis",
        "title": "Synthesis of a Transition Metal Coordination Complex",
        "category": "experiment",
    },
    {
        "file": "OEBPS/6_-_A_Spectroscopy_Study.xhtml",
        "id": "spectroscopy",
        "title": "A Spectroscopy Study",
        "category": "experiment",
    },
    {
        "file": "OEBPS/7_-_A_Kinetics_Study.xhtml",
        "id": "kinetics",
        "title": "A Kinetics Study",
        "category": "experiment",
    },
    {
        "file": "OEBPS/[TG]_standard_addition.xhtml",
        "id": "standard-addition",
        "title": "Technical Guide: Standard Addition for Vitamin C",
        "category": "experiment",
    },
    {
        "file": "OEBPS/8_-_Determination_of_Vitamin_C_Content_via_a_Redox_Titration.xhtml",
        "id": "vitamin-c",
        "title": "Determination of Vitamin C Content",
        "category": "experiment",
    },
    {
        "file": "OEBPS/Chem_2_Appendix_TOC_test.xhtml",
        "id": "appendix",
        "title": "Appendix: Procedures & Safety",
        "category": "appendix",
    },
]


def extract_images(zf: zipfile.ZipFile):
    """Extract all images from the ePUB to public/images/."""
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    count = 0
    for name in zf.namelist():
        if name.startswith("OEBPS/image/"):
            filename = os.path.basename(name)
            if not filename:
                continue
            data = zf.read(name)
            (IMAGES_DIR / filename).write_bytes(data)
            count += 1
    print(f"  Extracted {count} images to {IMAGES_DIR}")


def clean_html(raw_xhtml: str) -> str:
    """Clean XHTML for use in React dangerouslySetInnerHTML."""
    # Remove XML declaration and DOCTYPE
    html = re.sub(r'<\?xml[^?]*\?>', '', raw_xhtml)
    html = re.sub(r'<!DOCTYPE[^>]*>', '', html)

    # Extract just the <body> content
    body_match = re.search(r'<body[^>]*>(.*)</body>', html, re.DOTALL)
    if body_match:
        html = body_match.group(1)

    # Rewrite image paths: src="image/foo.png" → src="/images/foo.png"
    html = re.sub(r'src="image/', 'src="/images/', html)

    # Remove epub: namespace attributes (not valid in HTML5)
    html = re.sub(r'\s+epub:type="[^"]*"', '', html)

    # Remove role="doc-pagebreak" divs (print artifacts)
    html = re.sub(r'<div[^>]*role="doc-pagebreak"[^>]*/>', '', html)
    html = re.sub(r'<div[^>]*role="doc-pagebreak"[^>]*>\s*</div>', '', html)

    # Remove empty divs from InDesign artifacts
    html = re.sub(
        r'<div[^>]*class="_idGenObjectLayout-1"[^>]*>\s*<div[^>]*class="Basic-Graphics-Frame"[^>]*>\s*</div>\s*</div>',
        '',
        html
    )

    # Fix the "pleaswe" typo in both sources
    html = html.replace('pleaswe contact', 'please contact')

    # Clean up excessive whitespace
    html = re.sub(r'\n\s*\n\s*\n', '\n\n', html)

    return html.strip()


def clean_appendix_html(html: str) -> str:
    """Fix appendix-specific heading and label issues."""

    # --- FIX 1: Convert TOC <p> tags to proper heading tags ---
    # Cover-Page_Title <p> → <h1>
    html = re.sub(
        r'<p\s+class="Cover-Page_Title">(.*?)</p>',
        r'<h1 class="appendix-title">\1</h1>',
        html
    )

    # TOC-Title-level-1 → <h2> (major sections)
    html = re.sub(
        r'<p\s+class="TOC-Title-level-1">(.*?)</p>',
        r'<h2 class="appendix-toc-h2">\1</h2>',
        html
    )

    # TOC-Title-Level-2 → <h3> (sub-sections)
    html = re.sub(
        r'<p\s+class="TOC-Title-Level-2">(.*?)</p>',
        r'<h3 class="appendix-toc-h3">\1</h3>',
        html
    )

    # TOC-Title-level-3 → <h4> (numbered items)
    html = re.sub(
        r'<p\s+class="TOC-Title-level-3">(.*?)</p>',
        r'<h4 class="appendix-toc-h4">\1</h4>',
        html
    )

    # Table-of-Contents_TOC-Title-Style → <h2>
    html = re.sub(
        r'<p\s+class="Table-of-Contents_TOC-Title-Style">(.*?)</p>',
        r'<h2 class="appendix-toc-title">\1</h2>',
        html
    )

    # --- FIX 2: Fix page numbers in TOC entries ---
    # First, globally replace &#9; tab entities with spaces
    html = re.sub(r'&#9;', ' ', html)

    # The TOC entries have nested <a> and <span> tags, so use DOTALL and greedy
    # matching up to the last "A-\d+" before </h2> or </h3>
    def fix_page_num(match):
        full = match.group(0)
        # Find the page number pattern
        pn = re.search(r'\s*(A-\d+)\s*(?:</)', full)
        if not pn:
            return full
        page = pn.group(1)
        # Remove the page number from the text and re-append it as a styled span
        cleaned = full[:pn.start()] + f' <span class="appendix-page-num">({page})</span>' + full[pn.end()-2:]
        return cleaned

    # Fix h2 TOC entries
    html = re.sub(r'<h2 class="appendix-toc-h2">.*?</h2>', fix_page_num, html, flags=re.DOTALL)

    # Fix h3 TOC entries
    html = re.sub(r'<h3 class="appendix-toc-h3">.*?</h3>', fix_page_num, html, flags=re.DOTALL)

    # --- FIX 3: Convert body section headers to consistent heading tags ---
    # Cover-Page_Appendix-Styles_Section-Header <h2> → keep as <h2> but add class
    html = re.sub(
        r'<h2\s+class="Cover-Page_Appendix-Styles_Section-Header">(.*?)</h2>',
        r'<h2 class="appendix-section-header">\1</h2>',
        html
    )

    # Sub-section headers
    html = re.sub(
        r'<h3\s+class="Headers_Sub-Section-Header">(.*?)</h3>',
        r'<h3 class="appendix-subsection-header">\1</h3>',
        html
    )

    # Callout titles (Warning, Notice, Caution)
    html = re.sub(
        r'<h3\s+class="Body_Callout-text_boxed-text-title-no-shade">(.*?)</h3>',
        r'<h4 class="appendix-callout-title">\1</h4>',
        html
    )

    # --- FIX 4: Convert centered bold section labels to proper headings ---
    html = re.sub(
        r'<p\s+class="Cover-Page_Appendix-Styles_Section-Body-Centered-Bold">(.*?)</p>',
        r'<h3 class="appendix-centered-heading">\1</h3>',
        html
    )

    # --- FIX 5: Main section titles in the body content ---
    # Intro-and-Appendix-Section-Styles_Main-Section-Title → <h2>
    html = re.sub(
        r'<p[^>]*class="[^"]*Main-Section-Title[^"]*"[^>]*>(.*?)</p>',
        r'<h2 class="appendix-main-title">\1</h2>',
        html,
        flags=re.DOTALL
    )

    # Sub-Section-Title → <h3>
    html = re.sub(
        r'<p[^>]*class="[^"]*Sub-Section-Title[^"]*"[^>]*>(.*?)</p>',
        r'<h3 class="appendix-sub-title">\1</h3>',
        html,
        flags=re.DOTALL
    )

    # Sub-Section-Header → <h3>
    html = re.sub(
        r'<p[^>]*class="[^"]*Sub-Section-Header[^"]*"[^>]*>(.*?)</p>',
        r'<h3 class="appendix-sub-title">\1</h3>',
        html,
        flags=re.DOTALL
    )

    # --- FIX 6: Convert numbered <li> topic headers to proper <h4> subheadings ---
    # These are items like "1. General Guidelines for Handling Solids", "6. Burets", etc.
    # In the ePUB they're <li class="..Appendix-Topic-List..Header.." value="N">
    # They should be <h4> subheadings, not list items
    def li_to_heading(match):
        full = match.group(0)
        value = match.group(1)  # the number
        inner = match.group(2)  # content inside the li
        # Strip anchor tags but keep the id
        anchor = ''
        anchor_match = re.search(r'<a\s+id="([^"]+)"[^>]*></a>', inner)
        if anchor_match:
            anchor = f' id="{anchor_match.group(1)}"'
            inner = re.sub(r'<a\s+id="[^"]+"></a>', '', inner)
        # Strip pagebreak spans
        inner = re.sub(r'<span[^>]*role="doc-pagebreak"[^>]*></span>', '', inner)
        # Get just the text heading (before any nested <ol>)
        nested_ol = ''
        ol_match = re.search(r'(<ol\b.*)', inner, re.DOTALL)
        if ol_match:
            nested_ol = ol_match.group(1)
            inner = inner[:ol_match.start()]
        inner = inner.strip()
        result = f'<h4 class="appendix-numbered-heading"{anchor}>{value}. {inner}</h4>'
        if nested_ol:
            result += '\n' + nested_ol
        return result

    html = re.sub(
        r'<li\s+class="[^"]*Appendix-Topic-List[^"]*Header[^"]*"\s+value="(\d+)">(.*?)</li>',
        li_to_heading,
        html,
        flags=re.DOTALL
    )

    # Clean up any orphaned <ol> that now only contain subheading-converted items
    # Remove empty <ol></ol> pairs
    html = re.sub(r'<ol>\s*</ol>', '', html)

    return html


def extract_plain_text(html: str) -> str:
    """Extract plain text from HTML for search indexing."""
    class _TextExtractor(HTMLParser):
        def __init__(self):
            super().__init__()
            self.parts = []
            self._skip = False

        def handle_starttag(self, tag, attrs):
            if tag in ('script', 'style'):
                self._skip = True

        def handle_endtag(self, tag):
            if tag in ('script', 'style'):
                self._skip = False
            if tag in ('p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'tr', 'br', 'td', 'th'):
                self.parts.append(' ')

        def handle_data(self, data):
            if not self._skip:
                self.parts.append(data)

    ext = _TextExtractor()
    ext.feed(html)
    text = ''.join(ext.parts)
    # Collapse whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def process_chapters(zf: zipfile.ZipFile) -> list:
    """Process all ePUB chapters into JSON-ready dicts."""
    chapters = []
    for i, ch in enumerate(CHAPTERS):
        raw = zf.read(ch["file"]).decode("utf-8")
        html = clean_html(raw)

        # For the appendix, fix heading hierarchy and labels
        if ch["id"] == "appendix":
            html = clean_appendix_html(html)

        # For the intro chapter, inject the revision date from the PDF
        if ch["id"] == "introduction":
            # Add revision date after the student info section
            html = html.replace(
                'Safety Chemicals',
                'Safety Chemicals\n</p>\n<p class="Body_Section-Body" style="margin-top: 2em;"><strong>Revision Date:</strong> April 2026'
            )

        plain_text = extract_plain_text(html)

        chapters.append({
            "id": ch["id"],
            "title": ch["title"],
            "category": ch["category"],
            "order": i,
            "html": html,
            "searchText": plain_text[:5000],  # Truncate for reasonable JSON size
        })

    return chapters


def main():
    print(f"Reading ePUB: {EPUB_PATH}")
    with zipfile.ZipFile(EPUB_PATH, "r") as zf:
        print("Extracting images...")
        extract_images(zf)

        print("Processing chapters...")
        chapters = process_chapters(zf)

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "chapters.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(chapters, f, ensure_ascii=False)

    total_size = out_path.stat().st_size
    print(f"  Wrote {len(chapters)} chapters to {out_path} ({total_size / 1024:.0f} KB)")
    print("Done!")


if __name__ == "__main__":
    main()
