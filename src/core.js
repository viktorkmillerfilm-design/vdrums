'use strict';
/* ============ VDRUMS shared core ============ */
const D = {
  P: {},          // params: P[key] = value (0..1 or direct)
  voices: [],     // [{id, label, short, gm, synth(ctx,dest,t,vel,acc), knobs:[...]}]
  presets: [],    // [{name, bpm, swing, acc:[], pat:{voiceId:[16]}}]
  S: {
    bpm: 145,
    swing: 0.08,
    playing: false,
    step: -1,
    sel: '',
    accMode: false,
    accAmt: 0.7,
    masterVol: 0.85,
    pat: {},
    acc: new Array(16).fill(0),
    presetIdx: 0,
  },
  ctx: null,
  master: null,
  busIn: null,
  fxHook: null,
  refreshers: [],
  stepEls: [],
  voiceBtns: {},
  _timer: null,
  _nextTime: 0,
  _curStep: 0,
  _stopped: false,
  _unlocked: false,
  _noiseMap: new WeakMap(),
  _hatChoke: new WeakMap(),
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const expMap = (v, lo, hi) => lo * Math.pow(hi / lo, clamp(v, 0, 1));

D.toast = function(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(D._toastT);
  D._toastT = setTimeout(() => el.classList.remove('on'), 1400);
};

/* ---------- Master soft-clipper (ceiling 0.93, never >= 1.0) ---------- */
D.makeSoftClip = function(ctx, ceiling = 0.93) {
  const ws = ctx.createWaveShaper();
  const n = 4096, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    // Scale input up to 2.2 so soft saturation engages smoothly and asymptotes strictly <= ceiling
    curve[i] = ceiling * Math.tanh((x * 1.35) / ceiling);
  }
  ws.curve = curve;
  ws.oversample = '2x';
  return ws;
};

D.buildMasterChain = function(ctx) {
  const inGain = ctx.createGain();
  inGain.gain.value = D.S.masterVol;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 22;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -8;
  comp.knee.value = 8;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.08;
  const clip = D.makeSoftClip(ctx, 0.90);
  const trim = ctx.createGain();
  trim.gain.value = 0.94; // hard mathematical ceiling ~0.91-0.93
  inGain.connect(hp);
  if (D.fxHook) {
    const fxOut = D.fxHook(ctx, hp);
    fxOut.connect(comp);
  } else {
    hp.connect(comp);
  }
  comp.connect(clip);
  clip.connect(trim);
  trim.connect(ctx.destination);
  return { inGain, trim };
};

D.ensureAudio = function() {
  if (!D.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    D.ctx = new AC({ latencyHint: 'interactive' });
    const ch = D.buildMasterChain(D.ctx);
    D.master = ch.inGain;
    D.busIn = ch.inGain;
  }
  if (D.ctx.state !== 'running') {
    const p = D.ctx.resume();
    if (p && p.catch) p.catch(() => {});
  }
  return D.ctx;
};

function silentWavUrl() {
  const sr = 8000, n = sr / 2, b = new DataView(new ArrayBuffer(44 + n * 2));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); };
  w(0,'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8,'WAVE'); w(12,'fmt ');
  b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true);
  b.setUint16(34, 16, true); w(36,'data'); b.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }));
}

function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  D.ensureAudio();
  if (D._unlocked) return;
  D._unlocked = true;
  try {
    const buf = D.ctx.createBuffer(1, 1, 22050), src = D.ctx.createBufferSource();
    src.buffer = buf; src.connect(D.ctx.destination); src.start(0);
  } catch (e) {}
  try {
    const a = document.createElement('audio');
    a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny');
    a.loop = true; a.preload = 'auto'; a.src = silentWavUrl();
    D._silentEl = a; const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
}
for (const ev of ['touchend', 'pointerdown', 'keydown']) {
  document.addEventListener(ev, unlockAudio, { capture: true, passive: true });
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && D.ctx && D.ctx.state !== 'running' && !D._stopped) D.ctx.resume();
});

