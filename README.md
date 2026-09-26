# leetreels

Instagram-reels-style vertical scroller for LeetCode questions. Each question is a swipeable card deck (Question / Solution) with SVG dry-run animations of the approach. Live at https://leetreels.mystic77.xyz

## Stack

- **Server**: Node/Express (`server.js`), listens on `localhost:4477`
- **Storage**: SQLite via the built-in `node:sqlite` module (`db.js`, `data/leetreels.db`) — no native deps to build on the Pi
- **Data model**: a `questions` table (title/difficulty/topics) plus a generic `cards` table (`kind` + ordered `position` + a JSON `data` blob). The frontend dispatches rendering purely by `card.kind`, so adding questions or extra solution cards never requires a frontend change — only a new `kind` renderer would.
- **Frontend**: plain HTML/CSS/JS, no build step. Outer feed scroll-snaps vertically between questions; each question is a horizontally scroll-snapping card row (Question card, one or more Solution cards) with a tab bar on top that stays in sync via `IntersectionObserver`. Solution cards' SVGs use `data-scene="N"` groups stepped by JS (play/pause + prev/next), not looping SMIL.
- **Public exposure**: Cloudflare Tunnel (`cloudflared`), routed directly to `localhost:4477` (no Caddy hop — same pattern as `townsquare-ws`)
- **Process management**: systemd (`leetreels.service`)

## Data model

```
questions(id, title, difficulty, topics_json, created_at)
cards(id, question_id, kind, position, data_json)
```

`kind: "question"` data: `{ description, examples: [{input,output,explanation}], constraints: [...], quickApproach }`
`kind: "solution"` data: `{ title, explanation, pseudocode, svg }`

Seed content lives in `seed.js` (source of truth); `data/leetreels.db` is a generated artifact and isn't checked in.

## Deploy (RPi5)

```bash
sudo mkdir -p /srv/leetreels/data
sudo cp -r server.js db.js seed.js package.json public /srv/leetreels/
sudo chown -R mystic:mystic /srv/leetreels
cd /srv/leetreels && npm install --omit=dev
node seed.js   # first time only, populates data/leetreels.db

sudo cp leetreels.service /etc/systemd/system/leetreels.service
sudo systemctl daemon-reload
sudo systemctl enable --now leetreels
```

Tunnel: add to `~/.cloudflared/config.yml` (and mirrored `/etc/cloudflared/config.yml`) ingress list:

```yaml
- hostname: leetreels.mystic77.xyz
  service: http://localhost:4477
```

Then:

```bash
cloudflared tunnel route dns d18f960e-6188-44e2-abc9-6efd05b8c5bf leetreels.mystic77.xyz
sudo systemctl restart cloudflared
```

## Update after a code change

```bash
sudo cp -r server.js db.js public /srv/leetreels/
sudo systemctl restart leetreels
```

Bump the `?v=N` query on `style.css`/`app.js`/`admin.js` in the HTML files whenever they change — Cloudflare caches those extensions for 4h by default, so a stale query string means visitors won't see the update for a while.

`data/leetreels.db` lives only in `/srv/leetreels/data` — it's not overwritten by redeploys since it isn't part of the copied source list.
