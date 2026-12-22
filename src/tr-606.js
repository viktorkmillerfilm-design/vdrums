//TITLE: SILVER-6 · 606-Style Compact Analog Drum Box
/*CSS
#panel{width:1060px;background:linear-gradient(180deg,#dfe3e7,#c5cbd0 50%,#b1b7bd);border-radius:8px;border:3px solid #7d838a;color:#1d1f22;overflow:hidden}
.s6-top{display:flex;align-items:center;justify-content:space-between;padding:10px 20px 8px;border-bottom:2px solid #91979e}
.s6-mix{display:flex;align-items:center;gap:14px;padding:6px 14px;background:rgba(255,255,255,.35);border-radius:4px;border:1px solid #9fa5ac}
.s6-mid{display:flex;align-items:center;justify-content:space-between;padding:12px 24px;border-bottom:3px solid #d9531e}
.s6-logo{font-size:24px;font-weight:900;letter-spacing:.08em;color:#1e2024}
.s6-logo span{color:#d9531e}
.s6-sub{font-size:10px;font-weight:700;letter-spacing:.15em;color:#444}
.s6-vbar{display:flex;gap:5px;padding:6px 16px;background:#303238;border-bottom:1px solid #4a4c54;justify-content:center}
.s6-vbtn{padding:4px 10px;font-size:10px;font-weight:800;border-radius:3px;border:1px solid #555;background:#1e2024;color:#ccc;cursor:pointer}
.s6-vbtn.sel{background:#d9531e;color:#fff;border-color:#ff7e42}
.s6-lower{display:flex;align-items:center;gap:12px;padding:12px 16px 16px;background:#23252a;border-top:2px solid #d9531e}
.s6-run{width:76px;height:52px;border-radius:4px;background:#444850;border:2px solid #111;color:#fff;font-size:10px;font-weight:800;cursor:pointer;box-shadow:0 3px 0 #111}
.s6-run.on{background:#d9531e}
.s6-seq{flex:1;display:grid;grid-template-columns:repeat(16,1fr);gap:5px}
.s6-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.s6-led{width:8px;height:8px;border-radius:50%;background:#3a1212;border:1px solid #111}
.s6-step.active .s6-led{background:#ff2a1a;box-shadow:0 0 8px #ff2a1a}
.s6-step.now .s6-led{background:#ffeb3b;box-shadow:0 0 9px #ffeb3b}
.s6-key{width:100%;height:44px;border-radius:2px;background:linear-gradient(180deg,#f2f2f0 0 65%,#d8d8d4 65% 100%);border:1.5px solid #111;box-shadow:0 3px 0 #111;display:flex;align-items:flex-end;justify-content:center;padding-bottom:3px;font-size:9px;font-weight:900;color:#222}
.s6-step:nth-child(4n+1) .s6-key{border-top:4px solid #d9531e}
.s6-step.now .s6-key{outline:2px solid #ffeb3b}
.s6-step.acc .s6-key{background:linear-gradient(180deg,#ffe0c4 0 65%,#f0b88a 65% 100%)}
.vutil{background:#181a1e;color:#ddd}
CSS*/
(function(){
  const silBody = 'radial-gradient(circle at 35% 30%,#f2f4f6,#9fa6ae 72%,#6a7078)';
  D.voices = [
    { id:'bd', label:'BASS DRUM', gm:36, knobs:[['bd_lv','BD',0.88]],
      synth(ctx,dest,t,vel){ D.synth.kick(ctx,dest,t,{vel,level:D.P.bd_lv,baseHz:52,startHz:185,pitchDec:0.036,decay:0.24,attack:0.45,drive:0.18}); } },
    { id:'sd', label:'SNARE DRUM', gm:38, knobs:[['sd_lv','SD',0.8]],
      synth(ctx,dest,t,vel){ D.synth.snare(ctx,dest,t,{vel,level:D.P.sd_lv,toneHz:215,bodyDec:0.09,noiseDec:0.16,snappy:0.82,noiseHp:1900}); } },
    { id:'lt', label:'LOW TOM', gm:41, knobs:[['lt_lv','LT',0.72]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.lt_lv,hz:96,decay:0.21,bend:1.55}); } },
    { id:'ht', label:'HI TOM', gm:48, knobs:[['ht_lv','HT',0.7]],
      synth(ctx,dest,t,vel){ D.synth.tom(ctx,dest,t,{vel,level:D.P.ht_lv,hz:180,decay:0.17,bend:1.5}); } },
    { id:'cy', label:'CYMBAL', gm:49, knobs:[['cy_lv','CY',0.58]],
      synth(ctx,dest,t,vel){ D.synth.cymbal(ctx,dest,t,{vel,level:D.P.cy_lv,tune:1.18,decay:0.75}); } },
    { id:'oh', label:'OPEN HAT', gm:46, knobs:[['hh_lv','OH/CH',0.75]],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.hh_lv,decay:0.32,open:true,hpHz:9200,baseMult:1.68}); } },
    { id:'ch', label:'CLSD HAT', gm:42, knobs:[],
      synth(ctx,dest,t,vel){ D.synth.hat(ctx,dest,t,{vel,level:D.P.hh_lv??0.75,decay:0.042,open:false,hpHz:9600,baseMult:1.68}); } },
  ];

  D.presets = [
    { name:'Acid 303+606 Companion', bpm:145, swing:0.06, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], lt:[0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0], ht:[0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1] } },
    { name:'Crispy 606 Techno', bpm:138, swing:0.1, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cy:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] } },
    { name:'Electro Tom Groove', bpm:132, swing:0.15, acc:[1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],
      pat:{ bd:[1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], lt:[0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0], ht:[0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','s6-top',panel);
  const tLbl = D.el('div','',top,'font-size:11px;font-weight:800;letter-spacing:.12em;color:#444'); tLbl.textContent = 'MIXER LEVELS';
  const mix = D.el('div','s6-mix',top);
  D.knob(mix, { k:'accAmt', label:'AC', min:0, max:1, def:0.75, size:26, lblColor:'#222', body:silBody, ptr:'#d9531e', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.voices.forEach(v => v.knobs.forEach(([k, lbl, def]) => {
    D.knob(mix, { k, label:lbl, def, size:26, lblColor:'#222', body:silBody, ptr:'#1d1f22' });
  }));

  const mid = D.el('div','s6-mid',panel);
  const mL = D.el('div','',mid,'display:flex;align-items:center;gap:22px');
  const bpmRead = D.el('div','',mL,'font-family:ui-monospace,monospace;font-size:15px;font-weight:800;color:#d9531e;min-width:68px');
  D.refreshers.push(() => { bpmRead.textContent = Math.round(D.S.bpm) + ' BPM'; });
  D.knob(mL, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:40, lblColor:'#222', body:silBody, ptr:'#111',
    get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); bpmRead.textContent=D.S.bpm+' BPM'; } });
  D.knob(mL, { k:'masterVol', label:'VOLUME', min:0, max:1, def:0.85, size:40, lblColor:'#222', body:silBody, ptr:'#111',
    get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });
  const brand = D.el('div','',mid,'text-align:right');
  brand.innerHTML = '<div class="s6-logo">SILVER-<span>6</span></div><div class="s6-sub">COMPACT ANALOG DRUM BOX</div>';

  const vbar = D.el('div','s6-vbar',panel);
  D.voices.forEach(v => {
    const b = D.el('button','s6-vbtn',vbar); b.textContent = v.label;
    b.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = b;
  });

  const low = D.el('div','s6-lower',panel);
  const run = D.el('button','s6-run',low); run.textContent = 'RUN / STOP';
  run.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => run.classList.toggle('on', D.S.playing));
  const seq = D.el('div','s6-seq',low);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','s6-step',seq);
    D.el('div','s6-led',st);
    const key = D.el('div','s6-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'silver-6');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
