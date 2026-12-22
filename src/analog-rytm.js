//TITLE: MONOLITH · Analog Rytm-Style 12-Pad Drum Computer
/*CSS
#panel{width:1160px;background:linear-gradient(180deg,#303338,#24262b);border-radius:6px;border:3px solid #181a1e;color:#e6e8ec;overflow:hidden}
.ar-top{display:flex;align-items:center;justify-content:space-between;padding:9px 18px;border-bottom:1.5px solid #444852;background:#222429}
.ar-logo{font-size:19px;font-weight:900;letter-spacing:.2em;color:#f0f2f5}
.ar-sub{font-size:10px;letter-spacing:.18em;color:#9aa0aa}
.ar-body{display:flex;gap:14px;padding:12px 16px;align-items:stretch}
.ar-pads{width:340px;flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px;background:#1c1e22;border-radius:5px;border:1.5px solid #3c4048}
.ar-pad{height:66px;border-radius:4px;background:linear-gradient(180deg,#40444c,#2c2f36);border:2px solid #525762;color:#d6dae2;font-size:11px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 2px 4px rgba(0,0,0,.5)}
.ar-pad span{font-size:8px;color:#8e95a0}
.ar-pad.sel{border-color:#ff5722;background:linear-gradient(180deg,#52362d,#36221c);color:#fff;box-shadow:0 0 12px rgba(255,87,34,.45)}
.ar-pad:active{transform:scale(.96)}
.ar-center{flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:10px}
.ar-screen{background:#090b0e;border:2px solid #484c56;border-radius:4px;padding:10px 14px;font-family:ui-monospace,monospace;color:#f2f6ff;min-height:112px;display:flex;flex-direction:column;justify-content:space-between}
.ar-scr-top{display:flex;justify-content:space-between;font-size:11px;color:#ff7043;border-bottom:1px solid #222832;padding-bottom:4px}
.ar-scr-vals{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:10px;color:#cfe2ff;padding-top:6px}
.ar-trans{display:flex;align-items:center;gap:10px}
.ar-tbtn{padding:8px 16px;border-radius:3px;border:1.5px solid #555;background:#1c1e22;color:#ddd;font-size:11px;font-weight:800;cursor:pointer}
.ar-tbtn.on{background:#e53935;color:#fff;border-color:#ff7961}
.ar-encs{width:340px;flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:10px 6px;padding:12px 10px;background:#1e2025;border-radius:5px;border:1.5px solid #3c4048;align-content:center}
.ar-seqwrap{padding:10px 16px 14px;background:#1d1f24;border-top:1.5px solid #383c44}
.ar-seq{display:grid;grid-template-columns:repeat(16,1fr);gap:6px}
.ar-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.ar-led{width:7px;height:7px;border-radius:50%;background:#3a1010}
.ar-step.active .ar-led{background:#ff3d00;box-shadow:0 0 8px #ff3d00}
.ar-step.now .ar-led{background:#ffea00;box-shadow:0 0 10px #ffea00}
.ar-key{width:100%;height:34px;border-radius:3px;background:#2a2d34;border:1.5px solid #4d525e;color:#bbb;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center}
.ar-step.active .ar-key{background:#3e2420;border-color:#ff5722;color:#fff}
.ar-step.now .ar-key{outline:2px solid #ffea00}
.ar-step.acc .ar-key{border-top:3px solid #ffab40}
.vutil{background:#14161a}
CSS*/
(function(){
  const padDefs = [
    ['bd','BD','HARD KICK',36],['sd','SD','ANALOG SN',38],['rs','RS','RIMSHOT',37],['cp','CP','HAND CLAP',39],
    ['bt','BT','BASS TOM',41],['lt','LT','LOW TOM',43],['mt','MT','MID TOM',45],['ht','HT','HI TOM',48],
    ['ch','CH','CLSD HAT',42],['oh','OH','OPEN HAT',46],['cy','CY','CYMBAL',49],['cb','CB','COWBELL',56],
  ];
  // Per-pad 8-parameter banks
  const banks = {};
  padDefs.forEach(([id]) => {
    banks[id] = { tun:0.48, dec:0.52, swp:0.5, col:0.5, drv:0.25, flt:0.75, res:0.2, lev:id==='bd'?0.92:0.76 };
  });
  D.voices = padDefs.map(([id,label,desc,gm]) => ({
    id, label, desc, gm,
    synth(ctx,dest,t,vel){
      const b = banks[id];
      if (id==='bd') D.synth.kick(ctx,dest,t,{vel,level:b.lev,baseHz:expMap(b.tun,36,78),startHz:expMap(b.swp,110,380),decay:lerp(0.14,0.85,b.dec),attack:b.col,drive:b.drv});
      else if (id==='sd') D.synth.snare(ctx,dest,t,{vel,level:b.lev,toneHz:expMap(b.tun,140,280),bodyDec:lerp(0.08,0.24,b.dec),noiseDec:lerp(0.1,0.4,b.dec),snappy:b.col,noiseLp:expMap(b.flt,2500,12000)});
      else if (id==='rs') D.synth.rim(ctx,dest,t,{vel,level:b.lev,hz:expMap(b.tun,350,800),decay:lerp(0.02,0.09,b.dec)});
      else if (id==='cp') D.synth.clap(ctx,dest,t,{vel,level:b.lev,toneHz:expMap(b.flt,700,2600),decay:lerp(0.12,0.5,b.dec)});
      else if (id==='bt'||id==='lt'||id==='mt'||id==='ht') {
        const base = id==='bt'?48:id==='lt'?72:id==='mt'?110:165;
        D.synth.tom(ctx,dest,t,{vel,level:b.lev,hz:base*lerp(0.65,1.5,b.tun),decay:lerp(0.12,0.55,b.dec),bend:lerp(1.15,2.2,b.swp)});
      }
      else if (id==='ch'||id==='oh') D.synth.hat(ctx,dest,t,{vel,level:b.lev,tune:lerp(0.7,1.4,b.tun),decay:id==='oh'?lerp(0.18,0.8,b.dec):lerp(0.02,0.14,b.dec),open:id==='oh',hpHz:expMap(b.flt,4500,11500)});
      else if (id==='cy') D.synth.cymbal(ctx,dest,t,{vel,level:b.lev,tune:lerp(0.7,1.4,b.tun),decay:lerp(0.3,1.2,b.dec)});
      else D.synth.cowbell(ctx,dest,t,{vel,level:b.lev,tune:lerp(0.7,1.4,b.tun),decay:lerp(0.1,0.45,b.dec)});
    }
  }));

  D.presets = [
    { name:'Overdriven Psy Rytm', bpm:145, swing:0.06, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], bt:[0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1] } },
    { name:'Industrial Swedish Techno', bpm:138, swing:0.1, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], cp:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], rs:[0,0,0,1,0,0,1,0,0,0,0,1,0,1,0,0], lt:[0,1,0,0,0,0,0,1,0,0,0,0,0,0,1,0], cy:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] } },
    { name:'Dark Tribal Toms', bpm:142, swing:0.12, acc:[1,0,0,1,0,0,1,0,1,0,0,1,0,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], bt:[0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0], lt:[0,0,0,1,0,0,1,0,0,0,0,1,0,0,0,0], mt:[0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0], ht:[0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','ar-top',panel);
  D.el('div','ar-logo',top).textContent = 'MONOLITH';
  D.el('div','ar-sub',top).textContent = '12-VOICE ANALOG DRUM COMPUTER';

  const body = D.el('div','ar-body',panel);
  const pads = D.el('div','ar-pads',body);
  D.voices.forEach(v => {
    const p = D.el('button','ar-pad',pads);
    p.innerHTML = v.label + '<span>' + v.desc + '</span>';
    p.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = p;
  });

  const center = D.el('div','ar-center',body);
  const scr = D.el('div','ar-screen',center);
  const sTop = D.el('div','ar-scr-top',scr);
  const sVals = D.el('div','ar-scr-vals',scr);
  function updScr() {
    const v = D.voices.find(x => x.id === D.S.sel) || D.voices[0];
    const b = banks[v.id];
    sTop.innerHTML = '<span>TRK: ' + v.label + ' (' + v.desc + ')</span><span>' + Math.round(D.S.bpm) + ' BPM</span>';
    sVals.innerHTML = [
      'TUN:' + Math.round(b.tun*100), 'DEC:' + Math.round(b.dec*100), 'SWP:' + Math.round(b.swp*100), 'COL:' + Math.round(b.col*100),
      'DRV:' + Math.round(b.drv*100), 'FLT:' + Math.round(b.flt*100), 'RES:' + Math.round(b.res*100), 'LEV:' + Math.round(b.lev*100)
    ].map(x => '<div>' + x + '</div>').join('');
  }
  D.refreshers.push(updScr);

  const trans = D.el('div','ar-trans',center);
  const playBtn = D.el('button','ar-tbtn',trans); playBtn.textContent = '▶ PLAY / STOP';
  playBtn.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => playBtn.classList.toggle('on', D.S.playing));
  D.knob(trans, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:30, lblColor:'#aaa', ptr:'#ff5722', get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); updScr(); } });
  D.knob(trans, { k:'accAmt', label:'ACCENT', min:0, max:1, def:0.7, size:26, lblColor:'#aaa', ptr:'#ffab40', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(trans, { k:'masterVol', label:'MAIN VOL', min:0, max:1, def:0.85, size:30, lblColor:'#aaa', ptr:'#fff', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });

  const encs = D.el('div','ar-encs',body);
  const encList = [['tun','TUNE'],['dec','DECAY'],['swp','SWEEP'],['col','COLOR'],['drv','OVERDRV'],['flt','FILTER'],['res','RESO'],['lev','LEVEL']];
  encList.forEach(([pk, lbl]) => {
    D.knob(encs, { k:'enc_'+pk, label:lbl, min:0, max:1, def:0.5, size:34, lblColor:'#cfd4de', ptr:'#ff7043',
      get:() => (banks[D.S.sel] || banks.bd)[pk],
      set:v => { (banks[D.S.sel] || banks.bd)[pk] = v; updScr(); } });
  });

  const sw = D.el('div','ar-seqwrap',panel);
  const seq = D.el('div','ar-seq',sw);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','ar-step',seq);
    D.el('div','ar-led',st);
    const key = D.el('div','ar-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'monolith');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