D.stopAll = function() {
  D.stop();
  if (D._silentEl) { try { D._silentEl.pause(); } catch (e) {} }
  if (D.ctx && D.ctx.state !== 'closed') {
    D._stopped = true;
    D.ctx.suspend().catch(() => {});
  }
};
window.addEventListener('message', e => {
  const d = e.data;
  if (d && typeof d === 'object' && (d.type === 'vdrums:stop' || d.type === 'vsynths:stop')) D.stopAll();
});
document.addEventListener('pointerdown', () => {
  if (D._stopped) {
    D._stopped = false;
    if (D._silentEl) { const p = D._silentEl.play(); if (p && p.catch) p.catch(() => {}); }
  }
}, true);

/* ---------- Noise buffer cache (per BaseAudioContext) ---------- */
D.noiseBuf = function(ctx) {
  let b = D._noiseMap.get(ctx);
  if (b) return b;
  const len = Math.floor(ctx.sampleRate * 2);
  b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  D._noiseMap.set(ctx, b);
  return b;
};

/* ---------- Web Audio Drum Synthesis Library ---------- */
D.synth = {
  kick(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.85) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const baseHz = p.baseHz ?? 48;
    const startHz = p.startHz ?? (baseHz * 4.2);
    const pitchDec = p.pitchDec ?? 0.045;
    const decay = p.decay ?? 0.38;
    const attack = p.attack ?? 0.35;
    const drive = p.drive ?? 0.15;
    const wave = p.wave || 'sine';

    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, baseHz * 1.4), t + pitchDec * 0.45);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, baseHz), t + pitchDec);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(level, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, decay));

    let node = osc;
    if (drive > 0.02) {
      const sh = ctx.createWaveShaper();
      const k = 1 + drive * 6, n = 512, c = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = (i * 2) / (n - 1) - 1; c[i] = Math.tanh(x * k) / Math.tanh(k); }
      sh.curve = c;
      osc.connect(sh); node = sh;
    }
    node.connect(env);
    env.connect(dest);
    osc.start(t);
    osc.stop(t + decay + 0.03);

    // Click transient (909/psy punch)
    if (attack > 0.02) {
      const ns = ctx.createBufferSource();
      ns.buffer = D.noiseBuf(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(p.clickHz ?? 2600, t);
      bp.Q.value = 1.4;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(level * attack * 0.65, t);
      cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);
      ns.connect(bp); bp.connect(cg); cg.connect(dest);
      ns.start(t); ns.stop(t + 0.02);
    }
  },

  snare(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.75) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const toneHz = p.toneHz ?? 185;
    const bodyDec = p.bodyDec ?? 0.14;
    const noiseDec = p.noiseDec ?? 0.22;
    const snappy = p.snappy ?? 0.7;
    const toneMix = p.toneMix ?? 0.65;

    // Dual-osc drum body
    [1, 1.52].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(toneHz * mult * 1.35, t);
      osc.frequency.exponentialRampToValueAtTime(toneHz * mult, t + 0.025);
      const g = ctx.createGain();
      g.gain.setValueAtTime(level * toneMix * (idx === 0 ? 0.65 : 0.35), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, bodyDec));
      osc.connect(g); g.connect(dest);
      osc.start(t); osc.stop(t + bodyDec + 0.02);
    });

    // Snare wire noise
    if (snappy > 0.01) {
      const ns = ctx.createBufferSource();
      ns.buffer = D.noiseBuf(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(p.noiseHp ?? 1100, t);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(p.noiseLp ?? 8500, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(level * snappy * 0.72, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, noiseDec));
      ns.connect(hp); hp.connect(lp); lp.connect(g); g.connect(dest);
      ns.start(t); ns.stop(t + noiseDec + 0.03);
    }
  },

  tom(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.7) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const hz = p.hz ?? 110;
    const decay = p.decay ?? 0.24;
    const bend = p.bend ?? 1.65;
    const osc = ctx.createOscillator();
    osc.type = p.wave || 'sine';
    osc.frequency.setValueAtTime(hz * bend, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, hz), t + Math.min(0.07, decay * 0.45));
    const g = ctx.createGain();
    g.gain.setValueAtTime(level * 0.85, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, decay));
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + decay + 0.03);
  },

  rim(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.7) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const hz = p.hz ?? 480;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hz * 2.1, t);
    osc.frequency.exponentialRampToValueAtTime(hz, t + 0.012);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = hz * 3.2; bp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level * 0.9, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (p.decay ?? 0.035));
    osc.connect(bp); bp.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + (p.decay ?? 0.035) + 0.015);
  },

  clap(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.75) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const decay = p.decay ?? 0.24;
    const toneHz = p.toneHz ?? 1250;
    const offsets = [0, 0.011, 0.022, 0.033];
    offsets.forEach((off, i) => {
      const ns = ctx.createBufferSource();
      ns.buffer = D.noiseBuf(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = toneHz; bp.Q.value = 1.6;
      const g = ctx.createGain();
      const isTail = i === offsets.length - 1;
      const dur = isTail ? decay : 0.018;
      g.gain.setValueAtTime(0.0001, t + off);
      g.gain.linearRampToValueAtTime(level * (isTail ? 0.65 : 0.55), t + off + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + Math.max(0.02, dur));
      ns.connect(bp); bp.connect(g); g.connect(dest);
      ns.start(t + off); ns.stop(t + off + dur + 0.02);
    });
  },

  hat(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.6) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const decay = p.decay ?? (p.open ? 0.34 : 0.055);
    const tune = p.tune ?? 1.0;
    const hpHz = p.hpHz ?? 7200;

    // Choke open hat when closed hat triggers
    const prev = D._hatChoke.get(ctx);
    if (!p.open && prev) {
      try { prev.gain.cancelScheduledValues(t); prev.gain.setTargetAtTime(0.0001, t, 0.004); } catch (e) {}
    }

    const mix = ctx.createGain();
    const ratios = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0];
    ratios.forEach(r => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(r * tune * (p.baseMult ?? 1.5), t);
      o.connect(mix);
      o.start(t); o.stop(t + decay + 0.03);
    });
    // Add crisp HF noise sheen
    const ns = ctx.createBufferSource();
    ns.buffer = D.noiseBuf(ctx);
    const ng = ctx.createGain(); ng.gain.value = 0.45;
    ns.connect(ng); ng.connect(mix);
    ns.start(t); ns.stop(t + decay + 0.03);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.setValueAtTime(hpHz, t);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(Math.min(14000, hpHz * 1.35), t); bp.Q.value = 0.9;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(level * 0.42, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.02, decay));

    mix.connect(hp); hp.connect(bp); bp.connect(env); env.connect(dest);
    if (p.open) D._hatChoke.set(ctx, env);
  },

  cymbal(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.55) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const decay = p.decay ?? 0.85;
    const tune = p.tune ?? 1.0;
    const mix = ctx.createGain();
    [263, 400, 421, 474, 587, 845].forEach(r => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(r * tune * (p.ride ? 1.85 : 1.35), t);
      o.connect(mix);
      o.start(t); o.stop(t + decay + 0.04);
    });
    const ns = ctx.createBufferSource();
    ns.buffer = D.noiseBuf(ctx);
    const ng = ctx.createGain(); ng.gain.value = p.ride ? 0.25 : 0.65;
    ns.connect(ng); ng.connect(mix);
    ns.start(t); ns.stop(t + decay + 0.04);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = p.ride ? 5200 : 3800;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(level * 0.36, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.08, decay));
    mix.connect(hp); hp.connect(env); env.connect(dest);
  },

  cowbell(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.65) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const decay = p.decay ?? 0.28;
    const tune = p.tune ?? 1.0;
    const mix = ctx.createGain();
    [540, 800].forEach(f => {
      const o = ctx.createOscillator();
      o.type = 'square'; o.frequency.setValueAtTime(f * tune, t);
      o.connect(mix); o.start(t); o.stop(t + decay + 0.03);
    });
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1100 * tune; bp.Q.value = 2.6;
    const env = ctx.createGain();
    env.gain.setValueAtTime(level * 0.55, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, decay));
    mix.connect(bp); bp.connect(env); env.connect(dest);
  },

  fmPerc(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.65) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const hz = p.hz ?? 220;
    const ratio = p.ratio ?? 2.71;
    const idx = p.modIdx ?? 320;
    const decay = p.decay ?? 0.22;
    const car = ctx.createOscillator(), mod = ctx.createOscillator();
    const mg = ctx.createGain(), env = ctx.createGain();
    car.type = 'sine'; mod.type = p.modWave || 'sine';
    car.frequency.setValueAtTime(hz * (p.bend ?? 1.25), t);
    car.frequency.exponentialRampToValueAtTime(Math.max(25, hz), t + Math.min(0.06, decay * 0.5));
    mod.frequency.setValueAtTime(hz * ratio, t);
    mg.gain.setValueAtTime(idx, t);
    mg.gain.exponentialRampToValueAtTime(1, t + Math.max(0.03, decay * 0.7));
    env.gain.setValueAtTime(level * 0.7, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, decay));
    mod.connect(mg); mg.connect(car.frequency);
    car.connect(env); env.connect(dest);
    car.start(t); mod.start(t);
    car.stop(t + decay + 0.03); mod.stop(t + decay + 0.03);
  },

  clave(ctx, dest, t, p = {}) {
    const level = (p.level ?? 0.65) * (p.vel ?? 1);
    if (level <= 0.001) return;
    const hz = p.hz ?? 2450;
    const decay = p.decay ?? 0.045;
    const o = ctx.createOscillator();
    o.type = 'sine'; o.frequency.setValueAtTime(hz, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(level * 0.7, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + decay + 0.02);
  },
};

