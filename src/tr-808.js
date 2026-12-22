//TITLE: SOLAR-8 · 808-Style Analog Rhythm Composer
/*CSS
#panel{width:1200px;background:#232326;border-radius:8px;border:4px solid #141416;color:#e6e2d6;overflow:hidden}
.s8-top{display:flex;align-items:center;justify-content:space-between;padding:10px 20px;border-bottom:3px solid #d96b1f;background:#1c1c1f}
.s8-brand{font-size:13px;font-weight:800;letter-spacing:.18em;color:#d96b1f}
.s8-title{font-size:22px;font-weight:900;letter-spacing:.08em;color:#f0ece0}
.s8-title span{color:#e04826}
.s8-upper{display:flex;gap:10px;padding:10px 14px;background:#2a2a2e;border-bottom:2px solid #141416}
.s8-left{width:155px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:space-between;border:1.5px solid #555;border-radius:4px;padding:8px;background:#222226}
.s8-bpm{font-family:ui-monospace,monospace;font-size:18px;font-weight:700;color:#ff8c2a;background:#111;padding:3px 10px;border-radius:3px;border:1px solid #444}
.s8-voices{flex:1;display:flex;gap:3px;border:1.5px solid #7a7870;border-radius:4px;padding:6px 4px;background:#2e2e33}
.s8-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;border-right:1px solid #4a4a52;padding:0 2px;min-width:0}
.s8-col:last-child{border-right:none}
.s8-hdr{width:100%;text-align:center;font-size:8.5px;font-weight:800;padding:3px 1px;background:#d8d5ca;color:#1b1b1e;border-radius:2px;cursor:pointer;margin-bottom:5px}
.s8-hdr.sel{background:#e04826;color:#fff}
.s8-kcol{display:flex;flex-direction:column;align-items:center;gap:6px;flex:1;justify-content:flex-start}
.s8-lower{display:flex;align-items:center;gap:12px;padding:12px 16px 14px;background:linear-gradient(180deg,#b9b8b2,#9b9a94);border-top:2px solid #d96b1f}
.s8-start{width:96px;height:56px;border-radius:4px;background:linear-gradient(180deg,#f5cf42,#d9a51c);border:2px solid #222;color:#1b1b1e;font-size:11px;font-weight:900;cursor:pointer;box-shadow:0 3px 0 #444}
.s8-start.on{background:linear-gradient(180deg,#ff6a33,#d9381e);color:#fff}
.s8-seq{flex:1;display:grid;grid-template-columns:repeat(16,1fr);gap:5px}
.s8-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.s8-led{width:9px;height:9px;border-radius:50%;background:#3a1212;border:1px solid #222}
.s8-step.active .s8-led{background:#ff2414;box-shadow:0 0 8px #ff2414}
.s8-step.now .s8-led{background:#fff04a;box-shadow:0 0 10px #fff04a}
.s8-key{width:100%;height:46px;border-radius:3px;border:1.5px solid #222;box-shadow:0 3px 0 #333;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:4px;font-size:10px;font-weight:900;color:#1a1a1a}
.s8-step:nth-child(-n+4) .s8-key{background:linear-gradient(180deg,#e6422c,#c42818);color:#fff}
.s8-step:nth-child(n+5):nth-child(-n+8) .s8-key{background:linear-gradient(180deg,#f28324,#d46410);color:#fff}
.s8-step:nth-child(n+9):nth-child(-n+12) .s8-key{background:linear-gradient(180deg,#f5d63d,#d6b21a)}
.s8-step:nth-child(n+13) .s8-key{background:linear-gradient(180deg,#f5f3ea,#d8d5ca)}
.s8-step.now .s8-key{outline:2px solid #fff}
.s8-step.acc .s8-key{box-shadow:inset 0 4px 0 #000,0 3px 0 #333}
.vutil{background:#18181b}
CSS*/
(function(){
  const capCol = { red:'#d93829', org:'#e87722', yel:'#e6c229', wht:'#e8e5da' };
  D.voices = [
    { id:'bd', label:'BD', cap:capCol.red, gm:36, knobs:[['bd_lv','LEVEL',0.92],['bd_tn','TONE',0.4],['bd_dc','DECAY',0.72]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.bd_lv,baseHz:lerp(36,56,D.P.bd_tn),startHz:145,pitchDec:0.055,decay:lerp(0.22,1.15,D.P.bd_dc),attack:0.15,drive:0.18}); } },
    { id:'sd', label:'SD', cap:capCol.org, gm:38, knobs:[['sd_lv','LEVEL',0.78],['sd_tn','TONE',0.5],['sd_sn','SNAPPY',0.75]],
      synth(ctx,dest,t,vel){ D.synth.snare(ctx,dest,t,{vel,level:D.P.sd_lv,toneHz:expMap(D.P.sd_tn,165,245),bodyDec:0.13,noiseDec:0.24,snappy:D.P.sd_sn,noiseHp:1800}); } },
    { id:'lt', label:'LT/LC', cap:capCol.org, gm:41, knobs:[['lt_lv','LEVEL',0.7],['lt_tu','TUNING',0.4]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.lt_lv,hz:expMap(D.P.lt_tu,70,120),decay:0.32,bend:1.35}); } },
    { id:'mt', label:'MT/MC', cap:capCol.yel, gm:45, knobs:[['mt_lv','LEVEL',0.68],['mt_tu','TUNING',0.5]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.mt_lv,hz:expMap(D.P.mt_tu,115,190),decay:0.26,bend:1.3}); } },
    { id:'ht', label:'HT/HC', cap:capCol.yel, gm:48, knobs:[['ht_lv','LEVEL',0.66],['ht_tu','TUNING',0.55]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.ht_lv,hz:expMap(D.P.ht_tu,175,290),decay:0.22,bend:1.25}); } },
    { id:'rs', label:'RS/CL', cap:capCol.wht, gm:37, knobs:[['rs_lv','LEVEL',0.68]],
      synth(ctx,dest,t,vel){ D.synth.clave(ctx,dest,t,{vel,level:D.P.rs_lv,hz:2500,decay:0.045}); } },
    { id:'cp', label:'CP/MA', cap:capCol.wht, gm:39, knobs:[['cp_lv','LEVEL',0.8]],
      synth(ctx,dest,t,vel){ D.synth.clap(ctx,dest,t,{vel,level:D.P.cp_lv,toneHz:1150,decay:0.28}); } },
    { id:'cb', label:'CB', cap:capCol.wht, gm:56, knobs:[['cb_lv','LEVEL',0.68]],
      synth(ctx,dest,t,vel){ D.synth.cowbell(ctx,dest,t,{vel,level:D.P.cb_lv,decay:0.32,tune:1.0}); } },
    { id:'cy', label:'CY', cap:capCol.yel, gm:49, knobs:[['cy_lv','LEVEL',0.55],['cy_tn','TONE',0.5],['cy_dc','DECAY',0.65]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.cy_lv,tune:lerp(0.8,1.3,D.P.cy_tn),decay:lerp(0.35,1.4,D.P.cy_dc)}); } },
    { id:'oh', label:'OH', cap:capCol.org, gm:46, knobs:[['oh_lv','LEVEL',0.68],['oh_dc','DECAY',0.5]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.oh_lv,decay:lerp(0.16,0.7,D.P.oh_dc),open:true,hpHz:8200}); } },
    { id:'ch', label:'CH', cap:capCol.red, gm:42, knobs:[['ch_lv','LEVEL',0.7]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.ch_lv,decay:0.045,open:false,hpHz:8800}); } },
  ];

  D.presets = [
    { name:'Dark Sub Psy 808', bpm:145, swing:0.05, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cb:[0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0] } },
    { name:'Electro Techno 808', bpm:134, swing:0.12, acc:[1,0,0,1,0,0,1,0,0,0,1,0,0,0,0,0],
      pat:{ bd:[1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,0], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], oh:[0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0], cb:[1,0,0,1,0,0,1,0,1,0,0,1,0,1,0,0], rs:[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1] } },
    { name:'Hypnotic Minimal', bpm:138, swing:0.14, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], lt:[0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,0], mt:[0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0], ch:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], rs:[0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1], cy:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] } },
    { name:'Acid Cowbell Roll', bpm:145, swing:0.0, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], cb:[1,0,1,0,0,1,0,1,1,0,1,0,0,1,0,1], ch:[1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0], oh:[0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','s8-top',panel);
  const br = D.el('div','s8-brand',top); br.textContent = 'COMPUTER CONTROLLED';
  const ti = D.el('div','s8-title',top); ti.innerHTML = 'Rhythm Composer <span>SOLAR-8</span>';

  const up = D.el('div','s8-upper',panel);
  const left = D.el('div','s8-left',up);
  const bpmDisp = D.el('div','s8-bpm',left);
  D.refreshers.push(() => { bpmDisp.textContent = Math.round(D.S.bpm) + ' BPM'; });
  D.knob(left, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:48, lblColor:'#e6c229', body:'radial-gradient(circle at 35% 30%,#444,#161618 75%)', ptr:'#fff',
    get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); bpmDisp.textContent=D.S.bpm+' BPM'; } });
  const lRow = D.el('div','',left,'display:flex;gap:12px');
  D.knob(lRow, { k:'accAmt', label:'ACCENT', min:0, max:1, def:0.75, size:26, dot:capCol.red, ptr:'#fff', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(lRow, { k:'masterVol', label:'MASTER', min:0, max:1, def:0.85, size:26, dot:capCol.wht, ptr:'#222', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });

  const vrow = D.el('div','s8-voices',up);
  D.voices.forEach(v => {
    const col = D.el('div','s8-col',vrow);
    const hdr = D.el('div','s8-hdr',col); hdr.textContent = v.label;
    hdr.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = hdr;
    const kc = D.el('div','s8-kcol',col);
    v.knobs.forEach(([k, lbl, def]) => {
      D.knob(kc, { k, label:lbl, def, size:24, lblColor:'#d8d5ca', dot:v.cap, ptr:v.cap===capCol.wht?'#222':'#fff' });
    });
  });

  const low = D.el('div','s8-lower',panel);
  const stBtn = D.el('button','s8-start',low); stBtn.innerHTML = 'START<br>STOP';
  stBtn.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => stBtn.classList.toggle('on', D.S.playing));

  const seq = D.el('div','s8-seq',low);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','s8-step',seq);
    D.el('div','s8-led',st);
    const key = D.el('div','s8-key',st);
    key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'solar-8');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
