# The Herd Co

Sites, apps, and AI agents for small teams stretched thin. Static site served by GitHub Pages from `main`.

- `index.html` — the whole public site
- `portfolio.html` — portfolio (linked in the top menu)
- `admin/` — password-locked operations dashboard (pipeline, contracts, site architecture). No data lives in this repo.
- `apps-script/ops/` — the private Google Sheet backend for `admin/` + setup steps
- `cocodonatrainingrun/` — course marking app for Aravaipa's Cocodona Training Run (volunteers) and `cocodonatrainingrun/admin/` (Steve). New race: copy the folder, edit `event.js`, swap colors in `theme.css`
- `apps-script/coursemarking/` — shared Google Sheet backend for the course marking apps + setup steps
- `stamps/` — Stamp finder for Levi's mom (unlisted, passcode). `apps-script/stamps/` is its Google Sheet backend, which holds the Claude API key + setup steps
- `assets/ops-config.js` — the ops backend URL (used by `admin/` and the consult form)
- `assets/` — logo set from the Herd Co logo kit (SVG + PNG): `logo-compact` (bison + name, nav), `logo-horizontal`, `logo-full`, `logo-white`, `bison-white`, `icon`, favicons. Headlines use Barlow Condensed Black; the tagline style is Barlow SemiBold, all caps, wide tracking, no period.
