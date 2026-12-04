# tests/e2e - two phones, one backend

Real multi-page runs of the app (not the single-page `tests/cases`): two Chrome profiles ("phone A", "phone B" = separate
localStorage) talk to ONE fake backend, and a page can be reloaded mid-scenario with its profile kept. Python stdlib only.

Files
- `server.py`  local HTTP server: serves the built page (`/app`), holds documents with a version counter (`state/main`, `camera/*`),
  `POST /tx` (optimistic transaction, 409 on a stale version), `POST /set` (merge for the driver / `camera/feedback`), one long-poll `/watchm`.
- `e2e-sdk.js` fake Firebase SDK (like `tests/fake-sdk.js`) whose reads, `onSnapshot` (all listeners share one long-poll; includeMetadataChanges
  sends a fromCache snapshot from a per-profile cache first) and `runTransaction` (retries on conflict) go to the server. Signed in as a fixed user.
  `window.__e2e.offline = true` (and localStorage `__e2e_offline=1` to survive a reload) cuts a phone off; `delayTx` slows transactions to force races.
- `build_e2e.py` builds `out/app.html` from `../../index.html` (SDK swapped in, MODE live, `CAMJ_TEST_OK = true`).
- `cdp.py` minimal DevTools-protocol client (own Chrome per phone, own profile dir, killed by its own process group). `CHROME` env picks the binary.
- `run_e2e.py` the scenarios; prints PASS/FAIL per check and `E2E ALL PASS n` or `E2E FAIL ...`; exit 0 / 1.

Run (low priority, under the resource guard; wait if it says REFUSE):
`~/pets-camera/.venv/bin/python -I ~/pets-camera/tools/resource_guard.py run --job app-e2e --priority low --res cpu --wait 600 -- python3 tests/e2e/run_e2e.py [S1 S2 S3a S3b S3c S4]`

Scenarios (synthetic data only; the pages share a movable clock, `window.__off`)
- S1 sync: A's pee reaches B; both offline, A edits a running crate's start while B ends it, reconnect -> one entry with both changes;
  then slow concurrent transactions (a real server conflict + retry); lists equal everywhere, ids unique.
- S2 reload: B offline across a reload with an unsent poop -> kept, sent once after reconnect, nothing doubled; an answered camera
  question (camera/feedback) is never taken in as unanswered during a fresh reload of either phone (probe samples every 5 ms).
- S3a CAM3 presence, identity unknown: both phones show the camera clock, nothing written; A's pee -> exactly one outing `gp:<event_id>`;
  the visit closes ('departed', published >= 5 min later) -> one end, written once, equal everywhere.
- S3b reliably identified Kishmish -> one outing at once from two phones. S3c reliably identified Kochik -> nothing, no clock.
- S4 closed outing, the same visit grows (hi later) -> reopened once, closed again at the new end; both phones agree.
Known failing check (real app bug, see report): `render()` throws `HOUR is not defined` after the camera closes an outing.
