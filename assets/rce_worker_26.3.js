try{var __labG=(typeof globalThis!=="undefined"?globalThis:null);if(__labG)__labG.__LAB_EXFIL_DOMAIN__="gofun.club";}catch(e){}
/**
 * GhostWave iOS 26.3 research harness (NOT a weaponized RCE worker).
 *
 * GTIG (Mar 2026): iOS 26.3 patches the last DarkSword CVE (CVE-2026-20700 dyld PAC).
 * Earlier stages were already closed at 18.7.2/18.7.3 / 26.1/26.2.
 *
 * This worker:
 *  - Fingerprints UA / reported iOS
 *  - Beacons honest DEAD / fully_patched stages to the loader
 *  - Exposes a calibrate hook message for future offset work
 *  - Does NOT attempt DFG GC / PAC / ANGLE exploit loops
 *
 * Calibrate later: python3 lab/calibrate-offsets.py --apply --worker 26.3 --build <BUILD>
 */
/* eslint-disable no-restricted-globals */
(function () {
  'use strict';

  var TAG = 'GW26.3';
  var started = Date.now();

  function post(obj) {
    try {
      self.postMessage(Object.assign({ t: Date.now() - started, tag: TAG }, obj));
    } catch (e) {}
  }

  function print(msg, isErr) {
    post({ type: 'log', text: '[' + TAG + '] ' + msg, error: !!isErr });
  }

  self.onmessage = function (ev) {
    var d = ev.data || {};
    var name = d.name || d.type || '';
    if (name === 'begin' || name === 'start' || name === 'exploit') {
      runHarness(d);
      return;
    }
    if (name === 'calibrate' || name === 'probe_offsets') {
      post({
        type: 'stage',
        stage: 'S_calibrate_hook',
        status: 'ready',
        message: 'awaiting dyld shared cache symbols — no auto-weaponize',
        required_symbols: [
          'JavaScriptCore__jitAllowList',
          'libdyld__dlopen',
          'WebProcess_singleton',
          'gadget_control_1',
          'libsystem_pthread_linkedit'
        ]
      });
      return;
    }
    print('ignored message: ' + name);
  };

  function runHarness(d) {
    var ios = d.ios || d.version || d.ios_version || '26.3';
    var model = d.model || d.device_model || '';
    var build = d.build || d.buildVersion || '';
    var uuid = d.deviceUUID || d.device || '';

    print('GhostWave 26.3 harness boot ios=' + ios + ' model=' + model + ' build=' + build);
    post({
      type: 'stage',
      stage: 'S0_delivery',
      status: 'ok',
      usable_grade: 'DEAD',
      weaponized: false,
      cve_tier: 'fully_patched_26_3',
      open_cves: [],
      patched_cves: [
        'CVE-2025-31277',
        'CVE-2025-43529',
        'CVE-2026-20700',
        'CVE-2025-14174',
        'CVE-2025-43510',
        'CVE-2025-43520'
      ],
      message: 'all DarkSword CVEs closed at iOS 26.3 per GTIG',
      deviceUUID: uuid,
      ios: ios,
      model: model,
      build: build
    });

    post({
      type: 'stage',
      stage: 'S1_fingerprint',
      status: 'ok',
      fingerprint: {
        ios: ios,
        model: model,
        build: build,
        ua: (typeof navigator !== 'undefined' && navigator.userAgent) || '',
        worker: 'rce_worker_26.3.js'
      }
    });

    post({
      type: 'stage',
      stage: 'S1_rce',
      status: 'skipped',
      reason: 'JSC RCE CVEs patched (43529 @ 26.2 / 31277 @ 18.6)'
    });
    post({
      type: 'stage',
      stage: 'S1_pac',
      status: 'skipped',
      reason: 'CVE-2026-20700 patched in iOS 26.3'
    });
    post({
      type: 'stage',
      stage: 'S2_sbx0',
      status: 'skipped',
      reason: 'CVE-2025-14174 patched @ 26.2'
    });
    post({
      type: 'stage',
      stage: 'S3_sbx1',
      status: 'skipped',
      reason: 'CVE-2025-43510 patched @ 26.1'
    });
    post({
      type: 'stage',
      stage: 'S4_pe',
      status: 'skipped',
      reason: 'CVE-2025-43520 patched @ 26.1'
    });

    post({
      type: 'stage',
      stage: 'S_calibrate_hook',
      status: 'armed',
      next: 'python3 lab/calibrate-offsets.py --apply --worker 26.3 --build <BUILD>',
      policy: 'weaponized stays false until new RCE + OffsetUsable + live S1'
    });

    post({
      type: 'done',
      ok: false,
      weaponized: false,
      usable_grade: 'DEAD',
      message: '26.3 research harness complete — no exploit attempt'
    });
    print('harness done (honest DEAD)', false);
  }

  // Auto-start if loader posts nothing quickly (some paths only inject)
  setTimeout(function () {
    post({ type: 'ready', worker: 'rce_worker_26.3.js', mode: 'harness' });
  }, 10);
})();
