# Profile PDF / print view

`print.html` is the dedicated, animation-free A4 summary. `print.js` reads the current `index.html` and composes all four process steps, six capabilities, five tool groups, three selected cases, sixteen archive cards (eight practice projects grouped into two companies), experience, awards, all three story tabs, and contact links. Hidden design hypotheses are included only for the selected cases and remain explicitly marked as proposals, not verified outcomes.

The print view reflects the current site. `assets/pdfs/lee-eungyu-profile-site.pdf` is a dated download snapshot; regenerate it when the portfolio changes. The original uploaded portfolio PDFs are unchanged. `home-print.css` is only a safety fallback for printing the interactive home page directly; use the dedicated view for reliable pagination.

## Regeneration

1. Update the snapshot date in `print.js`, the homepage export note, and PDF metadata in `scripts/finalize-profile-pdf.py`.
2. Serve the repository at `http://127.0.0.1:4188/`, including correct SVG and ICO MIME types.
3. Render `print.html` with Edge/Chromium's headless `--print-to-pdf` command, `--no-pdf-header-footer`, and an isolated temporary user-data directory. Wait for images to load (current 12s virtual-time budget).
4. Run `python scripts/finalize-profile-pdf.py tmp/pdfs/raw.pdf assets/pdfs/lee-eungyu-profile-site.pdf`. It compresses embedded images without changing website assets and replaces local PDF resource URLs with public Vercel URLs.
5. Render every PDF page with Poppler and check layout, images and text; verify A4 dimensions, page count, no local links, and all newly added content. The current expected count is 13; adjust deliberately after layout changes.
6. Run `node tests/content.cjs` and `node tests/print.cjs` before deploying.

## Print / download component

- Existing pill-link visual pattern, minimum 48px target, wrapping layout on small screens.
- Home links open the print view in a separate tab without disturbing site animations.
- The print button remains disabled until the document, fonts and images are ready, then calls the browser's native print dialog. It does not submit a job to a printer automatically.
- Print toolbar and preparation status are hidden in the PDF; visible page footers provide page numbers.
- Direct PDF download is available even without JavaScript. JavaScript fetch failure displays a download fallback.
- Recommendations: A4 portrait, 100% scale, browser header/footer off. The PDF uses system Korean fonts embedded by the renderer, with a white background and restrained purple accents.
