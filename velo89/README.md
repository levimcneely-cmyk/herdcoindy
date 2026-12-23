# Velo '89

Pro cycling team manager with made-up riders, teams, and races. Static files, no build step. Live at herdcoindy.com/velo89.

- `data.js`: riders, teams, races, stages. `engine.js`: race simulation and seasons. `ui.js`: screens.
- Each release: raise `?v=` in `index.html` and the cache name in `sw.js`.
- Careers save in the player's browser, with backup files from Settings.
- Sponsor spots: names, colors, links, and codes are in `SPONSORS` in `data.js`, and store items are in `ITEMS`. Ride boosts are in `RIDE` in `engine.js`.
