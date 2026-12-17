#!/usr/bin/env node
// Controlli SEO statici per vincenzoallocca.dev — nessuna dipendenza, Node >= 20.
//
//   node scripts/seo-check.mjs                  controlla tutto (exit 1 se ci sono errori)
//   node scripts/seo-check.mjs --write-sitemap  rigenera sitemap.xml e poi controlla
//
// Errori = bloccanti in CI. Avvisi = da valutare, non bloccano.
// Il sito è HTML scritto a mano e controllato da noi: un parsing a espressioni regolari
// è sufficiente e mantiene lo script senza dipendenze.

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep, posix } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ORIGIN = 'https://vincenzoallocca.dev';
const SKIP_DIRS = new Set(['.git', '.github', 'node_modules', 'docs', 'scripts']);
// Solo in radice: strumenti privati e report temporanei di Lighthouse CI, non pubblicati (vedi pages.yml)
const SKIP_ROOT_DIRS = new Set(['tools', '.lighthouseci']);
// Immagini da dichiarare nella sitemap (estensione image di Google), per percorso.
const SITEMAP_IMAGES = {
  '/': ['/assets/profilo-460.webp'],
  '/progetti/nemici-miei/': ['/assets/nemici-miei-1200.webp'],
  '/progetti/fridays-for-future/': ['/assets/fridays-for-future.webp'],
  '/explorer/': ['/assets/explorer-1600.webp'],
};
const LIMITS = { titleMax: 60, titleHard: 70, descMin: 70, descMax: 160 };

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ── utilità ─────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name) && !(relative(ROOT, full) === name && SKIP_ROOT_DIRS.has(name))) walk(full, out);
    } else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}
const rel = (f) => relative(ROOT, f).split(sep).join('/');
function urlPathFor(file) {
  const r = rel(file);
  if (r === 'index.html') return '/';
  if (r.endsWith('/index.html')) return '/' + r.slice(0, -'index.html'.length);
  return '/' + r;
}
const decode = (s) => s
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&agrave;/g, 'à').replace(/&egrave;/g, 'è')
  .replace(/&deg;/g, '°').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[2] ?? m[3]) : null;
};
const metaContent = (html, key, val) => {
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    if ((attr(tag, key) || '').toLowerCase() === val) return attr(tag, 'content');
  }
  return null;
};
const linkHref = (html, relVal) => {
  for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
    if ((attr(tag, 'rel') || '').toLowerCase().split(/\s+/).includes(relVal)) return attr(tag, 'href');
  }
  return null;
};
const visibleText = (html) => decode(
  html.replace(/<head[\s\S]*?<\/head>/i, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' '),
).replace(/\s+/g, ' ');

