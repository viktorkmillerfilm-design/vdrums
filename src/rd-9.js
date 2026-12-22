//TITLE: VORTEX-9 · RD-9-Style Analog Rhythm Designer
/*CSS
#panel{width:1220px;background:linear-gradient(180deg,#e7e4dc,#d8d4ca);border-radius:8px;border:3px solid #8a877f;color:#1d1e22;overflow:hidden}
.v9-top{display:flex;align-items:center;justify-content:space-between;padding:9px 20px;background:#26282e;color:#f2efe8;border-bottom:3px solid #d95d1e}
.v9-logo{font-size:22px;font-weight:900;letter-spacing:.1em}
.v9-logo span{color:#ff6a1a}
.v9-sub{font-size:10px;font-weight:700;letter-spacing:.2em;color:#b8bcc4}
.v9-main{display:flex;gap:6px;padding:10px 14px;background:#ece9e1;border-bottom:2px solid #96938a}
.v9-voices{flex:1;display:flex;gap:3px}
.v9-col{flex:1;display:flex;flex-direction:column;align-items:center;border-right:1px solid #bbb7ac;padding:0 3px;min-width:0}
.v9-col:last-child{border-right:none}
.v9-chdr{width:100%;text-align:center;font-size:8.5px;font-weight:900;padding:3px 1px;background:#2c2e34;color:#f0ede6;border-radius:2px;margin-bottom:5px;cursor:pointer}
.v9-chdr.sel{background:#d95d1e;color:#fff}
.v9-kgrid{display:flex;flex-direction:column;align-items:center;gap:5px}
.v9-fx{width:188px;flex:none;display:flex;flex-direction:column;gap:6px;padding:6px 8px;background:#26282e;color:#eee;border-radius:4px;border:1.5px solid #444}
.v9-fxbox{border:1px solid #4a4e58;border-radius:3px;padding:5px 6px}
.v9-fxt{font-size:8.5px;font-weight:800;letter-spacing:.1em;color:#ff8a3d;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center}
.v9-fmode{font-size:8px;padding:1px 5px;border-radius:2px;border:1px solid #666;background:#1a1c20;color:#ddd;cursor:pointer}
.v9-fmode.on{background:#ff6a1a;color:#fff;border-color:#ff944d}
.v9-mid{display:flex;align-items:center;justify-content:space-between;padding:8px 18px;background:#dbd8cf;border-bottom:2px solid #96938a}
.v9-led{background:#180707;color:#ff2a1a;font-family:ui-monospace,monospace;font-size:20px;font-weight:800;padding:3px 10px;border-radius:3px;border:2px solid #444;text-shadow:0 0 8px #ff2a1a;min-width:74px;text-align:right}
.v9-play{padding:8px 16px;font-size:11px;font-weight:900;border-radius:3px;border:2px solid #444;background:#f2efe8;color:#222;cursor:pointer;box-shadow:0 2px 0 #777}
.v9-play.on{background:#22c55e;color:#05200e;border-color:#15803d}
.v9-seqwrap{padding:10px 16px 14px;background:#2e3138}
.v9-seq{display:grid;grid-template-columns:repeat(16,1fr);gap:6px}
.v9-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.v9-led2{width:8px;height:8px;border-radius:50%;background:#263226;border:1px solid #111}
.v9-step.active .v9-led2{background:#22c55e;box-shadow:0 0 8px #22c55e}
.v9-step.now .v9-led2{background:#ff2e1a;box-shadow:0 0 9px #ff2e1a}
.v9-key{width:100%;height:40px;border-radius:3px;background:linear-gradient(180deg,#f5f2e9,#dcd8cd);border:1.5px solid #222;color:#222;font-size:9px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 #181a1f}
.v9-step:nth-child(4n+1) .v9-key{border-top:4px solid #d95d1e}
.v9-step.active .v9-key{background:linear-gradient(180deg,#e8fce8,#c8ecc8)}
.v9-step.now .v9-key{outline:2px solid #ff6a1a}
.v9-step.acc .v9-key{border-bottom:3px solid #d95d1e}
.vutil{background:#1e2026;color:#ddd}
CSS*/
(function(){
  // Live Master Analog Filter + Wave Designer hook
  let liveFilter = null;
  D.P.flt_cut = 1.0; D.P.flt_res = 0.15; D.P.flt_hp = 0; D.P.wd_att = 0.5; D.P.wd_sus = 0.5;
  D.fxHook = function(ctx, input) {
    const flt = ctx.createBiquadFilter();
    flt.type = D.P.flt_hp ? 'highpass' : 'lowpass';
    flt.frequency.value = D.P.flt_hp ? expMap(1 - D.P.flt_cut, 25, 4200) : expMap(D.P.flt_cut, 160, 18000);
    flt.Q.value = lerp(0.7, 10, D.P.flt_res);
    input.connect(flt);
    if (ctx === D.ctx) liveFilter = flt;
    return flt;
  };
  function updateFilter() {
    if (!liveFilter || !D.ctx) return;
    liveFilter.type = D.P.flt_hp ? 'highpass' : 'lowpass';
    const hz = D.P.flt_hp ? expMap(1 - D.P.flt_cut, 25, 4200) : expMap(D.P.flt_cut, 160, 18000);
    liveFilter.frequency.setTargetAtTime(hz, D.ctx.currentTime, 0.015);
    liveFilter.Q.setTargetAtTime(lerp(0.7, 10, D.P.flt_res), D.ctx.currentTime, 0.015);
  }

  D.voices = [
    { id:'bd', label:'BD', gm:36, knobs:[['bd_tu','TUNE',0.42],['bd_at','ATTACK',0.68],['bd_dc','DECAY',0.58],['bd_lv','LEVEL',0.92]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.bd_lv,baseHz:expMap(D.P.bd_tu,38,76),startHz:expMap(D.P.bd_tu,180,340),decay:lerp(0.14,0.75,D.P.bd_dc)*(0.7+D.P.wd_sus*0.6),attack:clamp(D.P.bd_at+(D.P.wd_att-0.5)*0.6,0,1),drive:0.25}); } },
    { id:'sd', label:'SD', gm:38, knobs:[['sd_tu','TUNE',0.5],['sd_tn','TONE',0.55],['sd_sn','SNAPPY',0.78],['sd_lv','LEVEL',0.8]],
      synth(ctx,dest,t,vel){ D.synth.snare(ctx,dest,t,{vel,level:D.P.sd_lv,toneHz:expMap(D.P.sd_tu,145,265),bodyDec:lerp(0.08,0.22,D.P.sd_tn),noiseDec:lerp(0.1,0.36,D.P.sd_tn),snappy:D.P.sd_sn}); } },
    { id:'lt', label:'LT', gm:41, knobs:[['lt_tu','TUNE',0.4],['lt_dc','DECAY',0.5],['lt_lv','LEVEL',0.72]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.lt_lv,hz:expMap(D.P.lt_tu,62,115),decay:lerp(0.12,0.46,D.P.lt_dc)}); } },
    { id:'mt', label:'MT', gm:45, knobs:[['mt_tu','TUNE',0.5],['mt_dc','DECAY',0.45],['mt_lv','LEVEL',0.7]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.mt_lv,hz:expMap(D.P.mt_tu,100,175),decay:lerp(0.1,0.38,D.P.mt_dc)}); } },
    { id:'ht', label:'HT', gm:48, knobs:[['ht_tu','TUNE',0.55],['ht_dc','DECAY',0.42],['ht_lv','LEVEL',0.68]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.ht_lv,hz:expMap(D.P.ht_tu,155,265),decay:lerp(0.09,0.34,D.P.ht_dc)}); } },
    { id:'rs', label:'RS', gm:37, knobs:[['rs_lv','LEVEL',0.7]],
      synth(ctx,dest,t,vel){ D.synth.rim(ctx,dest,t,{vel,level:D.P.rs_lv,hz:510}); } },
    { id:'cp', label:'CP', gm:39, knobs:[['cp_lv','LEVEL',0.8]],
      synth(ctx,dest,t,vel){ D.synth.clap(ctx,dest,t,{vel,level:D.P.cp_lv,toneHz:1320,decay:0.25}); } },
    { id:'ch', label:'CH', gm:42, knobs:[['ch_dc','DECAY',0.3],['hh_lv','LEVEL',0.74]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.hh_lv,decay:lerp(0.025,0.14,D.P.ch_dc),open:false,hpHz:7800}); } },
    { id:'oh', label:'OH', gm:46, knobs:[['oh_dc','DECAY',0.55]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.hh_lv??0.74,decay:lerp(0.15,0.75,D.P.oh_dc),open:true,hpHz:7400}); } },
    { id:'cr', label:'CR', gm:49, knobs:[['cr_tu','TUNE',0.5],['cr_lv','LEVEL',0.55]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.cr_lv,tune:lerp(0.75,1.35,D.P.cr_tu),decay:0.9}); } },
    { id:'rd', label:'RD', gm:51, knobs:[['rd_tu','TUNE',0.55],['rd_lv','LEVEL',0.55]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.rd_lv,tune:lerp(0.75,1.35,D.P.rd_tu),decay:0.65,ride:true}); } },
  ];

  D.presets = [
    { name:'Analog Designer Psy 145', bpm:145, swing:0.04, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], rd:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0] } },
    { name:'Filter-Sweep Techno', bpm:138, swing:0.1, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], ch:[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1], lt:[0,0,0,1,0,0,1,0,0,0,0,1,0,1,0,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0] } },
    { name:'Hard Offbeat Roller', bpm:145, swing:0.0, acc:[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], rs:[0,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','v9-top',panel);
  D.el('div','v9-logo',top).innerHTML = 'VORTEX-<span>9</span>';
  D.el('div','v9-sub',top).textContent = 'ANALOG RHYTHM DESIGNER · WAVE DESIGNER & DUAL FILTER';

  const main = D.el('div','v9-main',panel);
  const vrow = D.el('div','v9-voices',main);
  D.voices.forEach(v => {
    const col = D.el('div','v9-col',vrow);
    const hdr = D.el('div','v9-chdr',col); hdr.textContent = v.label;
    hdr.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = hdr;
    const kg = D.el('div','v9-kgrid',col);
    v.knobs.forEach(([k,lbl,def]) => {
      D.knob(kg, { k, label:lbl, def, size:24, lblColor:'#222', ptr:'#fff' });
    });
  });

  const fx = D.el('div','v9-fx',main);
  const wdBox = D.el('div','v9-fxbox',fx);
  D.el('div','v9-fxt',wdBox).textContent = 'WAVE DESIGNER';
  const wdRow = D.el('div','',wdBox,'display:flex;justify-content:space-around');
  D.knob(wdRow, { k:'wd_att', label:'ATTACK', def:0.5, size:28, lblColor:'#ccc', ptr:'#ff6a1a' });
  D.knob(wdRow, { k:'wd_sus', label:'SUSTAIN', def:0.5, size:28, lblColor:'#ccc', ptr:'#ff6a1a' });

  const fltBox = D.el('div','v9-fxbox',fx);
  const fltHdr = D.el('div','v9-fxt',fltBox);
  fltHdr.innerHTML = '<span>ANALOG FILTER</span>';
  const fMode = D.el('button','v9-fmode',fltHdr); fMode.textContent = 'LPF';
  fMode.addEventListener('click', () => {
    D.P.flt_hp = D.P.flt_hp ? 0 : 1;
    fMode.textContent = D.P.flt_hp ? 'HPF' : 'LPF';
    fMode.classList.toggle('on', !!D.P.flt_hp);
    updateFilter();
  });
  const fltRow = D.el('div','',fltBox,'display:flex;justify-content:space-around');
  D.knob(fltRow, { k:'flt_cut', label:'CUTOFF', def:1.0, size:28, lblColor:'#ccc', ptr:'#22c55e', onChange:updateFilter });
  D.knob(fltRow, { k:'flt_res', label:'RESO', def:0.15, size:28, lblColor:'#ccc', ptr:'#22c55e', onChange:updateFilter });

  const mid = D.el('div','v9-mid',panel);
  const mL = D.el('div','',mid,'display:flex;align-items:center;gap:12px');
  const play = D.el('button','v9-play',mL); play.textContent = 'START / STOP';
  play.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => play.classList.toggle('on', D.S.playing));
  const led = D.el('div','v9-led',mL);
  D.refreshers.push(() => { led.textContent = Math.round(D.S.bpm).toString().padStart(3,' '); });
  D.knob(mL, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:36, lblColor:'#222', ptr:'#fff', get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); led.textContent=D.S.bpm; } });
  const mR = D.el('div','',mid,'display:flex;align-items:center;gap:16px');
  D.knob(mR, { k:'accAmt', label:'ACCENT', min:0, max:1, def:0.75, size:28, lblColor:'#222', ptr:'#ff6a1a', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(mR, { k:'masterVol', label:'VOLUME', min:0, max:1, def:0.85, size:34, lblColor:'#222', ptr:'#fff', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });

  const sw = D.el('div','v9-seqwrap',panel);
  const seq = D.el('div','v9-seq',sw);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','v9-step',seq);
    D.el('div','v9-led2',st);
    const key = D.el('div','v9-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'vortex-9');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
