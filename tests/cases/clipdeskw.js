// @calm
// @window 1280,900
// @phone false
// Desktop video player (owner 09.12: "about half the video area is black, the layout looks disorganized" — desktop only).
// A 16:9 clip (CAM2 C701 3840×2160 and CAM3 2880×1620 are both 16:9; synthetic 64×36 here) played from the shared question card
// on the two-dog dashboard and from the camera review sheet: the video fills its slot (no letterbox beyond rounding), the slot
// keeps 16:9, its links (שוב / מסך מלא / סגירה) sit right under it inside the window, the boards keep their widths, and
// fullscreen / replay / close / switching clips work. ?shot=1 stops while the first clip plays (for screenshots). Synthetic only.
(async function(){
  const SHOT = /shot=1/.test(location.search);
  try { await clipDeskSuite(innerWidth + '', SHOT); if(!SHOT) done(); } catch(e){ crashed(e); }
})();
