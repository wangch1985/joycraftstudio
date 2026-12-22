// GitHub Pages data-driven shell: no API/database server.
// Pages render from data/items.json. To update the catalog, edit/commit
// data/items.json (and add photos under clothes/img/ or jewelry/img/);
// GitHub Pages redeploys automatically on push. No HTML edit needed.
// Relative paths so it works on joycraftstudio-co.com AND on a
// <user>.github.io/<repo>/ project URL before DNS is switched.
async function loadItems(kind) {
  for (const url of ['../data/items.json', 'data/items.json', '/data/items.json']) {
    try {
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok) continue;
      const d = await r.json();
      const items = (d.items || d).filter(i => i.kind === kind);
      if (!items.length) continue;
      // items.json photo urls are root-absolute (/clothes/img/...);
      // make them relative to this subpage (clothes/ or jewelry/).
      for (const i of items) {
        for (const p of i.photos || []) {
          if (p.url && p.url.startsWith('/')) p.url = '..' + p.url;
        }
      }
      return items;
    } catch (e) { /* try next candidate */ }
  }
  return [];
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
window.Joycraft = { loadItems, esc };