/* ---------- Sequencer ---------- */
D.triggerVoice = function(vid, time, vel = 0.85, accented = false, ctxOverride, destOverride) {
  const v = D.voices.find(x => x.id === vid);
  if (!v) return;
  const ctx = ctxOverride || D.ensureAudio();
  const dest = destOverride || D.busIn;
  const t = time ?? ctx.currentTime;
  const accBoost = accented ? (1 + D.S.accAmt * 0.45) : 1.0;
  v.synth(ctx, dest, t, vel * accBoost, accented);
};

D.stepDuration = function(stepIdx) {
  const base = 60 / D.S.bpm / 4;
  const sw = clamp(D.S.swing, 0, 0.7) * 0.33;
  return stepIdx % 2 === 0 ? base * (1 + sw) : base * (1 - sw);
};

D._scheduleStep = function(stepIdx, time) {
  const isAcc = !!D.S.acc[stepIdx];
  for (const v of D.voices) {
    const st = D.S.pat[v.id]?.[stepIdx];
    if (st) {
      const vel = st === 2 ? 1.0 : 0.8;
      D.triggerVoice(v.id, time, vel, isAcc);
    }
  }
  const delayMs = Math.max(0, (time - D.ctx.currentTime) * 1000);
  setTimeout(() => {
    if (!D.S.playing) return;
    D.S.step = stepIdx;
    D.refreshSteps();
  }, delayMs);
};

