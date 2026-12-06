// @window 390,844
// Owner 06.12: the camera id is provenance; which place a camera watches is a configurable ROLE by time (CAM_ROLES / camRole).
// The puppy pen was removed (PEN_RETIRED, CAMERA's boundary 13:30): no live pen evidence after it — pen stays are cut there, a
// CAM2 frame no longer means "in the pen", a CAM1 record no longer means "in the crate"; older records keep their meaning.
(async function(){
  try {
    const now = Date.now(); reset();
    PEN_RETIRED = now - 60*MIN;
    CAM_ROLES = [ { cam:'cam1', place:'crate', to: PEN_RETIRED }, { cam:'cam2', place:'puppy_pen', to: PEN_RETIRED }, { cam:'cam3', place:'gravel' } ];
    ok('roles: CAM2 was the pen before the boundary', camRole('cam2', now - 2*HOUR) === 'puppy_pen');
    ok('roles: CAM2 has no pen role after it', camRole('cam2', now - 5*MIN) === null);
    ok('roles: CAM1 has no crate role after it', camRole('cam1', now - 5*MIN) === null && camRole('cam1', now - 3*HOUR) === 'crate');
    ok('roles: CAM3 still watches the gravel', camRole('cam3', now) === 'gravel');
    const meta = (t, n) => camsMeta({ note: n, capture_ts: t });
    ok('a CAM2 pen frame after the boundary names no place', meta(now - 5*MIN, 'cam=cam2|loc=puppy_pen|dog=kishmish|src=cam2_presence').loc === null);
    ok('the same frame before it keeps its pen meaning (history)', meta(now - 2*HOUR, 'cam=cam2|loc=puppy_pen|dog=kishmish|src=cam2_presence').loc === 'puppy_pen');
    ok('a CAM3 gravel frame now is still the gravel', meta(now - 5*MIN, 'cam=cam3|loc=gravel|dog=kishmish|src=cam3_model').loc === 'gravel');
    const PEN = (id, lo, hi, open) => ({ event_id: id, kind: 'pen_presence', status: 'active', dog: 'kishmish', basis: 'camera_access', lo, hi, open, conf: 0.95 });
    const v = camjValid({ schema: 'cam-events/1', published_at: now - 30000, events: [ PEN('p1', now - 3*HOUR, now - 2.5*HOUR, false), PEN('p2', now - 80*MIN, now - MIN, true), PEN('p3', now - 20*MIN, now - MIN, true) ] });
    const pen = v.pen || [];
    ok('an older pen stay is kept as it was (' + pen.length + ')', pen.some(x => x.id === 'p1' && x.to === now - 2.5*HOUR));
    ok('a stay running across the boundary ends there and is not open', pen.some(x => x.id === 'p2' && x.to === PEN_RETIRED && !x.open));
    ok('no pen stay begins after the boundary', !pen.some(x => x.id === 'p3'));
    CAM_PEN = pen; ok('"in the pen now" is never read after the boundary', !penSeen(now));
    // the pre-migration table (tests' reset) keeps every older case unchanged
    reset(); ok('reset restores the old roles', camRole('cam1', now) === 'crate' && camRole('cam2', now) === 'puppy_pen' && PEN_RETIRED === Infinity);
    done();
  } catch(e){ crashed(e); }
})();
