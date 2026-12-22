//TITLE: KRON-9 · 909-Style Rhythm Composer
/*CSS
#panel{width:1180px;background:linear-gradient(180deg,#e0ddd5,#d0cdc4 50%,#c4c1b7);border-radius:8px;border:3px solid #96938a;color:#222;overflow:hidden}
.k9-top{display:flex;align-items:baseline;justify-content:space-between;padding:12px 22px 8px;border-bottom:3px solid #d95d1e;background:linear-gradient(180deg,#e6e3db,#d8d5cc)}
.k9-logo{font-size:26px;font-weight:900;letter-spacing:.08em;color:#2b2b2e;font-style:italic}
.k9-logo span{color:#d95d1e}
.k9-sub{font-size:12px;font-weight:700;letter-spacing:.22em;color:#4a4a50}
.k9-voices{display:flex;gap:4px;padding:10px 14px 8px;background:#eceae3;border-bottom:2px solid #8c8a82}
.k9-col{flex:1;display:flex;flex-direction:column;align-items:center;border-right:1.5px solid #b5b2a8;padding:0 4px 4px;min-width:0}
.k9-col:last-child{border-right:none}
.k9-chdr{width:100%;text-align:center;font-size:9px;font-weight:800;letter-spacing:.05em;padding:3px 2px;background:#4b4c52;color:#f5f3ec;border-radius:2px;margin-bottom:6px;cursor:pointer;transition:background .1s}
.k9-chdr.sel{background:#d95d1e;color:#fff}
.k9-kgrid{display:grid;grid-template-columns:repeat(2,auto);gap:6px 5px;justify-content:center;align-items:start;flex:1}
.k9-kgrid.one{grid-template-columns:auto}
.k9-mid{display:flex;align-items:center;justify-content:space-between;padding:10px 18px;background:#dad7ce;border-bottom:2px solid #8c8a82;gap:14px}
.k9-led{background:#180707;color:#ff2a1a;font-family:ui-monospace,monospace;font-size:22px;font-weight:700;padding:4px 10px;border-radius:3px;border:2px solid #444;min-width:74px;text-align:right;text-shadow:0 0 8px #ff2a1a;letter-spacing:.08em}
.k9-btn{padding:8px 16px;font-size:11px;font-weight:800;letter-spacing:.08em;border-radius:3px;border:2px solid #555;background:#f0ede6;color:#222;cursor:pointer;box-shadow:0 2px 0 #777}
.k9-btn:active{transform:translateY(1px)}
.k9-btn.play.on{background:#d95d1e;color:#fff;border-color:#9b3908}
.k9-seqwrap{padding:10px 16px 14px;background:#3a3e47}
.k9-seqbar{display:grid;grid-template-columns:repeat(16,1fr);gap:6px}
.k9-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.k9-sled{width:9px;height:9px;border-radius:50%;background:#3a1010;border:1px solid #111}
.k9-step.active .k9-sled{background:#ff2e1a;box-shadow:0 0 8px #ff2e1a}
.k9-step.now .k9-sled{background:#ffea4a;box-shadow:0 0 10px #ffea4a}
.k9-skey{width:100%;height:42px;border-radius:3px;background:linear-gradient(180deg,#f5f2e8,#dbd7cc);border:1.5px solid #222;box-shadow:0 3px 0 #1c1e24;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:4px 2px;font-size:9px;font-weight:800;color:#333}
.k9-step:nth-child(4n+1) .k9-skey{border-top:4px solid #d95d1e}
.k9-step.active .k9-skey{background:linear-gradient(180deg,#fff7ed,#f3d9c6)}
.k9-step.now .k9-skey{outline:2px solid #ffea4a}
.k9-acc-dot{width:5px;height:5px;border-radius:50%;background:transparent}
.k9-step.acc .k9-acc-dot{background:#d95d1e}
.vutil{background:#26282e;color:#ddd}
CSS*/
(function(){
  D.voices = [
    { id:'bd', label:'BASS DRUM', gm:36, knobs:[['bd_tu','TUNE',0.42],['bd_lv','LEVEL',0.9],['bd_at','ATTACK',0.65],['bd_dc','DECAY',0.55]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.bd_lv,baseHz:expMap(D.P.bd_tu,38,74),startHz:expMap(D.P.bd_tu,175,320),pitchDec:0.042,decay:lerp(0.14,0.68,D.P.bd_dc),attack:D.P.bd_at,drive:0.22,clickHz:2800}); } },
    { id:'sd', label:'SNARE DRUM', gm:38, knobs:[['sd_tu','TUNE',0.5],['sd_lv','LEVEL',0.8],['sd_tn','TONE',0.55],['sd_sn','SNAPPY',0.75]],
      synth(ctx,dest,t,vel){ D.synth.snare(ctx,dest,t,{vel,level:D.P.sd_lv,toneHz:expMap(D.P.sd_tu,145,260),bodyDec:lerp(0.08,0.22,D.P.sd_tn),noiseDec:lerp(0.1,0.35,D.P.sd_tn),snappy:D.P.sd_sn,noiseHp:1200}); } },
    { id:'lt', label:'LOW TOM', gm:41, knobs:[['lt_tu','TUNE',0.4],['lt_lv','LEVEL',0.72],['lt_dc','DECAY',0.5]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.lt_lv,hz:expMap(D.P.lt_tu,65,115),decay:lerp(0.12,0.45,D.P.lt_dc)}); } },
    { id:'mt', label:'MID TOM', gm:45, knobs:[['mt_tu','TUNE',0.5],['mt_lv','LEVEL',0.7],['mt_dc','DECAY',0.45]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.mt_lv,hz:expMap(D.P.mt_tu,100,175),decay:lerp(0.1,0.38,D.P.mt_dc)}); } },
    { id:'ht', label:'HI TOM', gm:48, knobs:[['ht_tu','TUNE',0.55],['ht_lv','LEVEL',0.68],['ht_dc','DECAY',0.42]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.ht_lv,hz:expMap(D.P.ht_tu,155,265),decay:lerp(0.09,0.34,D.P.ht_dc)}); } },
    { id:'rs', label:'RIM SHOT', gm:37, knobs:[['rs_lv','LEVEL',0.7]],
      synth(ctx,dest,t,vel){ D.synth.rim(ctx,dest,t,{vel,level:D.P.rs_lv,hz:520}); } },
    { id:'cp', label:'HAND CLAP', gm:39, knobs:[['cp_lv','LEVEL',0.78]],
      synth(ctx,dest,t,vel){ D.synth.clap(ctx,dest,t,{vel,level:D.P.cp_lv,toneHz:1350,decay:0.25}); } },
    { id:'ch', label:'CLSD HAT', gm:42, knobs:[['hh_lv','LEVEL',0.72],['ch_dc','CH DEC',0.3]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.hh_lv,decay:lerp(0.025,0.14,D.P.ch_dc),open:false,hpHz:7800}); } },
    { id:'oh', label:'OPEN HAT', gm:46, knobs:[['oh_dc','OH DEC',0.55]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.hh_lv??0.72,decay:lerp(0.15,0.75,D.P.oh_dc),open:true,hpHz:7400}); } },
    { id:'cr', label:'CRASH', gm:49, knobs:[['cr_lv','LEVEL',0.55],['cr_tu','TUNE',0.5]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.cr_lv,tune:lerp(0.75,1.35,D.P.cr_tu),decay:0.9,ride:false}); } },
    { id:'rd', label:'RIDE', gm:51, knobs:[['rd_lv','LEVEL',0.55],['rd_tu','TUNE',0.55]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.rd_lv,tune:lerp(0.75,1.35,D.P.rd_tu),decay:0.65,ride:true}); } },
  ];

  D.presets = [
    { name:'Psytrance 909 Drive', bpm:145, swing:0.04, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], rd:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], rs:[0,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0] } },
    { name:'Warehouse Techno', bpm:136, swing:0.12, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], ch:[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], lt:[0,0,0,1,0,0,1,0,0,0,0,1,0,1,0,0], rd:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0] } },
    { name:'Full-On Rolling Hats', bpm:145, swing:0.0, acc:[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], ht:[0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0], mt:[0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0], cr:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] } },
    { name:'Acid Breakbeat', bpm:140, swing:0.15, acc:[1,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], ch:[1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,0], oh:[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','k9-top',panel);
  const logo = D.el('div','k9-logo',top); logo.innerHTML = 'KRON-<span>9</span>';
  const sub = D.el('div','k9-sub',top); sub.textContent = 'COMPUTER CONTROLLED RHYTHM COMPOSER';

  const vrow = D.el('div','k9-voices',panel);
  D.voices.forEach(v => {
    const col = D.el('div','k9-col',vrow);
    const hdr = D.el('div','k9-chdr',col); hdr.textContent = v.label;
    hdr.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = hdr;
    const grid = D.el('div','k9-kgrid' + (v.knobs.length === 1 ? ' one' : ''), col);
    v.knobs.forEach(([k, lbl, def]) => {
      D.knob(grid, { k, label:lbl, def, size:26, lblColor:'#333', body:'radial-gradient(circle at 35% 30%,#4e5058,#1f2024 72%)', dot:'#2a2b30', ptr:'#ff6a1a' });
    });
  });

  const mid = D.el('div','k9-mid',panel);
  const mLeft = D.el('div','',mid,'display:flex;align-items:center;gap:12px');
  const playBtn = D.el('button','k9-btn play',mLeft); playBtn.textContent = 'START / STOP';
  playBtn.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => playBtn.classList.toggle('on', D.S.playing));
  const led = D.el('div','k9-led',mLeft);
  D.refreshers.push(() => { led.textContent = Math.round(D.S.bpm).toString().padStart(3,' '); });
  D.knob(mLeft, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:40, lblColor:'#222', body:'radial-gradient(circle at 35% 30%,#4c4e56,#1b1c20 75%)', ptr:'#fff',
    get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); led.textContent=D.S.bpm; } });

  const mRight = D.el('div','',mid,'display:flex;align-items:center;gap:18px');
  D.knob(mRight, { k:'accAmt', label:'TOTAL ACCENT', min:0, max:1, def:0.7, size:32, lblColor:'#222', ptr:'#ff6a1a', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(mRight, { k:'masterVol', label:'VOLUME', min:0, max:1, def:0.85, size:36, lblColor:'#222', ptr:'#fff', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });

  const sw = D.el('div','k9-seqwrap',panel);
  const sbar = D.el('div','k9-seqbar',sw);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','k9-step',sbar);
    D.el('div','k9-sled',st);
    const key = D.el('div','k9-skey',st);
    const num = D.el('span','',key); num.textContent = i + 1;
    D.el('div','k9-acc-dot',key);
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'kron-9');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
