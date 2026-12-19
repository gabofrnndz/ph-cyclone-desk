# PH Cyclone Desk
A fictional Philippine tropical cyclone simulator. Not affiliated with PAGASA.

## Run locally
Open `index.html` (internet needed for the map and libraries).

## Publish with GitHub Pages
1. Create a repository and upload these files to its root.
2. Go to Settings > Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

## Notes
Movement, intensity, land effect and signal values are simplified for play.
Data is saved in your browser. Uploaded map images are not saved.

## Added features
Province signals and rainfall levels (estimated from province center points), signal overrides (marked *), 120-hour forecast cones, season archive with track replay, CSV exports and a custom name list.

## Files
- app.js: map, storms, bulletins
- features.js: province warnings, cones, archive
- sim.js: climate, steering, modes, seasons, p5.js structure view

The climate and steering model is a simplified game model, not a forecast.

Update 4: forecast track and cone follow the steering flow; forecast table shows projected winds.

## Warnings (warnings.js)
City and municipal shading for wind signals, rainfall, weather advisory, storm surge, Metro Manila impact-based warnings and general flood advisory, plus river basin levels.
All triggers are simplified game estimates, not PAGASA methods. Boundaries: see data/LICENSE-boundaries.txt.

Update 6: bulletin centre (bulletins.js) with editable preview, warning areas, numbering and past bulletins; warnings recalculate only when something changes.

Update 7: PAGASA local name sets by season year (naming.js), assigned inside PAR at tropical depression strength; optional international name list.

Update 8: department tabs, dashboard, landfall outlook, marine, regional forecast, dams, stations, more bulletin types and reports (center.js).

Update 9: full-screen interface, front page with saves, track dots, cone on click, rewind, season counters and formatted bulletin PDFs (ui.js, ui.css).

Update 10: bundled libraries and offline land map, PAGASA-style bulletin PDF, PNG/PDF warning maps, Excel names import/export, cone click fix.

Update 11: phone layout, auto-hiding messages, full area list in PNG maps, clearer map labels.

Update 12: season setup on the front page, TCWS warning history, copyable season summary, reset view (extra.js).

Update 13: sharper NAMRIA/PSA boundaries (PSGC 3Q 2026) with province borders.

Update 14: automatic season play, smooth motion, spinning icons, track forecast PNG, simulated satellite, indicators, landfalls, year-end name retirement (motion.js).

Update 15: seamless boundaries, climate-based genesis/dissipation, new storm physics and wind field, MJO, environment layers, radar mode, TC threat potential, storm info card, legend icons, coastal-only surge, Montserrat font.

Update 16: fixed blank front page when a saved season had active storms; startup is now error-tolerant with a reset button (boot.js).

Update 17: icon swirl rotates inside the icon (no ring).

Update 18: coastal-only surge towns, past-step analysis, speed and analysis shortcuts, larger plain storm names (analysis.js).

Update 19: wind signal PNG now follows the PAGASA bulletin map format (tcws.js).
