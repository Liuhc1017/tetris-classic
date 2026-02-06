Original prompt: Make tetris. Just make it classic with no additional features

## 2026-02-06
- Created standalone project at `/home/liuhc/tetris-classic` with `index.html` and `game.js`.
- Implemented classic 10x20 Tetris core loop: spawn, move, rotate, soft/hard drop, lock, line clear, score/level progression, game over, and restart.
- Added required web-game hooks:
  - `window.render_game_to_text`
  - `window.advanceTime(ms)`
- Added fullscreen toggle on `f` and responsive canvas sizing.
- Installed Playwright and browser runtime requirements in this environment:
  - `npm install playwright` in project and skill script directory.
  - `npx playwright install chromium`.
  - Local shared-library workaround extracted under `/home/liuhc/tetris-classic/.syslibs/root/usr/lib/x86_64-linux-gnu` and used via `LD_LIBRARY_PATH` for Playwright runs.
- Test runs performed with `web_game_playwright_client.js` and visual inspection:
  - `output/web-game/run-1`: gameplay controls (start, move, rotate, soft drop, hard drop), no console errors.
  - `output/web-game/run-2-start`: start menu visible and correct `mode=start`.
  - `output/web-game/run-3-boundary`: movement near left/right boundaries and drops, no console errors.
  - `output/web-game/run-4-stress`: repeated hard drops reaching `mode=gameover`, game-over overlay visible.
  - `output/web-game/run-5-restart`: `Enter` restart after game over verified (`score=0`, new active piece).
- No functional regressions observed in implemented classic flow.

## TODO / Handoff
- Optional: replace local runtime-library workaround by installing system Playwright deps globally (`npx playwright install-deps chromium`) if sudo becomes available.
- Optional: add a tiny README with run/test commands.

## 2026-02-06 (docs update)
- Added `README.md` with launch instructions (`python3 -m http.server 4173 --directory .`, open `http://127.0.0.1:4173`) and control mapping.
