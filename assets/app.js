// GitHub Pages data-driven shell: no API/database server.
// Pages render from data/items.json. To update the catalog, edit/commit
// data/items.json (and add photos under clothes/img/ or jewelry/img/);
// GitHub Pages redeploys automatically on push. No HTML edit needed.
// Relative paths so it works on joycraftstudio-co.com AND on a
// <user>.github.io/<repo>/ project URL before DNS is switched.
/* ---------- catalog loading ---------- */
async function loadItems(kind) {
  for (const url of ['../data/items.json', 'data/items.json', '/data/items.json']) {
    try {
      const r = await fetch(url, {
        cache: 'no-cache'
      });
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
    } catch (e) {
      /* try next candidate */ }
  }
  return [];
}
/* ---------- helpers ---------- */
// NOTE: esc must NOT be a top-level const/let in this file. Classic scripts
// share one global lexical scope, and the catalog pages declare their own
// `const { esc } = Joycraft` — a top-level `const esc` here makes every
// page script die at parse time ("Identifier 'esc' has already been
// declared") before anything renders. It lives on the Joycraft object only.
const escFn = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
} [c]));
/* ---------- safe storage ---------- */
// localStorage access can THROW in blocked-storage / privacy contexts
// (Safari private mode, disabled cookies, some in-app browsers). A raw
// localStorage.getItem at the top of a page script kills the whole script
// before anything renders — the catalog pages once sat on "Loading…"
// forever for exactly this reason. Every storage read/write on this site
// goes through store.get / store.set, which never throw: on failure they
// fall back to an in-memory variable (language choice then lasts for the
// session only, but the page always works).
const store = (() => {
  let mem = {};
  return {
    get(key) {
      try {
        const v = window.localStorage.getItem(key);
        return v != null ? v : (key in mem ? mem[key] : null);
      } catch (e) {
        return key in mem ? mem[key] : null;
      }
    },
    set(key, value) {
      mem[key] = String(value);
      try {
        window.localStorage.setItem(key, String(value));
      } catch (e) {
        /* storage blocked: in-memory copy above keeps the session working */ }
    }
  };
})();
/* ---------- language preference (shared across all three pages) ---------- */
function getLang() {
  return store.get('joycraft-lang') === 'zh';
}

function setLang(zh) {
  store.set('joycraft-lang', zh ? 'zh' : 'en');
}
/* ---------- card photo cycling ---------- */
// Click-to-cycle through ALL of a card's photos (front/back/detail/tag).
// The old per-page inline toggle keyed on the word "front"/"combo" in the
// filename, which silently never swapped for model-first items and could
// never reach photos 3+. The photo list travels in data-photos instead.
function cycle(el) {
  try {
    const urls = JSON.parse(el.dataset.photos || '[]');
    if (!urls || urls.length < 2) return;
    const cur = el.getAttribute('src');
    const n = urls.indexOf(cur);
    el.src = urls[(n + 1) % urls.length];
  } catch (e) {
    /* malformed data-photos: leave image as-is */ }
}
/* ---------- AI model photos: classification + display rule ---------- */
// Trust rule (user, 2026-12-23): buyers trust real photos, not AI images.
// Display rule on every catalog page: an item's AI model photo may appear
// FIRST (as the styling hero), but ALL of its real photos (front / back /
// detail / tag, incl. white-bg cutouts) must be right there in the same
// card / detail gallery, and the AI image itself is always labeled
// ("AI styling photo" badge + a detail-view note pointing at the real
// photos and measurements). Real photos carry no label.
// Classification uses the explicit `role` in data/items.json ("model");
// the filename ("..._model...") is only a fallback for photos without one.
function isAiPhoto(p) {
  if (!p) return false;
  const role = (p.role || '').toLowerCase();
  if (role) return role.includes('model');
  return (p.url || '').toLowerCase().includes('model');
}
window.Joycraft = {
  loadItems,
  esc: escFn,
  cycle,
  store,
  getLang,
  setLang,
  isAiPhoto
};