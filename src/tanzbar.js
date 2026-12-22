//TITLE: URSUS · Tanzbär-Style Raw Analog Drum Computer
/*CSS
#panel{width:1200px;background:#131417;border-radius:6px;border-left:18px solid #9a6226;border-right:18px solid #9a6226;border-top:3px solid #26282e;border-bottom:3px solid #26282e;color:#f0f0f2;overflow:hidden}
.ur-jacks{display:flex;align-items:center;justify-content:space-between;padding:7px 18px;background:#0e0f12;border-bottom:1.5px solid #30333a}
.ur-jrow{display:flex;gap:12px}
.ur-jack{width:16px;height:16px;border-radius:50%;background:radial-gradient(#060608 0 38%,#b8bcc2 42%,#6e737a 80%,#222);border:1.5px solid #444}
.ur-logo{font-size:20px;font-weight:900;letter-spacing:.18em;color:#f5f5f5}
.ur-logo span{color:#ff5722}
.ur-body{display:flex;flex-direction:column;gap:8px;padding:10px 14px;background:#16181c}
.ur-row{display:flex;gap:6px}
.ur-box{flex:1;border:1.5px solid #d0d3d8;border-radius:3px;padding:5px 6px 6px;background:#121316;display:flex;flex-direction:column;align-items:center;gap:5px}
.ur-bhdr{width:100%;text-align:center;font-size:9px;font-weight:900;letter-spacing:.08em;padding:2px 4px;background:#262930;color:#fff;border-radius:2px;cursor:pointer}
.ur-bhdr.sel{background:#ff5722;color:#fff}
.ur-knobs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.ur-bottom{display:flex;align-items:center;gap:10px;padding:10px 14px 14px;background:#101114;border-top:1.5px solid #3a3e46}
.ur-play{width:76px;height:40px;border-radius:3px;background:#22252b;border:1.5px solid #e0e0e0;color:#fff;font-size:10px;font-weight:900;cursor:pointer}
.ur-play.on{background:#ff5722;border-color:#ff8a65}
.ur-bpm{font-family:ui-monospace,monospace;font-size:14px;font-weight:800;color:#ff5722;min-width:60px;text-align:center}
.ur-seq{flex:1;display:grid;grid-template-columns:repeat(16,1fr);gap:5px}
.ur-step{display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}
.ur-led{width:7px;height:7px;border-radius:50%;background:#3a1010}
.ur-step.active .ur-led{background:#ff2e1a;box-shadow:0 0 8px #ff2e1a}
.ur-step.now .ur-led{background:#ffea00;box-shadow:0 0 9px #ffea00}
.ur-key{width:100%;height:30px;border-radius:3px;background:#25282e;border:1.5px solid #7a7e86;color:#ddd;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center}
.ur-step:nth-child(4n+1) .ur-key{border-color:#fff}
.ur-step.active .ur-key{background:#471c12;border-color:#ff5722;color:#fff}
.ur-step.now .ur-key{outline:2px solid #ffea00}
.ur-step.acc .ur-key{border-bottom:3px solid #ffab40}
.vutil{background:#0b0c0e}
CSS*/
(function(){
  D.voices = [
    { id:'bd1', label:'BD 1', gm:36, row:0, knobs:[['b1_at','ATT',0.6],['b1_dc','DEC',0.6],['b1_pt','PITCH',0.42],['b1_tn','TUNE',0.45],['b1_ns','NOISE',0.25],['b1_lv','LVL',0.94]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.b1_lv,baseHz:expMap(D.P.b1_tn,36,74),startHz:expMap(D.P.b1_pt,130,380),decay:lerp(0.14,0.88,D.P.b1_dc),attack:D.P.b1_at,drive:0.35+D.P.b1_ns*0.4}); } },
    { id:'bd2', label:'BD 2', gm:35, row:0, knobs:[['b2_dc','DEC',0.5],['b2_tn','TUNE',0.55],['b2_lv','LVL',0.78]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.b2_lv,baseHz:expMap(D.P.b2_tn,44,92),startHz:180,decay:lerp(0.12,0.75,D.P.b2_dc),attack:0.25,drive:0.3}); } },
    { id:'sd', label:'SD', gm:38, row:0, knobs:[['sd_tn','TUNE',0.5],['sd_dt','D-TUNE',0.45],['sd_sn','SNAPPY',0.8],['sd_dc','DEC',0.5],['sd_lv','LVL',0.82]],
      synth(ctx,dest,t,vel){ D.synth.snare(ctx,dest,t,{vel,level:D.P.sd_lv,toneHz:expMap(D.P.sd_tn,145,270),bodyDec:lerp(0.07,0.22,D.P.sd_dc),noiseDec:lerp(0.09,0.38,D.P.sd_dc),snappy:D.P.sd_sn}); } },
    { id:'rs', label:'RS', gm:37, row:0, knobs:[['rs_tn','TUNE',0.5],['rs_lv','LVL',0.72]],
      synth(ctx,dest,t,vel){ D.synth.rim(ctx,dest,t,{vel,level:D.P.rs_lv,hz:expMap(D.P.rs_tn,360,820)}); } },
    { id:'cy', label:'CY', gm:49, row:1, knobs:[['cy_tn','TUNE',0.5],['cy_dc','DEC',0.6],['cy_lv','LVL',0.6]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.cy_lv,tune:lerp(0.75,1.4,D.P.cy_tn),decay:lerp(0.25,1.1,D.P.cy_dc)}); } },
    { id:'oh', label:'OH', gm:46, row:1, knobs:[['oh_dc','DEC',0.55],['oh_lv','LVL',0.72]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.oh_lv,decay:lerp(0.16,0.75,D.P.oh_dc),open:true,hpHz:7400}); } },
    { id:'ch', label:'CH', gm:42, row:1, knobs:[['ch_dc','DEC',0.28],['ch_lv','LVL',0.74]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.ch_lv,decay:lerp(0.02,0.14,D.P.ch_dc),open:false,hpHz:8000}); } },
    { id:'cp', label:'CP', gm:39, row:1, knobs:[['cp_fl','FILT',0.55],['cp_dc','DEC',0.5],['cp_lv','LVL',0.8]],
      synth(ctx,dest,t,vel){ D.synth.clap(ctx,dest,t,{vel,level:D.P.cp_lv,toneHz:expMap(D.P.cp_fl,800,2200),decay:lerp(0.12,0.45,D.P.cp_dc)}); } },
    { id:'lt', label:'LT/LC', gm:41, row:1, knobs:[['lt_tn','TUNE',0.4],['lt_dc','DEC',0.5],['lt_lv','LVL',0.72]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.lt_lv,hz:expMap(D.P.lt_tn,60,120),decay:lerp(0.12,0.48,D.P.lt_dc)}); } },
    { id:'ht', label:'HT/HC', gm:48, row:1, knobs:[['ht_tn','TUNE',0.55],['ht_dc','DEC',0.45],['ht_lv','LVL',0.7]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.ht_lv,hz:expMap(D.P.ht_tn,135,270),decay:lerp(0.1,0.4,D.P.ht_dc)}); } },
  ];

  D.presets = [
    { name:'Raw Berlin Acid Techno', bpm:145, swing:0.06, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd1:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], bd2:[0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0] } },
    { name:'Dirty Dual-Kick Psy', bpm:145, swing:0.0, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd1:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], bd2:[0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], rs:[0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0], ht:[0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1] } },
    { name:'Industrial Grit', bpm:138, swing:0.1, acc:[1,0,0,1,0,0,1,0,1,0,0,1,0,0,1,0],
      pat:{ bd1:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], lt:[0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0], cy:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0] } },
  ];

  const panel = document.getElementById('panel');
  const jk = D.el('div','ur-jacks',panel);
  const jr = D.el('div','ur-jrow',jk); for(let i=0;i<14;i++) D.el('div','ur-jack',jr);
  D.el('div','ur-logo',jk).innerHTML = 'URSUS <span>ANALOG</span>';

  const body = D.el('div','ur-body',panel);
  const rows = [D.el('div','ur-row',body), D.el('div','ur-row',body)];
  D.voices.forEach(v => {
    const box = D.el('div','ur-box',rows[v.row]);
    const hdr = D.el('div','ur-bhdr',box); hdr.textContent = v.label;
    hdr.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = hdr;
    const kn = D.el('div','ur-knobs',box);
    v.knobs.forEach(([k,lbl,def]) => {
      D.knob(kn, { k, label:lbl, def, size:24, lblColor:'#e6e6ea', ptr:'#fff' });
    });
  });

  const bot = D.el('div','ur-bottom',panel);
  const play = D.el('button','ur-play',bot); play.textContent = 'START / STOP';
  play.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => play.classList.toggle('on', D.S.playing));
  const bpmR = D.el('div','ur-bpm',bot);
  D.refreshers.push(() => { bpmR.textContent = Math.round(D.S.bpm) + ' BPM'; });
  D.knob(bot, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:28, lblColor:'#ddd', ptr:'#ff5722', get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); bpmR.textContent=D.S.bpm+' BPM'; } });
  D.knob(bot, { k:'accAmt', label:'ACC', min:0, max:1, def:0.75, size:24, lblColor:'#ddd', ptr:'#ffab40', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(bot, { k:'masterVol', label:'MAIN', min:0, max:1, def:0.85, size:28, lblColor:'#ddd', ptr:'#fff', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });

  const seq = D.el('div','ur-seq',bot);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','ur-step',seq);
    D.el('div','ur-led',st);
    const key = D.el('div','ur-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'ursus');
  D.S.sel = 'bd1';
  D.loadPreset(0);
  D.fitPanel();
})();