D._scheduler = function() {
  if (!D.S.playing || !D.ctx) return;
  while (D._nextTime < D.ctx.currentTime + 0.1) {
    D._scheduleStep(D._curStep, D._nextTime);
    D._nextTime += D.stepDuration(D._curStep);
    D._curStep = (D._curStep + 1) % 16;
  }
};

D.start = function() {
  D.ensureAudio();
  if (D.S.playing) return;
  D.S.playing = true;
  D._curStep = 0;
  D._nextTime = D.ctx.currentTime + 0.04;
  D._timer = setInterval(D._scheduler, 25);
  D.refreshAll();
};

D.stop = function() {
  D.S.playing = false;
  D.S.step = -1;
  clearInterval(D._timer);
  D._timer = null;
  D.refreshAll();
};

D.togglePlay = function() {
  if (D.S.playing) D.stop(); else D.start();
};

D.loadPreset = function(idx) {
  const pr = D.presets[idx];
  if (!pr) return;
  D.S.presetIdx = idx;
  if (pr.bpm) D.S.bpm = pr.bpm;
  if (pr.swing != null) D.S.swing = pr.swing;
  D.S.acc = pr.acc ? pr.acc.slice(0, 16) : new Array(16).fill(0);
  for (const v of D.voices) {
    D.S.pat[v.id] = pr.pat[v.id] ? pr.pat[v.id].slice(0, 16) : new Array(16).fill(0);
  }
  D.refreshAll();
};

