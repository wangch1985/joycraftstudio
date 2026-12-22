# JoyCraft Studio — GitHub Pages version

Static, data-driven site. No Cloudflare, no database server, no build step.

- `index.html` — home page
- `clothes/index.html`, `jewelry/index.html` — shells that render from data
- `data/items.json` — **the catalog (54 clothes + 22 jewelry = 76 items)**.
  This is the only file to edit for price/name/status changes.
- `clothes/img/`, `jewelry/img/`, `img/` — photos
- `assets/app.js` — fetches `../data/items.json` (relative, so it also works
  on a `<user>.github.io/<repo>/` URL before DNS is switched)
- `CNAME` — contains exactly `joycraftstudio-co.com`
- `.nojekyll` — serve files as-is, no Jekyll processing

## Updating items later (the point of this design)

Edit `data/items.json` (+ drop new photos in `clothes/img/` or
`jewelry/img/`), commit, push. GitHub Pages redeploys in ~1 minute.
No HTML edit, no zip upload, no dashboard.

## 1. Push to GitHub (one time)

Needs a GitHub account. Repo can be public (free Pages) — note the catalog
JSON and photos become public, which they already are on the live site.
Suggested repo name: `joycraftstudio` (any name works with a custom domain).

```bash
cd ~/workspace/joycraft/site-github-pages
git init -b main
git add -A
git commit -m "JoyCraft Studio site: data-driven GitHub Pages version"
# create the empty repo first at github.com/new (no README), then:
git remote add origin https://github.com/<GITHUB_USERNAME>/joycraftstudio.git
git push -u origin main
```

Then on GitHub: repo **Settings → Pages** →
- Source: **Deploy from a branch**
- Branch: **main**, folder **/ (root)** → Save
- Custom domain: `joycraftstudio-co.com` → Save
  (the committed `CNAME` file already says this; saving confirms it)
- Wait for the DNS check to pass, then tick **Enforce HTTPS**
  (GitHub issues a free Let's Encrypt certificate automatically).

Site is immediately testable at
`https://<GITHUB_USERNAME>.github.io/joycraftstudio/` — check `/clothes/`
shows 54 items and `/jewelry/` shows 22 before touching DNS.

## 2. DNS at GoDaddy (one time)

Domain `joycraftstudio-co.com` was bought at GoDaddy (business Gmail
account). GoDaddy → My Products → `joycraftstudio-co.com` → **DNS**.

**First check Nameservers** on that page. The records below only take
effect if nameservers are GoDaddy's default (`ns*.domaincontrol.com`).
If they point to Cloudflare (`*.ns.cloudflare.com`), either change
nameservers back to GoDaddy default, or the same records must be edited
in Cloudflare instead — editing GoDaddy DNS alone would do nothing.
(Do not change nameservers if email/other records depend on the current
DNS host without copying them first. No MX records are expected for this
domain, but check before switching.)

Delete/replace existing parking/forwarding records for `@` and `www`
(e.g. an A record to a GoDaddy parking IP, `www` CNAME to `@`, or any
Cloudflare-pointing records), then add:

| Type  | Name | Value                     | TTL    |
|-------|------|---------------------------|--------|
| A     | @    | 185.199.108.153           | 1 hour |
| A     | @    | 185.199.109.153           | 1 hour |
| A     | @    | 185.199.110.153           | 1 hour |
| A     | @    | 185.199.111.153           | 1 hour |
| AAAA  | @    | 2606:50c0:8000::153       | 1 hour |
| AAAA  | @    | 2606:50c0:8001::153       | 1 hour |
| AAAA  | @    | 2606:50c0:8002::153       | 1 hour |
| AAAA  | @    | 2606:50c0:8003::153       | 1 hour |
| CNAME | www  | `<GITHUB_USERNAME>.github.io` | 1 hour |

Notes:
- The four A IPs are GitHub Pages' published addresses
  (docs.github.com → "Managing a custom domain for your GitHub Pages site").
  AAAA records are optional but recommended; skip them if GoDaddy's UI
  makes them awkward — A + www CNAME is enough.
- `www` CNAME points to `<GITHUB_USERNAME>.github.io` **without** the
  repo name. GitHub then redirects www ↔ apex to the `CNAME`-file domain.
- Do not use a wildcard (`*`) record.
- Add the custom domain in GitHub Settings (step 1) **before** changing
  DNS, per GitHub's guidance.

## 3. Verify

DNS can take minutes to 24 hours (usually under an hour at 1-hour TTL).

```bash
dig joycraftstudio-co.com +short        # the four 185.199.10x.153 IPs
dig www.joycraftstudio-co.com +short    # <GITHUB_USERNAME>.github.io ...
curl -I https://joycraftstudio-co.com/clothes/
curl -s https://joycraftstudio-co.com/data/items.json | head -c 300
```

Then open https://joycraftstudio-co.com/ , `/clothes/` (54 items),
`/jewelry/` (22 sets), and confirm Enforce HTTPS is on.

Until DNS switches, the old Cloudflare site keeps serving the domain —
nothing goes down during the move; the switch is just the DNS change.

## Known limits vs the Cloudflare D1 plan

- No live database/API: "database" = `data/items.json` in git. Updates are
  a commit+push (~1 min to live), which Muse can do; no dashboard login.
- Repo is ~31 MB of photos. Fine for GitHub Pages (1 GB site limit,
  100 MB/file limit). Keep future photos compressed to stay small.
