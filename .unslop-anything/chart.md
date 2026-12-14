# Chart

Stack: hand-written static HTML, CSS and JS, no framework or build step (inline CSS/JS in index.html, assets/css/pagina.css for inner pages); GitHub Pages from main; BUMP! counter on a separate Cloudflare Worker (bump/)
Platforms: web (phone and desktop equally; many visitors arrive from Instagram and WhatsApp on a phone). Dark only.
Visits: on

## Top tasks
1. Get in touch for an internship, job or collaboration: Contatti tab (index.html#contatti), plus the "Scrivimi" card at the end of Home.
2. Understand HASTE and how it is built: HASTE card on Home -> /progetti/haste/.
3. Recognize Vincenzo and tell him apart from the namesake professor: Home intro and the name note in Chi sono.

## Users and context
Recruiters and companies, collaborators and clients, the HASTE community, and people searching his name (see PRODUCT.md, confirmed by the owner 23/11/2026). Italian copy; quick visits, often one-handed on a phone from a link in a story.

## Brand
- Color: --bg #050816, --accent #8cc2ff, --accent-hi #bfe0ff, --accent2 #a99bff, --cyan #67e8f9 (index.html:208-215); violet/cyan palette.
- Type: Mona Sans (assets/fonts/mona-sans.woff2), the only face, for display and body.
- Keep: violet/cyan palette, glass surfaces, glows, decorative 3D spheres and orbs, Mona Sans; 🚀 and ❤️ on the BUMP! button. Owner-confirmed in PRODUCT.md (Brand Commitments) and on 2026-12-02.
- Style: none

## Accepted
- slop-gradient, glow-shadow, glass-everywhere: they are the brand (PRODUCT.md, owner, 23/11/2026); in config.json ignoreRules.
- emoji-icon on BUMP!: explicit owner choice (PRODUCT.md).
- Single h1 (the full name) only in the Home tab; the other tabs use h2.panel-h1: scripts/seo-check.mjs requires exactly one h1 equal to the full name (visit 2026-12-14).
- focus-removed on main#contenuto and .panel (index.html, outline:none) and pagina.css:90: tabindex="-1" targets focused only by script; links and buttons have :focus-visible (index.html:248). False positive, visit 2026-12-14.

## Off limits
- BUMP! logic and the Worker in bump/ (cookies, tokens, limits): do not touch the business logic; copy and label only with the owner's OK.
- Only true, verifiable facts: no metrics, clients, testimonials or collaborations that are not documented (PRODUCT.md).
- Static site on GitHub Pages: no frameworks or build steps.

## Open with the owner (2026-12-14)
- BUMP! starts sharing on every tap and, without navigator.share, overwrites the clipboard (index.html:1249, 1313).
- Source for "circa 10.000 firme" (EcoGreen, index.html:996).
- Desktop inner-scroll card with "Continua" (index.html:825).
- status.haste.it does not resolve (DNS, 2026-12-14): links removed from progetti/haste, innovazione-digitale and llms.txt, repository link kept. If the status page comes back, restore the links.

## Performance
- Reference: the project Lighthouse CI on Ubuntu (3 mobile runs). Local Windows headless numbers are not reliable for this site.
- 3D scene: skipped when the browser would render WebGL in software (failIfMajorPerformanceCaveat + renderer name) and stopped if it stays under ~22 fps in lite mode; fallback html.lowfx = static CSS orbs, no live blur (2026-12-14).