D.clearPattern = function() {
  if (D.S.accMode) D.S.acc.fill(0);
  else if (D.S.pat[D.S.sel]) D.S.pat[D.S.sel].fill(0);
  D.refreshAll();
};

D.randomizePattern = function() {
  const id = D.S.sel;
  if (!id || !D.S.pat[id]) return;
  for (let i = 0; i < 16; i++) {
    D.S.pat[id][i] = Math.random() < (id === 'bd' ? 0.35 : 0.3) ? 1 : 0;
  }
  D.refreshAll();
};

/* ---------- Offline Audio Render for automated testing ---------- */
D.renderOffline = async function(seconds = 2.5, hot = false) {
  const sr = 44100;
  const off = new OfflineAudioContext(2, Math.floor(sr * seconds), sr);
  const prevMaster = D.S.masterVol, prevAcc = D.S.accAmt;
  if (hot) { D.S.masterVol = 1.0; D.S.accAmt = 1.0; }
  const ch = D.buildMasterChain(off);
  let t = 0.04, st = 0;
  while (t < seconds - 0.1) {
    const isAcc = hot ? (st % 2 === 0) : !!D.S.acc[st];
    for (const v of D.voices) {
      if (D.S.pat[v.id]?.[st] || (hot && st % 4 === 0)) {
        D.triggerVoice(v.id, t, 0.9, isAcc, off, ch.inGain);
      }
    }
    t += D.stepDuration(st);
    st = (st + 1) % 16;
  }
  D.S.masterVol = prevMaster; D.S.accAmt = prevAcc;
  const buf = await off.startRendering();
  let pk = 0, rmsSum = 0, cnt = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > pk) pk = a;
      rmsSum += data[i] * data[i];
      cnt++;
    }
  }
  return { peak: +pk.toFixed(4), rms: +Math.sqrt(rmsSum / Math.max(1, cnt)).toFixed(4) };
};

/* ---------- GM MIDI (.mid) Export ---------- */
D.exportMidi = function(filePrefix) {
  const ppq = 480;
  const usPerBeat = Math.round(60000000 / D.S.bpm);
  const events = [];
  // Tempo meta event at tick 0
  events.push({ tick: 0, bytes: [0xFF, 0x51, 0x03, (usPerBeat >> 16) & 255, (usPerBeat >> 8) & 255, usPerBeat & 255] });
  const bars = 2;
  const stepTicks = ppq / 4; // 120 ticks per 16th
  const swTicks = Math.round(clamp(D.S.swing, 0, 0.7) * 0.33 * stepTicks);
  for (let bar = 0; bar < bars; bar++) {
    for (let st = 0; st < 16; st++) {
      const baseTick = (bar * 16 + st) * stepTicks + (st % 2 === 1 ? swTicks : 0);
      const isAcc = !!D.S.acc[st];
      for (const v of D.voices) {
        if (D.S.pat[v.id]?.[st]) {
          const note = v.gm || 36;
          const vel = isAcc ? 127 : 96;
          events.push({ tick: baseTick, bytes: [0x99, note, vel] });
          events.push({ tick: baseTick + 60, bytes: [0x89, note, 0] });
        }
      }
    }
  }
  events.sort((a, b) => a.tick - b.tick);
  const vlq = n => {
    const out = [n & 0x7F];
    while ((n >>= 7) > 0) out.unshift((n & 0x7F) | 0x80);
    return out;
  };
  const trk = [];
  let lastTick = 0;
  for (const ev of events) {
    trk.push(...vlq(Math.max(0, ev.tick - lastTick)), ...ev.bytes);
    lastTick = ev.tick;
  }
  trk.push(0x00, 0xFF, 0x2F, 0x00);
  const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const bytes = new Uint8Array([
    0x4D,0x54,0x68,0x64, 0,0,0,6, 0,0, 0,1, (ppq >> 8) & 255, ppq & 255,
    0x4D,0x54,0x72,0x6B, ...u32(trk.length), ...trk
  ]);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bytes], { type: 'audio/midi' }));
  a.download = (filePrefix || 'vdrums') + '-' + Math.round(D.S.bpm) + 'bpm.mid';
  a.click();
  D.toast('Exported ' + a.download);
};

