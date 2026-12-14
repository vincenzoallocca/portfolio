#!/usr/bin/env node
// Aggiunge (o aggiorna) l'indice "In questo articolo" in ogni articolo di /articoli/:
// dà un id a ogni <h2> che non ce l'ha e inserisce, subito dopo la sezione "In breve" (o, se manca,
// dopo l'intestazione),
// un <nav class="card indice"> con i link alle sezioni. Idempotente: rilancialo dopo
// aver scritto o modificato un articolo.
//
//   node scripts/articoli-indice.mjs

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'articoli';
const SKIP = new Set(['in-breve', 'continua', 'indice-titolo']);

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ');
const encode = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) =>
  decode(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

let changed = 0;
for (const name of readdirSync(DIR)) {
  const file = join(DIR, name, 'index.html');
  if (!existsSync(file)) continue;
  let html = readFileSync(file, 'utf8');
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const before = html;

  // togli un indice già presente, lo ricostruiamo
  html = html.replace(/[ \t]*<nav class="card indice"[\s\S]*?<\/nav>\r?\n/, '');

  const used = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const items = [];
  html = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (all, attrs = '', inner) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    let id = (attrs.match(/\sid="([^"]+)"/) || [])[1];
    if (!id) {
      const base = slug(text) || 'sezione';
      id = base;
      for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
      used.add(id);
      attrs = `${attrs} id="${id}"`;
    }
    if (!SKIP.has(id)) items.push({ id, text: decode(text) });
    return `<h2${attrs}>${inner}</h2>`;
  });

  const anchor = html.match(/<section[^>]*aria-labelledby="in-breve"[\s\S]*?<\/section>\r?\n/)
    || html.match(/<section class="card hero"[\s\S]*?<\/section>\r?\n/);
  if (!anchor || items.length < 3) {
    console.log(`${file}: nessun indice (punto di inserimento assente o meno di 3 sezioni)`);
    if (html !== before) { writeFileSync(file, html); changed++; }
    continue;
  }
  const nav = [
    '      <nav class="card indice" aria-labelledby="indice-titolo">',
    '        <h2 id="indice-titolo">In questo articolo</h2>',
    '        <ol>',
    ...items.map((it) => `          <li><a href="#${it.id}">${encode(it.text)}</a></li>`),
    '        </ol>',
    '      </nav>',
    '',
  ].join(eol);
  const at = anchor.index + anchor[0].length;
  html = html.slice(0, at) + nav + html.slice(at);

  if (html !== before) { writeFileSync(file, html); changed++; console.log(`${file}: indice con ${items.length} sezioni`); }
}
console.log(`${changed} file aggiornati`);
