//TITLE: THUNDER-X · XBase 999-Style Analog Drum Machine
/*CSS
#panel{width:1200px;background:#1c1a17;border-radius:6px;border-left:18px solid #7d4018;border-right:18px solid #7d4018;border-top:3px solid #2e2a24;border-bottom:3px solid #2e2a24;color:#f2ede2;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.85)}
.xb-top{display:flex;align-items:center;justify-content:space-between;padding:9px 18px;border-bottom:2px solid #e67e22;background:#151311}
.xb-logo{font-size:22px;font-weight:900;letter-spacing:.12em;color:#f5f0e4}
.xb-logo span{color:#e67e22}
.xb-sub{font-size:10px;letter-spacing:.2em;color:#e67e22;font-weight:700}
.xb-grid{display:flex;gap:12px;padding:10px 14px;background:#201d1a}
.xb-left{flex:1;display:flex;flex-direction:column;gap:8px}
.xb-row{display:flex;gap:6px;border-top:2px solid #e67e22;padding-top:6px}
.xb-sec{display:flex;flex-direction:column;gap:4px;padding:4px 8px;background:#181613;border:1px solid #35302a;border-radius:3px}
.xb-shdr{font-size:9px;font-weight:800;letter-spacing:.08em;color:#111;background:#e67e22;padding:2px 6px;border-radius:2px;cursor:pointer;text-align:center}
.xb-shdr.sel{background:#ffeb3b;color:#000}
.xb-knobs{display:flex;gap:7px;align-items:center;justify-content:center}
.xb-right{width:230px;flex:none;display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:8px;background:#171512;border:1.5px solid #3d362d;border-radius:4px}
.xb-lcd{background:#2d6e10;color:#d6ff8a;border:3px solid #111;border-radius:3px;padding:8px 10px;font-family:ui-monospace,monospace;font-size:11px;font-weight:700;line-height:1.45;box-shadow:inset 0 0 12px rgba(0,0,0,.55);text-shadow:0 0 5px rgba(170,255,60,.45)}
.xb-seqwrap{display:flex;align-items:center;gap:10px;padding:10px 14px 14px;background:#161411;border-top:2px solid #e67e22}
.xb-play{width:76px;height:48px;border-radius:3px;background:#2b2620;border:2px solid #e67e22;color:#e67e22;font-size:10px;font-weight:900;cursor:pointer}
.xb-play.on{background:#e67e22;color:#111}
.xb-seq{flex:1;display:grid;grid-template-columns:repeat(16,1fr);gap:5px}
.xb-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.xb-led{width:8px;height:8px;border-radius:50%;background:#3a1010}
.xb-step.active .xb-led{background:#ff2e1a;box-shadow:0 0 8px #ff2e1a}
.xb-step.now .xb-led{background:#9cff2e;box-shadow:0 0 10px #9cff2e}
.xb-key{width:100%;height:38px;border-radius:3px;background:linear-gradient(180deg,#e8dec8,#c7ba9c);border:1.5px solid #111;color:#1c1915;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 #000}
.xb-step:nth-child(4n+1) .xb-key{border-top:4px solid #e67e22}
.xb-step.active .xb-key{background:linear-gradient(180deg,#ffd180,#e69d35)}
.xb-step.now .xb-key{outline:2px solid #9cff2e}
.xb-step.acc .xb-key{border-bottom:3px solid #d50000}
.vutil{background:#12100e}
CSS*/
(function(){
  D.voices = [
    { id:'bd', label:'BASS DRUM', gm:36, row:0, knobs:[['bd_tu','TUNE',0.42],['bd_pt','PITCH',0.68],['bd_dc','DECAY',0.58],['bd_hm','HARM',0.35],['bd_pl','PULSE',0.6],['bd_lv','LEVEL',0.94]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.bd_lv,baseHz:expMap(D.P.bd_tu,36,78),startHz:expMap(D.P.bd_pt,120,420),pitchDec:0.048,decay:lerp(0.14,0.9,D.P.bd_dc),attack:D.P.bd_pl,drive:D.P.bd_hm*0.8,clickHz:2400}); } },
    { id:'sd', label:'SNARE DRUM', gm:38, row:0, knobs:[['sd_tu','TUNE',0.5],['sd_sn','SNAPPY',0.78],['sd_dc','DECAY',0.5],['sd_lv','LEVEL',0.8]],
      synth(ctx,dest,t,vel){ D.synth.snare(ctx,dest,t,{vel,level:D.P.sd_lv,toneHz:expMap(D.P.sd_tu,145,270),bodyDec:lerp(0.08,0.22,D.P.sd_dc),noiseDec:lerp(0.1,0.38,D.P.sd_dc),snappy:D.P.sd_sn}); } },
    { id:'lt', label:'LO TOM', gm:41, row:1, knobs:[['lt_tu','TUNE',0.42],['lt_dc','DECAY',0.5],['lt_lv','LEVEL',0.72]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.lt_lv,hz:expMap(D.P.lt_tu,60,120),decay:lerp(0.12,0.5,D.P.lt_dc)}); } },
    { id:'ht', label:'HI TOM', gm:48, row:1, knobs:[['ht_tu','TUNE',0.52],['ht_dc','DECAY',0.45],['ht_lv','LEVEL',0.7]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.ht_lv,hz:expMap(D.P.ht_tu,130,260),decay:lerp(0.1,0.4,D.P.ht_dc)}); } },
    { id:'ch', label:'CLSD HAT', gm:42, row:1, knobs:[['ch_tu','TUNE',0.5],['ch_dc','DECAY',0.28],['ch_lv','LEVEL',0.72]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.ch_lv,tune:lerp(0.75,1.4,D.P.ch_tu),decay:lerp(0.025,0.14,D.P.ch_dc),open:false,hpHz:7600}); } },
    { id:'oh', label:'OPEN HAT', gm:46, row:1, knobs:[['oh_dc','DECAY',0.55],['oh_lv','LEVEL',0.68]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.oh_lv,decay:lerp(0.18,0.75,D.P.oh_dc),open:true,hpHz:7200}); } },
    { id:'cp', label:'CLAP / RIM', gm:39, row:1, knobs:[['cp_lv','LEVEL',0.78]],
      synth(ctx,dest,t,vel){ D.synth.clap(ctx,dest,t,{vel,level:D.P.cp_lv,toneHz:1300,decay:0.26}); } },
    { id:'cr', label:'CRASH', gm:49, row:1, knobs:[['cr_lv','LEVEL',0.55]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.cr_lv,decay:0.95}); } },
  ];

  D.presets = [
    { name:'Hard Techno Fat Kick', bpm:145, swing:0.04, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], lt:[0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0] } },
    { name:'Psytrance Tuned Kick', bpm:145, swing:0.0, acc:[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ht:[0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0], cr:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] } },
    { name:'Schranz Warehouse', bpm:148, swing:0.06, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], sd:[0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,0], lt:[0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','xb-top',panel);
  D.el('div','xb-logo',top).innerHTML = 'THUNDER-<span>X</span>';
  D.el('div','xb-sub',top).textContent = 'ANALOG DRUM SYNTHESIZER · TUNABLE KICK ENGINE';

  const grid = D.el('div','xb-grid',panel);
  const left = D.el('div','xb-left',grid);
  const rows = [D.el('div','xb-row',left), D.el('div','xb-row',left)];
  D.voices.forEach(v => {
    const sec = D.el('div','xb-sec',rows[v.row]);
    const hdr = D.el('div','xb-shdr',sec); hdr.textContent = v.label;
    hdr.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = hdr;
    const kn = D.el('div','xb-knobs',sec);
    v.knobs.forEach(([k,lbl,def]) => {
      D.knob(kn, { k, label:lbl, def, size:26, lblColor:'#e8dec8', dot:'#e67e22', ptr:'#fff' });
    });
  });

  const right = D.el('div','xb-right',grid);
  const lcd = D.el('div','xb-lcd',right);
  D.refreshers.push(() => {
    lcd.innerHTML = 'PATT: ' + (D.S.presetIdx+1) + '  BPM:' + Math.round(D.S.bpm) + '<br>INST: ' + (D.S.accMode?'ACCENT':D.S.sel.toUpperCase()) + ' SW:' + Math.round(D.S.swing*100) + '%';
  });
  const rKnobs = D.el('div','',right,'display:flex;justify-content:space-around;align-items:center');
  D.knob(rKnobs, { k:'bpm', label:'DATA/TEMPO', min:60, max:200, def:145, size:38, lblColor:'#e67e22', dot:'#e67e22', ptr:'#fff', get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); D.refreshAll(); } });
  D.knob(rKnobs, { k:'accAmt', label:'ACCENT', min:0, max:1, def:0.75, size:28, lblColor:'#e8dec8', ptr:'#e67e22', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(rKnobs, { k:'masterVol', label:'MASTER', min:0, max:1, def:0.85, size:34, lblColor:'#e8dec8', ptr:'#fff', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });

  const sw = D.el('div','xb-seqwrap',panel);
  const play = D.el('button','xb-play',sw); play.textContent = 'START / STOP';
  play.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => play.classList.toggle('on', D.S.playing));
  const seq = D.el('div','xb-seq',sw);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','xb-step',seq);
    D.el('div','xb-led',st);
    const key = D.el('div','xb-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'thunder-x');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