/* ---------- UI Helpers ---------- */
D.el = function(tag, cls, parent, css) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (css) e.style.cssText = css;
  if (parent) parent.appendChild(e);
  return e;
};

D.knob = function(parent, o) {
  const key = o.k;
  const min = o.min ?? 0, max = o.max ?? 1, def = o.def ?? 0.5;
  const size = o.size ?? 28;
  const sweep = o.sweep ?? 270;
  if (!(key in D.P)) D.P[key] = def;

  const wrap = D.el('div', 'vk', parent);
  if (o.labelTop && o.label) {
    const lb = D.el('div', 'vk-lbl', wrap, 'color:' + (o.lblColor || '#ccc'));
    lb.textContent = o.label;
  }
  const ring = D.el('div', 'vk-ring', wrap, 'width:' + (size + 6) + 'px;height:' + (size + 6) + 'px');
  const cap = D.el('div', 'vk-cap', ring,
    'width:' + size + 'px;height:' + size + 'px;background:' + (o.body || 'radial-gradient(circle at 35% 30%,#4a4a50,#1c1c20 75%)'));
  if (o.dot) {
    D.el('div', 'vk-dot', cap, 'background:' + o.dot);
  }
  const ptr = D.el('div', 'vk-ptr', cap, 'background:' + (o.ptr || '#fff'));
  if (!o.labelTop && o.label) {
    const lb = D.el('div', 'vk-lbl', wrap, 'color:' + (o.lblColor || '#ccc'));
    lb.textContent = o.label;
  }

  function render() {
    const v = o.get ? o.get() : D.P[key];
    const norm = clamp((v - min) / (max - min), 0, 1);
    const deg = -sweep / 2 + norm * sweep;
    cap.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)';
  }
  D.refreshers.push(render);
  render();

  let dragging = false, sy = 0, sv = 0;
  wrap.addEventListener('pointerdown', e => {
    e.preventDefault();
    dragging = true; sy = e.clientY;
    sv = o.get ? o.get() : D.P[key];
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', e => {
    if (!dragging) return;
    const sens = e.shiftKey ? 360 : 130;
    const nv = clamp(sv + ((sy - e.clientY) / sens) * (max - min), min, max);
    if (o.set) o.set(nv); else D.P[key] = nv;
    if (o.onChange) o.onChange(nv);
    render();
  });
  wrap.addEventListener('pointerup', () => { dragging = false; });
  wrap.addEventListener('dblclick', () => {
    if (o.set) o.set(def); else D.P[key] = def;
    if (o.onChange) o.onChange(def);
    render();
  });
  return wrap;
};

D.fader = function(parent, o) {
  const key = o.k;
  const min = o.min ?? 0, max = o.max ?? 1, def = o.def ?? 0.8;
  const h = o.height ?? 92;
  if (!(key in D.P)) D.P[key] = def;

  const wrap = D.el('div', 'vf', parent);
  const track = D.el('div', 'vf-track', wrap, 'height:' + h + 'px');
  const glow = D.el('div', 'vf-glow', track, 'background:' + (o.color || '#00e5ff') + ';box-shadow:0 0 8px ' + (o.color || '#00e5ff'));
  const thumb = D.el('div', 'vf-thumb', track);

  function render() {
    const v = o.get ? o.get() : D.P[key];
    const norm = clamp((v - min) / (max - min), 0, 1);
    const pct = norm * 100;
    thumb.style.bottom = (norm * (h - 16) + 8) + 'px';
    glow.style.height = Math.max(0, norm * (h - 8)) + 'px';
  }
  D.refreshers.push(render);
  render();

  let dragging = false;
  function setFromY(cy) {
    const r = track.getBoundingClientRect();
    const norm = clamp(1 - (cy - r.top) / r.height, 0, 1);
    const nv = min + norm * (max - min);
    if (o.set) o.set(nv); else D.P[key] = nv;
    if (o.onChange) o.onChange(nv);
    render();
  }
  wrap.addEventListener('pointerdown', e => {
    e.preventDefault(); dragging = true;
    wrap.setPointerCapture(e.pointerId);
    setFromY(e.clientY);
  });
  wrap.addEventListener('pointermove', e => { if (dragging) setFromY(e.clientY); });
  wrap.addEventListener('pointerup', () => { dragging = false; });
  return wrap;
};

