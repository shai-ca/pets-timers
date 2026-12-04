#!/usr/bin/env python3
"""Builds out/app.html: the real app (../../index.html) with the e2e SDK, MODE live, CAMJ_TEST_OK true."""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, '..', '..', 'index.html'), encoding='utf-8').read()
sdk = open(os.path.join(here, 'e2e-sdk.js'), encoding='utf-8').read()
IMPORT = "const mods = await Promise.all(['app','auth','firestore'].map(m => import(`${FB_CDN}firebase-${m}.js`)));"
for needle in (IMPORT, 'let CAMJ_TEST_OK = false;', '<script>\n// ---------- icons', 'const FIREBASE_CONFIG = {'):
    assert needle in src, 'index.html changed, update build_e2e.py: ' + needle[:40]
page = src.replace(IMPORT, "const mods = ['app','auth','firestore'].map(m => FAKE[m]);")
page = page.replace('let CAMJ_TEST_OK = false;', 'let CAMJ_TEST_OK = true;')
page = page.replace('<script>\n// ---------- icons', '<script>\n' + sdk + '\n// ---------- icons', 1)
os.makedirs(os.path.join(here, 'out'), exist_ok=True)
open(os.path.join(here, 'out', 'app.html'), 'w', encoding='utf-8').write(page)
print('built', os.path.join(here, 'out', 'app.html'))
