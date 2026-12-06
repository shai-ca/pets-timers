// @calm
// @window 1280,900
// @phone false
// Owner 06.12: per-dog latest cropped photo (camera/obs_<dog>_latest_v2, cam-obs-latest/2), SYNTHETIC images. Body: dogCropSuite in tests/lib.js.
(async function(){ try { await dogCropSuite(); done(); } catch(e){ crashed(e); } })();
