# Testing policy (owner-approved)

All existing coverage is kept: no assertion was removed or weakened. Only repeated work is skipped.

## Tiers
- `tests/run.sh --smoke` — 18 core cases (list in `tests/areas.json`), both designs, 12:00 clock only. Quick first check.
- `tests/run.sh --area NAME` — one area (camera, play, layout, sleep, potty, planning, sync, summary, kochik, night), both clocks, both designs. Areas are case-name globs in `tests/areas.json`; every case must be in at least one (the runner and `test_prun_reuse.py` fail otherwise — add new cases there).
- `tests/run.sh` — the full regression. Only a full run writes the PASS marker.

## Rules
1. A full regression is mandatory before a PRODUCTION deploy, unless the identical release candidate (same source hash) and its dependencies already passed (`tests/run.sh --check`). `deploy.sh` and `preview.sh` keep requiring that.
2. A localized change may go to the read-only preview after smoke plus the area(s) its dependencies touch.
3. Risk is judged by dependencies and functionality, not by line count. A change that crosses areas runs every area it touches, or the full suite.
4. Smoke alone is not enough: historically it caught 11 of 24 failing runs, smoke plus the right area 22 of 24.

## What the runner does not repeat
- Identical built pages (e.g. a `@calm` case's two designs, a test with its own `@clock`) run once; the others are recorded "same as X".
- `// @dayonly` marks a case that skips itself at 02:00 (verified against every saved run); its 02:00 pages are recorded as skipped without a browser. `NO_DAYONLY=1` runs them anyway.
- A page that passed on its first try is stored under a fingerprint (page bytes = app + lib.js + case + clock, window, phone flag, how it is opened, Chrome version, timing constants, today's date in Asia/Jerusalem) and is `reused` on later runs the same day. Failures, infra errors and pages that passed only on retry are never stored. `NO_REUSE=1` forces a complete rerun.
- A full pass = every page passed, was skipped, or is an identical copy of / reused from one that passed.