function gitLastModified(file) {
  try {
    const dirty = execFileSync('git', ['status', '--porcelain', '--', rel(file)], { cwd: ROOT, encoding: 'utf8' }).trim();
    if (dirty) return new Date().toISOString().slice(0, 10);
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', rel(file)], { cwd: ROOT, encoding: 'utf8' }).trim();
    return d || new Date().toISOString().slice(0, 10);
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

// ── analisi delle pagine ────────────────────────────────────────────────
const pages = walk(ROOT).map((file) => {
  const html = readFileSync(file, 'utf8');
  const path = urlPathFor(file);
  const robots = (metaContent(html, 'name', 'robots') || '').toLowerCase();
  const ids = new Set([...html.matchAll(/\sid\s*=\s*"([^"]+)"/g)].map((m) => m[1]));
  const jsonld = [];
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*"application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { jsonld.push(JSON.parse(m[1])); } catch (e) { err(rel(file), `JSON-LD non valido: ${e.message}`); }
  }
  return {
    file, path, html, ids, jsonld,
    is404: rel(file) === '404.html',
    noindex: /noindex/.test(robots),
    title: decode((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').trim(),
    description: metaContent(html, 'name', 'description'),
    canonical: linkHref(html, 'canonical'),
    ogUrl: metaContent(html, 'property', 'og:url'),
    lang: attr((html.match(/<html\b[^>]*>/i) || [''])[0], 'lang'),
    h1: (html.match(/<h1\b/gi) || []).length,
    text: visibleText(html),
  };
});
const byPath = new Map(pages.map((p) => [p.path, p]));
const indexable = pages.filter((p) => !p.noindex && !p.is404);

// ── sitemap (opzionale: rigenerazione) ──────────────────────────────────
if (process.argv.includes('--write-sitemap')) {
  const urls = indexable
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((p) => {
      const imgs = (SITEMAP_IMAGES[p.path] || [])
        .map((i) => `\n    <image:image>\n      <image:loc>${ORIGIN}${i}</image:loc>\n    </image:image>`).join('');
      return `  <url>\n    <loc>${ORIGIN}${p.path}</loc>\n    <lastmod>${gitLastModified(p.file)}</lastmod>${imgs}\n  </url>`;
    });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
  writeFileSync(join(ROOT, 'sitemap.xml'), xml);
  console.log(`sitemap.xml rigenerata: ${urls.length} URL`);
}

// ── controlli per pagina ────────────────────────────────────────────────
const graphNodes = [];
for (const p of pages) {
  const where = rel(p.file);
  if (!/^<!DOCTYPE html>/.test(p.html.trimStart())) err(where, 'doctype mancante o non in forma <!DOCTYPE html>');
  if (!p.lang) err(where, 'attributo lang mancante su <html>');
  if (!/<meta\s+charset=/i.test(p.html)) err(where, 'meta charset mancante');
  if (!metaContent(p.html, 'name', 'viewport')) err(where, 'meta viewport mancante');
  if (!p.title) err(where, 'title mancante');
  else if (p.title.length > LIMITS.titleHard) err(where, `title troppo lungo (${p.title.length} > ${LIMITS.titleHard})`);
  else if (p.title.length > LIMITS.titleMax) warn(where, `title lungo (${p.title.length} caratteri): rischio troncamento`);

  for (const tag of p.html.match(/<img\b[^>]*>/gi) || []) {
    if (attr(tag, 'alt') === null) err(where, `immagine senza alt: ${tag.slice(0, 80)}`);
    if (!attr(tag, 'width') || !attr(tag, 'height')) warn(where, `immagine senza width/height (rischio CLS): ${attr(tag, 'src')}`);
    const src = attr(tag, 'src') || '';
    if (/fbcdn\.net|[?&]oe=[0-9a-f]{8}/i.test(src)) err(where, `immagine esterna con URL a scadenza: ${src.slice(0, 80)}`);
  }

  if (p.is404) {
    if (!p.noindex) err(where, 'la pagina 404 deve avere meta robots noindex');
    continue;
  }
  if (!p.description) err(where, 'meta description mancante');
  else if (p.description.length > LIMITS.descMax || p.description.length < LIMITS.descMin) {
    warn(where, `meta description di ${p.description.length} caratteri (consigliati ${LIMITS.descMin}-${LIMITS.descMax})`);
  }
  if (p.h1 === 0) err(where, 'nessun H1');
  if (p.h1 > 1) warn(where, `${p.h1} H1 nella pagina`);

  const expected = ORIGIN + p.path;
  if (!p.canonical) err(where, 'canonical mancante');
  else if (p.canonical !== expected) err(where, `canonical "${p.canonical}" diverso dall'URL atteso "${expected}"`);
  if (!p.noindex) {
    if (!p.ogUrl) warn(where, 'og:url mancante');
    else if (p.ogUrl !== p.canonical) err(where, `og:url "${p.ogUrl}" diverso dal canonical`);
    for (const k of ['og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt']) {
      if (!metaContent(p.html, 'property', k)) warn(where, `${k} mancante`);
    }
    if (!metaContent(p.html, 'name', 'twitter:image:alt')) warn(where, 'twitter:image:alt mancante');
    if (p.jsonld.length === 0) warn(where, 'nessun dato strutturato JSON-LD');
    for (const img of [metaContent(p.html, 'property', 'og:image'), metaContent(p.html, 'name', 'twitter:image')]) {
      if (img && /fbcdn\.net|[?&]oe=[0-9a-f]{8}/i.test(img)) {
        err(where, `immagine social con URL a scadenza: ${img.slice(0, 80)}`);
      }
      if (img && img.startsWith(ORIGIN + '/') && !existsSync(join(ROOT, img.slice(ORIGIN.length + 1)))) {
        err(where, `immagine social inesistente: ${img}`);
      }
    }
  }

  // link interni e ancore
  for (const m of p.html.matchAll(/<a\b[^>]*\shref\s*=\s*"([^"]+)"/gi)) {
    const href = decode(m[1]);
    if (/^(https?:|mailto:|tel:)/i.test(href)) {
      if (href.startsWith('http://')) warn(where, `link non HTTPS: ${href}`);
      if (href.startsWith(ORIGIN)) warn(where, `link interno assoluto, meglio relativo alla root: ${href}`);
      continue;
    }
    const [pathPart, hash] = href.split('#');
    const target = pathPart === '' ? p : byPath.get(posix.normalize(pathPart.startsWith('/') ? pathPart : posix.join(posix.dirname(p.path + 'x'), pathPart)));
    if (!target) {
      // asset statici (non HTML)
      const f = join(ROOT, pathPart.replace(/^\//, ''));
      if (!existsSync(f)) err(where, `link interno rotto: ${href}`);
      continue;
    }
    if (hash && !target.ids.has(hash)) err(where, `ancora inesistente: ${href}`);
  }
  // risorse referenziate (link/script/img)
  for (const m of p.html.matchAll(/<(?:link|script|img)\b[^>]*\s(?:href|src)\s*=\s*"([^"]+)"/gi)) {
    const ref = m[1].split(/[?#]/)[0]; // "file.js?v=123" è il file "file.js"
    if (/^(https?:|data:|mailto:)/.test(m[1]) || m[1].startsWith('#')) continue;
    const f = ref.startsWith('/') ? join(ROOT, ref.slice(1)) : join(p.file, '..', ref);
    if (!existsSync(f)) err(where, `risorsa mancante: ${ref}`);
  }

  // Script inline: un errore di sintassi blocca l'intero <script> senza che html-validate se ne accorga
  for (const m of p.html.matchAll(/<script(?![^>]*\b(?:type\s*=\s*"(?:application\/ld\+json|speculationrules)"|src\s*=))[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { new Function(m[1]); } catch (e) { err(where, `script inline non valido: ${e.message}`); }
  }
  // Regole di navigazione istantanea: devono essere JSON valido, altrimenti il browser le ignora in silenzio
  for (const m of p.html.matchAll(/<script type="speculationrules">([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (e) { err(where, `speculationrules non valido: ${e.message}`); }
  }

  // JSON-LD (nodi di primo livello e annidati)
  const ISO_DATETIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:[+-](\d{2}):(\d{2})|Z)$/;
  const ISO_DATE = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
  const ARTICLE_TYPES = new Set(['Article', 'NewsArticle', 'BlogPosting', 'TechArticle']);
  const PAGE_TYPES = new Set(['WebPage', 'ProfilePage', 'CollectionPage', 'AboutPage', 'ContactPage']);
  const isRealYmd = (y, m, d) => {
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  };
  const isValidTemporal = (v, requireDateTime) => {
    if (typeof v !== 'string') return false;
    const dtm = ISO_DATETIME.exec(v);
    if (dtm) {
      const [, y, m, d, hh, mm, ss = '0', tzh = '0', tzm = '0'] = dtm;
      return isRealYmd(+y, +m, +d) && +hh <= 23 && +mm <= 59 && +ss <= 59 && +tzh <= 23 && +tzm <= 59 && !Number.isNaN(Date.parse(v));
    }
    if (requireDateTime) return false;
    const dm = ISO_DATE.exec(v);
    if (!dm) return false;
    if (dm[3]) return isRealYmd(+dm[1], +dm[2], +dm[3]);
    if (dm[2]) return +dm[2] >= 1 && +dm[2] <= 12;
    return true;
  };
  const walkJsonLd = (v, visit) => {
    if (Array.isArray(v)) { v.forEach((x) => walkJsonLd(x, visit)); return; }
    if (!v || typeof v !== 'object') return;
    const keys = Object.keys(v);
    if (keys.length === 1 && v['@id']) return; // riferimento a @id
    visit(v);
    for (const [k, x] of Object.entries(v)) {
      if (k !== '@context') walkJsonLd(x, visit);
    }
  };

  for (const block of p.jsonld) {
    if (block['@context'] !== 'https://schema.org') err(where, `JSON-LD con @context "${block['@context']}" (atteso https://schema.org)`);
    const nodes = block['@graph'] || [block];
    const pageDefinedIds = new Set(nodes.map((n) => n['@id']).filter(Boolean));
    for (const n of nodes) {
      if (n['@type'] === 'BreadcrumbList') {
        const items = n.itemListElement;
        if (!Array.isArray(items) || items.length === 0) err(where, 'BreadcrumbList senza itemListElement');
        else {
          items.forEach((it, idx) => {
            if (it.position !== idx + 1) err(where, `BreadcrumbList position non sequenziale: atteso ${idx + 1}, trovato ${it.position}`);
            if (!it.name) err(where, `BreadcrumbList ListItem ${idx + 1} senza name`);
            if (!it.item || !/^https:\/\//.test(it.item)) warn(where, `BreadcrumbList ListItem ${idx + 1} senza item assoluto HTTPS`);
          });
        }
      }
      graphNodes.push({ node: n, page: p });
    }
    for (const n of nodes) {
      for (const ref of collectRefs(n, [])) {
        if (ref.startsWith(ORIGIN) && !pageDefinedIds.has(ref)) {
          warn(where, `JSON-LD: @id "${ref}" referenziato ma non definito nel grafo di questa pagina`);
        }
      }
    }
    walkJsonLd(nodes, (obj) => {
      if (!obj['@type']) { err(where, `nodo JSON-LD senza @type (${obj['@id'] || '?'})`); return; }
      const types = Array.isArray(obj['@type']) ? obj['@type'] : [obj['@type']];
      const isExternal = typeof obj.url === 'string' && /^https?:\/\//.test(obj.url) && !obj.url.startsWith(ORIGIN + '/') && obj.url !== ORIGIN;
      if (isExternal && types.some((t) => ARTICLE_TYPES.has(t))) {
        err(where, `JSON-LD: citazione esterna modellata come ${types.join('/')} (${obj.url}); usa WebPage o CreativeWork`);
      }
      if (!isExternal && types.some((t) => ARTICLE_TYPES.has(t)) && obj.headline && !obj.image) {
        warn(where, 'JSON-LD Article senza proprietà image');
      }
      // Google (ProfilePage, WebPage propria, Article) richiede DateTime ISO 8601 con fuso orario;
      // citazioni esterne e credenziali ammettono date ISO 8601 senza orario.
      const requireDateTime = types.some((t) => ARTICLE_TYPES.has(t) || (PAGE_TYPES.has(t) && !isExternal));
      for (const k of ['dateCreated', 'dateModified', 'datePublished']) {
        if (obj[k] !== undefined && !isValidTemporal(obj[k], requireDateTime)) {
          err(where, `JSON-LD ${k} non valido (${requireDateTime ? 'atteso DateTime ISO 8601 con fuso' : 'attesa data ISO 8601'}): ${obj[k]}`);
        }
      }
      for (const k of ['startDate', 'endDate', 'foundingDate']) {
        if (obj[k] !== undefined && !isValidTemporal(obj[k], false)) {
          err(where, `JSON-LD ${k} non è una data ISO 8601 valida: ${obj[k]}`);
        }
      }
      if (obj.dateModified && obj.datePublished && Date.parse(obj.dateModified) < Date.parse(obj.datePublished)) {
        err(where, `JSON-LD dateModified (${obj.dateModified}) precede datePublished (${obj.datePublished})`);
      }
      if (obj.dateModified && obj.dateCreated && Date.parse(obj.dateModified) < Date.parse(obj.dateCreated)) {
        err(where, `JSON-LD dateModified (${obj.dateModified}) precede dateCreated (${obj.dateCreated})`);
      }
    });
  }
}

// ── coerenza JSON-LD tra pagine ─────────────────────────────────────────
const defined = new Map(); // @id → nodi con proprietà oltre a @id
for (const { node, page } of graphNodes) {
  if (!node['@id']) continue;
  if (!/^https:\/\//.test(node['@id'])) err(rel(page.file), `@id non assoluto: ${node['@id']}`);
  if (!defined.has(node['@id'])) defined.set(node['@id'], []);
  defined.get(node['@id']).push({ node, page });
}
function collectRefs(v, out) {
  if (Array.isArray(v)) v.forEach((x) => collectRefs(x, out));
  else if (v && typeof v === 'object') {
    if (v['@id'] && Object.keys(v).length === 1) out.push(v['@id']);
    for (const [k, x] of Object.entries(v)) if (k !== '@id') collectRefs(x, out);
  }
  return out;
}
for (const { node, page } of graphNodes) {
  for (const ref of collectRefs(node, [])) {
    if (ref.startsWith(ORIGIN) && !defined.has(ref)) err(rel(page.file), `JSON-LD: riferimento a @id non definito: ${ref}`);
    if (ref.startsWith(ORIGIN + '/')) {
      const target = ref.split('#')[0].slice(ORIGIN.length);
      const tp = byPath.get(target);
      if (tp && tp.noindex) warn(rel(page.file), `JSON-LD punta a una pagina noindex: ${ref}`);
    }
  }
}
// stessi @id: name e tipo devono coincidere ovunque
for (const [id, list] of defined) {
  const names = new Set(list.map((x) => x.node.name).filter(Boolean));
  const types = new Set(list.map((x) => x.node['@type']).filter(Boolean));
  if (names.size > 1) err('JSON-LD', `@id ${id} ha nomi diversi tra le pagine: ${[...names].join(' / ')}`);
  if (types.size > 1) err('JSON-LD', `@id ${id} ha tipi diversi tra le pagine: ${[...types].join(' / ')}`);
}
// i nomi dichiarati devono comparire nel testo visibile della pagina
for (const { node, page } of graphNodes) {
  if (!['Person', 'Organization', 'WebPage', 'ProfilePage'].includes(node['@type'])) continue;
  const name = node['@type'].endsWith('Page') ? null : node.name;
  if (name && !page.text.includes(name)) warn(rel(page.file), `JSON-LD: "${name}" non compare nel testo visibile`);
}
const persons = graphNodes.filter((x) => x.node['@type'] === 'Person' && x.node.sameAs);
for (const { node, page } of persons) {
  for (const url of node.sameAs) {
    if (!/^https:\/\//.test(url)) err(rel(page.file), `sameAs non HTTPS: ${url}`);
  }
}

// ── duplicati tra pagine indicizzabili ──────────────────────────────────
for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const p of indexable) {
    if (!p[key]) continue;
    if (seen.has(p[key])) err(rel(p.file), `${key} duplicato con ${rel(seen.get(p[key]).file)}`);
    else seen.set(p[key], p);
  }
}

// ── articoli/feed.xml ───────────────────────────────────────────────────
const feedFile = join(ROOT, 'articoli', 'feed.xml');
if (!existsSync(feedFile)) err('articoli/feed.xml', 'file mancante');
else {
  const feed = readFileSync(feedFile, 'utf8');
  if (!feed.includes('<feed xmlns="http://www.w3.org/2005/Atom"')) err('articoli/feed.xml', 'elemento radice Atom mancante');
  for (const p of indexable.filter((x) => x.path.startsWith('/articoli/') && x.path !== '/articoli/')) {
    if (!feed.includes(ORIGIN + p.path)) err('articoli/feed.xml', `articolo mancante nel feed: ${ORIGIN + p.path}`);
  }
}

// ── sitemap.xml ─────────────────────────────────────────────────────────
const sitemapFile = join(ROOT, 'sitemap.xml');
if (!existsSync(sitemapFile)) err('sitemap.xml', 'file mancante');
else {
  const xml = readFileSync(sitemapFile, 'utf8');
  if (!/^<\?xml version="1.0" encoding="UTF-8"\?>/.test(xml)) err('sitemap.xml', 'intestazione XML mancante');
  if (!xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) err('sitemap.xml', 'namespace sitemap mancante');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const pageLocs = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (new Set(pageLocs).size !== pageLocs.length) err('sitemap.xml', 'URL duplicati');
  for (const loc of pageLocs) {
    if (!loc.startsWith(ORIGIN + '/')) { err('sitemap.xml', `URL non assoluto o di altro dominio: ${loc}`); continue; }
    const p = byPath.get(loc.slice(ORIGIN.length));
    if (!p) err('sitemap.xml', `URL senza pagina corrispondente: ${loc}`);
    else if (p.noindex) err('sitemap.xml', `URL noindex in sitemap: ${loc}`);
    else if (p.canonical !== loc) err('sitemap.xml', `URL non canonico: ${loc} (canonical ${p.canonical})`);
  }
  for (const loc of locs.filter((l) => !pageLocs.includes(l))) {
    if (!existsSync(join(ROOT, loc.slice(ORIGIN.length + 1)))) err('sitemap.xml', `immagine inesistente: ${loc}`);
  }
  for (const p of indexable) {
    if (!pageLocs.includes(ORIGIN + p.path)) err('sitemap.xml', `pagina indicizzabile assente: ${ORIGIN + p.path}`);
  }
  for (const m of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    if (!/^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:\d{2}))?$/.test(m[1])) err('sitemap.xml', `lastmod non W3C: ${m[1]}`);
  }
}

// ── robots.txt ──────────────────────────────────────────────────────────
const robotsFile = join(ROOT, 'robots.txt');
if (!existsSync(robotsFile)) err('robots.txt', 'file mancante');
else {
  const lines = readFileSync(robotsFile, 'utf8').split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean);
  const known = /^(user-agent|allow|disallow|sitemap|crawl-delay)\s*:/i;
  lines.forEach((l) => { if (!known.test(l)) err('robots.txt', `direttiva non riconosciuta: ${l}`); });
  if (!lines.some((l) => l.toLowerCase() === `sitemap: ${ORIGIN}/sitemap.xml`.toLowerCase())) err('robots.txt', 'Sitemap assoluta non dichiarata');
  const agents = lines.filter((l) => /^user-agent:/i.test(l)).map((l) => l.split(':')[1].trim());
  if (agents.length > 1) warn('robots.txt', `${agents.length} gruppi User-agent: un bot con gruppo proprio ignora le regole di "*"`);
  const disallow = lines.filter((l) => /^disallow:/i.test(l)).map((l) => l.slice(l.indexOf(':') + 1).trim()).filter(Boolean);
  for (const p of indexable) {
    const hit = disallow.find((d) => p.path.startsWith(d));
    if (hit) err('robots.txt', `pagina indicizzabile bloccata da "Disallow: ${hit}": ${p.path}`);
  }
}

// ── identità e disambiguazione (regressioni del ciclo SEO/GEO 2026-12) ──
// Il sito rappresenta Vincenzo Cristiano Allocca, sviluppatore software. Esiste un omonimo
// (docente di idrogeologia) nella stessa università: l'università non deve essere il tratto
// distintivo principale. Il ruolo "Digital Entrepreneur" è tornato per scelta del proprietario (14/12/2026).
const FULL_NAME = 'Vincenzo Cristiano Allocca';
const SHORT_NAME = 'Vincenzo Allocca';
const PERSON_ID = `${ORIGIN}/#person`;
const BANNED_ROLES = [];

function webpSize(file) {
  // Legge larghezza e altezza da un file WebP (VP8, VP8L, VP8X) senza dipendenze.
  const b = readFileSync(file);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  return null;
}

const home = byPath.get('/');
if (!home) err('index.html', 'home mancante');
else {
  const h1Text = decode((home.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (h1Text !== FULL_NAME && h1Text !== SHORT_NAME) err('index.html', `H1 della home "${h1Text}": atteso "${SHORT_NAME}" o "${FULL_NAME}"`);
  if (!home.title.startsWith(FULL_NAME)) err('index.html', `il title della home deve iniziare con "${FULL_NAME}"`);
  const person = graphNodes.find((x) => x.page === home && x.node['@id'] === PERSON_ID)?.node;
  if (!person) err('index.html', 'nodo Person completo mancante nella home');
  else {
    const alt = [].concat(person.alternateName || []);
    if (!alt.includes(SHORT_NAME)) err('index.html', `Person.alternateName deve includere "${SHORT_NAME}"`);
    const ids = [].concat(person.identifier || []);
    if (!ids.some((i) => i && i.propertyID === 'ORCID' && /^https:\/\/orcid\.org\/\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(i.url || ''))) {
      err('index.html', 'Person.identifier ORCID (PropertyValue con url orcid.org) mancante');
    }
    if (!person.disambiguatingDescription) err('index.html', 'Person.disambiguatingDescription mancante');
    else if (/federico ii/i.test(person.disambiguatingDescription)) {
      err('index.html', 'disambiguatingDescription non deve usare l\'università come tratto distintivo (è condivisa con l\'omonimo)');
    }
    if (!(person.sameAs || []).includes('https://github.com/vincenzoallocca')) err('index.html', 'Person.sameAs deve includere il profilo GitHub');
    const imgRef = person.image && person.image['@id'];
    const imgNode = graphNodes.find((x) => x.page === home && x.node['@id'] === imgRef)?.node;
    const imgUrl = imgNode?.contentUrl || imgNode?.url || (typeof person.image === 'string' ? person.image : null);
    if (!imgUrl || !imgUrl.startsWith(ORIGIN + '/')) err('index.html', 'immagine del Person mancante o esterna');
    else {
      const f = join(ROOT, imgUrl.slice(ORIGIN.length + 1));
      const size = existsSync(f) && f.endsWith('.webp') ? webpSize(f) : null;
      if (!existsSync(f)) err('index.html', `immagine del Person inesistente: ${imgUrl}`);
      else if (size && (size.w < 400 || size.h < 400)) err('index.html', `immagine del Person troppo piccola (${size.w}×${size.h}, minimo 400 px)`);
      else if (size && imgNode && (imgNode.width !== size.w || imgNode.height !== size.h)) {
        err('index.html', `ImageObject dichiara ${imgNode.width}×${imgNode.height} ma il file è ${size.w}×${size.h}`);
      }
    }
  }
}
for (const p of indexable) {
  for (const re of BANNED_ROLES) if (re.test(p.html)) err(rel(p.file), `ruolo non più valido nel sito: ${re}`);
  if (!p.text.includes(FULL_NAME)) err(rel(p.file), `il nome completo "${FULL_NAME}" non compare nel testo visibile`);
}

// ── llms.txt: deve descrivere la stessa identità e coprire tutte le pagine indicizzabili ──
const llmsFile = join(ROOT, 'llms.txt');
if (!existsSync(llmsFile)) err('llms.txt', 'file mancante');
else {
  const llms = readFileSync(llmsFile, 'utf8');
  if (!llms.startsWith(`# ${FULL_NAME}`)) err('llms.txt', `la prima riga deve essere "# ${FULL_NAME}"`);
  for (const re of BANNED_ROLES) if (re.test(llms)) err('llms.txt', `ruolo non più valido: ${re}`);
  for (const p of indexable) {
    if (!llms.includes(`(${ORIGIN}${p.path})`)) err('llms.txt', `pagina indicizzabile non elencata: ${ORIGIN}${p.path}`);
  }
}

// ── pagine orfane: ogni pagina indicizzabile (tranne la home) deve ricevere un link interno ──
const linkedPaths = new Set();
for (const p of pages) {
  for (const m of p.html.matchAll(/<a\b[^>]*\shref\s*=\s*"([^"#]*)(?:#[^"]*)?"/gi)) {
    const href = decode(m[1]);
    if (!href || /^(https?:|mailto:|tel:)/i.test(href)) continue;
    const target = posix.normalize(href.startsWith('/') ? href : posix.join(posix.dirname(p.path + 'x'), href));
    if (target !== p.path) linkedPaths.add(target);
  }
}
for (const p of indexable) {
  if (p.path !== '/' && !linkedPaths.has(p.path)) err(rel(p.file), 'pagina orfana: nessun link interno da altre pagine');
}

// ── IndexNow: chiave servita alla radice e pubblicata dal workflow Pages ──
const indexNowKeys = readdirSync(ROOT).filter((n) => /^[0-9a-f]{32}\.txt$/.test(n));
if (indexNowKeys.length !== 1) err('IndexNow', `attesa una chiave <32 hex>.txt in radice, trovate ${indexNowKeys.length}`);
else {
  const keyFile = indexNowKeys[0];
  if (readFileSync(join(ROOT, keyFile), 'utf8').trim() !== keyFile.slice(0, -4)) err(keyFile, 'il contenuto deve coincidere con il nome del file');
  const pagesYml = join(ROOT, '.github', 'workflows', 'pages.yml');
  if (existsSync(pagesYml) && !readFileSync(pagesYml, 'utf8').includes(keyFile)) err('pages.yml', `chiave IndexNow ${keyFile} non pubblicata`);
}

// ── report ──────────────────────────────────────────────────────────────
console.log(`Pagine analizzate: ${pages.length} (${indexable.length} indicizzabili: ${indexable.map((p) => p.path).join(', ')})`);
for (const w of warnings) console.log(`AVVISO  ${w}`);
for (const e of errors) console.log(`ERRORE  ${e}`);
console.log(`\n${errors.length} errori, ${warnings.length} avvisi`);
process.exit(errors.length ? 1 : 0);
