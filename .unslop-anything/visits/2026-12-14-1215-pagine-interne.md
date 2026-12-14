Dr. Unslopovich's treatment
Verdict: Two layout nits left over from the HASTE visit, both in the shared stylesheet; fixed without touching a word or a color.
Stack: Hand-written static HTML on GitHub Pages, web only, Italian, dark only.
Reviewed: inner pages that use assets/css/pagina.css (progetti/haste, fridays-for-future, innovazione-digitale, nemici-miei; footer also progetti/ and articoli/). Healthy-to-light case; the owner's three decided items (BUMP!, "10.000 firme", inner-scroll card) are out of scope per the chart.
Score: unchanged at 23/24 on haste; this is polish, not a scoring change.
Performance: not profiled; CSS-only change, no new requests.

Changed
- assets/css/pagina.css .facts: grid columns minmax(…,1fr) -> minmax(…,auto), so a long value (Ruolo "Fondatore, direzione editoriale, sviluppo") gets the width it needs instead of an equal quarter.
- assets/css/pagina.css footer nav: flex-wrap -> inline-block items with text-wrap:balance, so on a phone the last link ("GitHub") no longer wraps onto a line of its own.

Verified
- Lighthouse accessibility 100, SEO 100, target-size pass on the four project pages, mobile and desktop.
- Full-page screenshots reviewed: haste and innovazione-digitale desktop; innovazione-digitale and nemici-miei at 412 px (footer rows balanced).
- record.js --check: 164/164 links, 37/37 ids, 6/6 files kept.
- Detector on pagina.css: 4 hits, the same 4 as the committed file (focus-removed, animate-layout, hover-scale x2), already reviewed in earlier visits.
- html-validate clean; seo-check 0 errors.

Ask first
- None.

Not checked
- 768 and 1920 widths, 200% zoom, keyboard tab-through: not run this time (CSS layout only).
- Nemici Miei facts at 412 px: "Open source (GPL-3.0)" breaks after the hyphen; left as is (copy, not layout).
- Fresh-look sub-agent: not run for a two-rule CSS change.

Rewritten
- None.
