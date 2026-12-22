//TITLE: RAK-8 · DRM1-Style 8-Channel Analog Drum Synth
/*CSS
#panel{width:1220px;background:linear-gradient(180deg,#eef0f2,#dfe2e6);border-radius:6px;border:3px solid #9da3aa;color:#1e2024;overflow:hidden}
.rk-rack{display:flex;padding:10px 14px 8px;gap:10px}
.rk-ears{width:18px;flex:none;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:12px 0}
.rk-hole{width:10px;height:14px;border-radius:5px;background:#222;border:1.5px solid #888;box-shadow:inset 0 1px 3px #000}
.rk-rows{flex:1;display:flex;flex-direction:column;gap:4px}
.rk-row{display:flex;align-items:center;gap:6px;padding:3px 8px;border-bottom:1px solid #c2c6cc;background:rgba(255,255,255,.35);border-radius:3px}
.rk-row:last-child{border-bottom:none}
.rk-trig{width:64px;flex:none;padding:6px 4px;border-radius:3px;border:1.5px solid #555;background:#d0d4d9;color:#1c1e22;font-size:9px;font-weight:900;cursor:pointer;text-align:center}
.rk-trig.sel{background:#d9481e;color:#fff;border-color:#8a2408}
.rk-knobs{flex:1;display:flex;align-items:center;justify-content:space-between;gap:4px}
.rk-right{width:155px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:10px 8px;border-left:2px solid #b5bac0;background:rgba(255,255,255,.25)}
.rk-logo{font-size:24px;font-weight:900;letter-spacing:.12em;color:#222;text-align:center}
.rk-logo span{color:#d9481e}
.rk-sub{font-size:8.5px;font-weight:800;letter-spacing:.14em;color:#555;text-align:center}
.rk-bpm{font-family:ui-monospace,monospace;font-size:16px;font-weight:800;color:#d9481e;background:#fff;padding:3px 10px;border-radius:3px;border:1px solid #bbb}
.rk-play{width:100%;padding:9px 0;border-radius:4px;border:2px solid #333;background:#2b2e34;color:#fff;font-size:11px;font-weight:800;cursor:pointer}
.rk-play.on{background:#d9481e;border-color:#8a2408}
.rk-seqwrap{padding:8px 18px 10px;background:#25282e;border-top:2px solid #8a9098}
.rk-seq{display:grid;grid-template-columns:repeat(16,1fr);gap:5px}
.rk-step{display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}
.rk-led{width:7px;height:7px;border-radius:50%;background:#3a1010}
.rk-step.active .rk-led{background:#ff3b1f;box-shadow:0 0 7px #ff3b1f}
.rk-step.now .rk-led{background:#ffea00;box-shadow:0 0 9px #ffea00}
.rk-key{width:100%;height:26px;border-radius:2px;background:#dfe3e8;border:1px solid #111;color:#222;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center}
.rk-step:nth-child(4n+1) .rk-key{border-top:3px solid #d9481e}
.rk-step.active .rk-key{background:#ffd5c2}
.rk-step.now .rk-key{outline:2px solid #ffea00}
.rk-step.acc .rk-key{border-bottom:3px solid #d9481e}
.vutil{background:#1a1c20;color:#ddd}
CSS*/
(function(){
  const capG = '#8e949c', capO = '#d9531e', capD = '#343840';
  D.voices = [
    { id:'bd', label:'KICK', gm:36, knobs:[['bd_dc','DECAY',0.55,capG],['bd_pt','PITCH',0.42,capG],['bd_bn','BEND',0.62,capG],['bd_tm','TIME',0.45,capG],['bd_wv','WAVE',0.2,capG],['bd_at','ATTACK',0.55,capD],['bd_lv','VOLUME',0.92,capO]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.bd_lv,baseHz:expMap(D.P.bd_pt,35,82),startHz:expMap(D.P.bd_bn,100,400),pitchDec:lerp(0.02,0.09,D.P.bd_tm),decay:lerp(0.14,0.9,D.P.bd_dc),attack:D.P.bd_at,drive:D.P.bd_wv*0.75}); } },
    { id:'d1', label:'DRUM 1', gm:41, knobs:[['d1_dc','DECAY',0.5,capG],['d1_pt','PITCH',0.42,capG],['d1_bn','BEND',0.5,capG],['d1_fm','FM INT',0.35,capG],['d1_fq','FM FRQ',0.45,capG],['d1_at','ATTACK',0.4,capD],['d1_lv','VOLUME',0.76,capO]],
      synth(ctx,dest,t,vel){ D.synth.fmPerc(ctx,dest,t,{vel,level:D.P.d1_lv,hz:expMap(D.P.d1_pt,55,190),ratio:lerp(1.0,4.5,D.P.d1_fq),modIdx:D.P.d1_fm*550,decay:lerp(0.08,0.6,D.P.d1_dc),bend:lerp(1.0,2.2,D.P.d1_bn)}); } },
    { id:'d2', label:'DRUM 2', gm:45, knobs:[['d2_dc','DECAY',0.45,capG],['d2_pt','PITCH',0.55,capG],['d2_bn','BEND',0.48,capG],['d2_fm','FM INT',0.4,capG],['d2_fq','FM FRQ',0.55,capG],['d2_at','ATTACK',0.4,capD],['d2_lv','VOLUME',0.74,capO]],
      synth(ctx,dest,t,vel){ D.synth.fmPerc(ctx,dest,t,{vel,level:D.P.d2_lv,hz:expMap(D.P.d2_pt,95,320),ratio:lerp(1.2,5.0,D.P.d2_fq),modIdx:D.P.d2_fm*600,decay:lerp(0.08,0.55,D.P.d2_dc),bend:lerp(1.0,2.0,D.P.d2_bn)}); } },
    { id:'mu', label:'MULTI', gm:56, knobs:[['mu_dc','DECAY',0.42,capG],['mu_p1','PITCH 1',0.5,capG],['mu_p2','PITCH 2',0.6,capG],['mu_bn','BEND',0.35,capG],['mu_hp','HIPASS',0.45,capG],['mu_at','ATTACK',0.5,capD],['mu_lv','VOLUME',0.72,capO]],
      synth(ctx,dest,t,vel){ D.synth.fmPerc(ctx,dest,t,{vel,level:D.P.mu_lv,hz:expMap(D.P.mu_p1,180,680),ratio:lerp(1.3,3.9,D.P.mu_p2),modIdx:380,decay:lerp(0.06,0.48,D.P.mu_dc),modWave:'square'}); } },
    { id:'sd', label:'SNARE', gm:38, knobs:[['sd_dc','DECAY',0.5,capG],['sd_rs','RESO',0.5,capG],['sd_ns','NOISE',0.78,capG],['sd_hp','HP',0.45,capG],['sd_at','ATTACK',0.5,capG],['sd_fl','FILTER',0.65,capD],['sd_lv','VOLUME',0.82,capO]],
      synth(ctx,dest,t,vel){ D.synth.snare(ctx,dest,t,{vel,level:D.P.sd_lv,toneHz:expMap(D.P.sd_rs,140,280),bodyDec:lerp(0.07,0.24,D.P.sd_dc),noiseDec:lerp(0.09,0.38,D.P.sd_dc),snappy:D.P.sd_ns,noiseHp:expMap(D.P.sd_hp,600,3200),noiseLp:expMap(D.P.sd_fl,2500,12000)}); } },
    { id:'h1', label:'HI-HAT 1', gm:42, knobs:[['h1_dc','DECAY',0.25,capG],['h1_fl','FILTER',0.65,capG],['h1_pt','PITCH',0.5,capG],['h1_bn','BEND',0.3,capG],['h1_mx','MIX',0.6,capG],['h1_at','ATTACK',0.5,capD],['h1_lv','VOLUME',0.72,capO]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.h1_lv,tune:lerp(0.7,1.45,D.P.h1_pt),decay:lerp(0.025,0.16,D.P.h1_dc),open:false,hpHz:expMap(D.P.h1_fl,4500,11500)}); } },
    { id:'h2', label:'HI-HAT 2', gm:46, knobs:[['h2_dc','DECAY',0.55,capG],['h2_fl','FILTER',0.6,capG],['h2_pt','PITCH',0.52,capG],['h2_bn','BEND',0.3,capG],['h2_mx','MIX',0.6,capG],['h2_at','ATTACK',0.5,capD],['h2_lv','VOLUME',0.7,capO]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.h2_lv,tune:lerp(0.7,1.45,D.P.h2_pt),decay:lerp(0.16,0.78,D.P.h2_dc),open:true,hpHz:expMap(D.P.h2_fl,4500,11000)}); } },
    { id:'cp', label:'CLAP', gm:39, knobs:[['cp_dc','DECAY',0.5,capG],['cp_fl','FILTER',0.55,capG],['cp_cl','CLAP',0.6,capG],['cp_rv','REVERB',0.45,capG],['cp_ns','NOISE',0.7,capG],['cp_at','ATTACK',0.5,capD],['cp_lv','VOLUME',0.8,capO]],
      synth(ctx,dest,t,vel){ D.synth.clap(ctx,dest,t,{vel,level:D.P.cp_lv,toneHz:expMap(D.P.cp_fl,750,2400),decay:lerp(0.12,0.5,D.P.cp_dc)}); } },
  ];

  D.presets = [
    { name:'Punchy Analog Psy Kick', bpm:145, swing:0.04, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], h1:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], h2:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], mu:[0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,1] } },
    { name:'Modular Techno FM', bpm:138, swing:0.1, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], d1:[0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,0], d2:[0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,1], h1:[1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1], h2:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0] } },
    { name:'Deep Analog Poly-Perc', bpm:142, swing:0.12, acc:[1,0,0,1,0,0,1,0,1,0,0,1,0,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], d1:[0,0,0,1,0,0,1,0,0,0,0,1,0,1,0,0], mu:[1,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0], h1:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1] } },
  ];

  const panel = document.getElementById('panel');
  const rack = D.el('div','rk-rack',panel);
  const eL = D.el('div','rk-ears',rack); for(let i=0;i<4;i++) D.el('div','rk-hole',eL);

  const rows = D.el('div','rk-rows',rack);
  D.voices.forEach(v => {
    const row = D.el('div','rk-row',rows);
    const trig = D.el('button','rk-trig',row); trig.textContent = v.label;
    trig.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = trig;
    const kn = D.el('div','rk-knobs',row);
    v.knobs.forEach(([k,lbl,def,cap]) => {
      D.knob(kn, { k, label:lbl, def, size:22, lblColor:'#333', dot:cap, ptr:'#fff' });
    });
  });

  const right = D.el('div','rk-right',rack);
  const head = D.el('div','',right);
  head.innerHTML = '<div class="rk-logo">RAK-<span>8</span></div><div class="rk-sub">ANALOG DRUM SYNTHESIZER</div>';
  const bpmDisp = D.el('div','rk-bpm',right);
  D.refreshers.push(() => { bpmDisp.textContent = Math.round(D.S.bpm) + ' BPM'; });
  D.knob(right, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:36, lblColor:'#222', dot:capD, ptr:'#fff', get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); bpmDisp.textContent=D.S.bpm+' BPM'; } });
  D.knob(right, { k:'accAmt', label:'ACCENT', min:0, max:1, def:0.7, size:28, lblColor:'#222', dot:capO, ptr:'#fff', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(right, { k:'masterVol', label:'MASTER', min:0, max:1, def:0.85, size:36, lblColor:'#222', dot:capO, ptr:'#fff', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });
  const play = D.el('button','rk-play',right); play.textContent = 'START / STOP';
  play.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => play.classList.toggle('on', D.S.playing));

  const eR = D.el('div','rk-ears',rack); for(let i=0;i<4;i++) D.el('div','rk-hole',eR);

  const sw = D.el('div','rk-seqwrap',panel);
  const seq = D.el('div','rk-seq',sw);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','rk-step',seq);
    D.el('div','rk-led',st);
    const key = D.el('div','rk-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'rak-8');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