D.refreshSteps = function() {
  const arr = D.S.accMode ? D.S.acc : (D.S.pat[D.S.sel] || []);
  D.stepEls.forEach((el, i) => {
    el.classList.toggle('active', !!arr[i]);
    el.classList.toggle('acc', !!D.S.acc[i]);
    el.classList.toggle('now', D.S.step === i);
  });
};

D.refreshAll = function() {
  D.refreshSteps();
  for (const [id, btn] of Object.entries(D.voiceBtns)) {
    btn.classList.toggle('sel', !D.S.accMode && D.S.sel === id);
  }
  D.refreshers.forEach(fn => fn());
};

D.selectVoice = function(id, audition = false) {
  D.S.accMode = false;
  D.S.sel = id;
  if (audition) D.triggerVoice(id, undefined, 0.9, false);
  D.refreshAll();
};

D.bindStepClick = function(el, i) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    D.ensureAudio();
    if (D.S.accMode || e.shiftKey) {
      D.S.acc[i] = D.S.acc[i] ? 0 : 1;
    } else {
      const p = D.S.pat[D.S.sel];
      if (p) p[i] = p[i] ? 0 : 1;
    }
    D.refreshSteps();
  });
};

D.addUtilBar = function(panel, id) {
  const bar = D.el('div', 'vutil', panel);
  const g1 = D.el('div', 'vutil-grp', bar);
  const sel = D.el('select', '', g1);
  D.presets.forEach((p, idx) => {
    const opt = document.createElement('option');
    opt.value = idx; opt.textContent = (idx + 1) + '. ' + p.name;
    sel.appendChild(opt);
  });
  sel.addEventListener('change', () => D.loadPreset(+sel.value));
  D.refreshers.push(() => { sel.value = D.S.presetIdx; });

  const accBtn = D.el('button', '', g1);
  accBtn.textContent = 'ACCENT EDIT';
  accBtn.addEventListener('click', () => { D.S.accMode = !D.S.accMode; D.refreshAll(); });
  D.refreshers.push(() => accBtn.classList.toggle('on', D.S.accMode));

  const swLbl = D.el('label', '', g1);
  swLbl.textContent = 'SWING';
  const swIn = document.createElement('input');
  swIn.type = 'range'; swIn.min = 0; swIn.max = 70; swIn.value = Math.round(D.S.swing * 100);
  swIn.addEventListener('input', () => { D.S.swing = (+swIn.value) / 100; });
  D.refreshers.push(() => { swIn.value = Math.round(D.S.swing * 100); });
  swLbl.appendChild(swIn);

  const g2 = D.el('div', 'vutil-grp', bar);
  const rnd = D.el('button', '', g2); rnd.textContent = 'RND';
  rnd.addEventListener('click', D.randomizePattern);
  const clr = D.el('button', '', g2); clr.textContent = 'CLR';
  clr.addEventListener('click', D.clearPattern);
  const mid = D.el('button', '', g2); mid.textContent = 'EXPORT MIDI';
  mid.addEventListener('click', () => D.exportMidi(id));
  return bar;
};

/* ---------- Responsive panel auto-scaling ---------- */
D.fitPanel = function() {
  const st = document.getElementById('stage');
  const p = document.getElementById('panel');
  if (!st || !p) return;
  const sw = st.clientWidth - 10, sh = st.clientHeight - 10;
  const pw = p.offsetWidth || 1100, ph = p.offsetHeight || 520;
  const sc = Math.min(sw / pw, sh / ph, 1.35);
  p.style.transform = 'scale(' + Math.max(0.22, sc).toFixed(4) + ')';
};
window.addEventListener('resize', D.fitPanel);

/* ---------- Keyboard shortcuts ---------- */
window.addEventListener('keydown', e => {
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); D.togglePlay(); }
  else if (e.key >= '1' && e.key <= '9') {
    const v = D.voices[+e.key - 1];
    if (v) D.selectVoice(v.id, true);
  }
});
