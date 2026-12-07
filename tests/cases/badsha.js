// @window 390,844
// Photos CAMERA withdrew (07.12 20:03 / 20:10, a person named Kishmish): never shown, by image hash — also a copy already in memory.
(async function(){
  try {
    reset('shai', 'kishmish');
    ok('the two hashes listed', CAM_BAD_SHA.has('e04213f9b715250b') && CAM_BAD_SHA.has('6cf7f71ed0ccd820'));
    ok('dog crop doc with a withdrawn hash: rejected', dcValid({ sha256_16: 'e04213f9b715250b' }, 'kishmish') === null);
    ok('v1 photo doc with a withdrawn hash: rejected', obskValid({ sha256_16: '6cf7f71ed0ccd820' }) === null);
    ok('a crop already on this phone: not showable', dcShowable({ sha: 'e04213f9b715250b', bbox: [0, 0, 1, 1], shot: Date.now() - 60000, seen: Date.now() - 60000, dog: 'kishmish' }) === false);
    const o0 = OBSK.doc; OBSK.doc = { dog: OBSK_P, sha: '6cf7f71ed0ccd820', url: 'data:image/jpeg;base64,', capture_ts: Date.now() - 60000, cam: 'cam2', loc: 'crate', ir: false, basis: 'id_model_crop', w: 10, h: 10 };
    ok('a v1 photo already on this phone: not her picture', obskPic() === null); OBSK.doc = o0;
    done();
  } catch(e){ crashed(e); }
})();
