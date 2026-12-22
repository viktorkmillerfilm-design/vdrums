//TITLE: TITAN-16 · Machinedrum-Style Digital Drum Synth
/*CSS
#panel{width:1160px;background:linear-gradient(180deg,#d8dce0,#bcc2c9 50%,#adb4bc);border-radius:6px;border:3px solid #6e757e;color:#1b1e22;overflow:hidden}
.md-top{display:flex;align-items:center;justify-content:space-between;padding:8px 18px;border-bottom:2px solid #7c838c;background:linear-gradient(180deg,#e0e4e8,#c8ced4)}
.md-logo{font-size:20px;font-weight:900;letter-spacing:.18em;color:#1d2024}
.md-logo span{color:#c91818}
.md-sub{font-size:10px;font-weight:700;letter-spacing:.16em;color:#4a5058}
.md-body{display:flex;gap:14px;padding:12px 18px;align-items:stretch}
.md-left{width:150px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px;border:1.5px solid #8a919a;border-radius:4px;background:rgba(255,255,255,.25)}
.md-lcd{flex:1;background:linear-gradient(180deg,#d61e1e,#a81212);border:6px solid #181a1e;border-radius:4px;padding:10px 14px;font-family:ui-monospace,monospace;color:#1b0404;box-shadow:inset 0 0 18px rgba(0,0,0,.45);display:flex;flex-direction:column;justify-content:space-between;min-height:140px}
.md-lcd-hdr{display:flex;justify-content:space-between;font-size:12px;font-weight:900;border-bottom:1.5px solid rgba(25,0,0,.35);padding-bottom:4px}
.md-lcd-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:11px;font-weight:800;margin-top:6px}
.md-encs{width:340px;flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:10px 6px;padding:10px;border:1.5px solid #8a919a;border-radius:4px;background:rgba(0,0,0,.06);align-content:center}
.md-trks{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;padding:6px 18px;background:#b4bac2;border-top:1.5px solid #8a919a}
.md-tbtn{padding:5px 2px;font-size:9px;font-weight:800;border-radius:2px;border:1.5px solid #444;background:#e8ebee;color:#1c1e22;cursor:pointer}
.md-tbtn.sel{background:#c91818;color:#fff;border-color:#7a0808}
.md-seqwrap{padding:10px 18px 14px;background:#9ea5ae;border-top:1.5px solid #6f7680}
.md-seq{display:grid;grid-template-columns:repeat(16,1fr);gap:6px}
.md-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.md-led{width:8px;height:8px;border-radius:50%;background:#3d1212;border:1px solid #222}
.md-step.active .md-led{background:#ff1e1e;box-shadow:0 0 8px #ff1e1e}
.md-step.now .md-led{background:#ffea00;box-shadow:0 0 9px #ffea00}
.md-key{width:100%;height:34px;border-radius:2px;background:#222428;border:1.5px solid #111;color:#d6dce2;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 #111}
.md-step.active .md-key{background:#3a1414;color:#fff}
.md-step.now .md-key{outline:2px solid #ffea00}
.md-step.acc .md-key{border-top:3px solid #ff4d4d}
.md-play{width:100%;padding:8px 0;font-size:11px;font-weight:900;border-radius:3px;border:2px solid #222;background:#e8ebee;color:#111;cursor:pointer}
.md-play.on{background:#c91818;color:#fff}
.vutil{background:#23262b;color:#ddd}
CSS*/
(function(){
  const trks = [
    ['bd','TRX-BD',36],['sd','TRX-SD',38],['fm1','EFM-BD',41],['fm2','EFM-CP',39],
    ['fm3','EFM-HH',42],['fm4','EFM-CB',56],['e12','E12-RS',37],['tom','TRX-TM',45],
    ['ch','TRX-CH',42],['oh','TRX-OH',46],['cy','TRX-CY',49],['gl','PI-GL',48],
  ];
  const banks = {};
  trks.forEach(([id]) => {
    banks[id] = { ptch:0.48, dec:0.5, fm:0.45, mod:0.4, flt:0.75, srr:0.2, dst:0.25, vol:id==='bd'?0.92:0.74 };
  });
  D.voices = trks.map(([id,label,gm]) => ({
    id, label, gm,
    synth(ctx,dest,t,vel){
      const b = banks[id];
      if (id==='bd') D.synth.kick(ctx,dest,t,{vel,level:b.vol,baseHz:expMap(b.ptch,38,85),startHz:expMap(b.mod,150,420),decay:lerp(0.12,0.7,b.dec),attack:b.fm,drive:b.dst+b.srr*0.4});
      else if (id==='sd') D.synth.snare(ctx,dest,t,{vel,level:b.vol,toneHz:expMap(b.ptch,150,320),bodyDec:lerp(0.06,0.22,b.dec),noiseDec:lerp(0.08,0.34,b.dec),snappy:b.fm,noiseHp:expMap(b.flt,800,3200)});
      else if (id==='fm1'||id==='fm2'||id==='fm3'||id==='fm4'||id==='gl') {
        const base = id==='fm1'?85:id==='fm2'?260:id==='fm3'?920:id==='fm4'?540:380;
        D.synth.fmPerc(ctx,dest,t,{vel,level:b.vol,hz:base*lerp(0.5,2.0,b.ptch),ratio:lerp(1.1,5.3,b.fm),modIdx:lerp(40,900,b.mod),decay:lerp(0.05,0.48,b.dec),modWave:b.srr>0.5?'square':'sine'});
      }
      else if (id==='e12') D.synth.rim(ctx,dest,t,{vel,level:b.vol,hz:expMap(b.ptch,400,1100),decay:lerp(0.02,0.09,b.dec)});
      else if (id==='tom') D.synth.tom(ctx,dest,t,{vel,level:b.vol,hz:expMap(b.ptch,65,240),decay:lerp(0.1,0.45,b.dec),bend:lerp(1.2,2.4,b.mod)});
      else if (id==='ch'||id==='oh') D.synth.hat(ctx,dest,t,{vel,level:b.vol,tune:lerp(0.7,1.6,b.ptch),decay:id==='oh'?lerp(0.15,0.7,b.dec):lerp(0.02,0.12,b.dec),open:id==='oh',hpHz:expMap(b.flt,5000,11500)});
      else D.synth.cymbal(ctx,dest,t,{vel,level:b.vol,tune:lerp(0.7,1.5,b.ptch),decay:lerp(0.25,1.0,b.dec)});
    }
  }));

  D.presets = [
    { name:'Glitch FM Psytrance', bpm:145, swing:0.04, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], fm2:[0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0], gl:[0,1,0,0,0,0,1,0,0,0,0,1,0,0,0,1] } },
    { name:'Minimal Digital Techno', bpm:136, swing:0.12, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], fm1:[0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,0], fm3:[1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,0], e12:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0] } },
    { name:'Metallic FM Break', bpm:142, swing:0.08, acc:[1,0,0,1,0,0,1,0,1,0,0,1,0,0,1,0],
      pat:{ bd:[1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], fm4:[1,0,0,1,0,1,0,0,1,0,1,0,0,1,0,1], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], cy:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','md-top',panel);
  D.el('div','md-logo',top).innerHTML = 'TITAN-<span>16</span>';
  D.el('div','md-sub',top).textContent = '16-TRACK DIGITAL DRUM SYNTHESIZER';

  const body = D.el('div','md-body',panel);
  const left = D.el('div','md-left',body);
  D.knob(left, { k:'bpm', label:'TEMPO', min:60, max:200, def:145, size:48, lblColor:'#222', ptr:'#fff', get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); updLcd(); } });
  const lRow = D.el('div','',left,'display:flex;gap:10px');
  D.knob(lRow, { k:'accAmt', label:'ACC', min:0, max:1, def:0.7, size:24, lblColor:'#222', ptr:'#c91818', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(lRow, { k:'masterVol', label:'VOL', min:0, max:1, def:0.85, size:24, lblColor:'#222', ptr:'#fff', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });
  const playBtn = D.el('button','md-play',left); playBtn.textContent = 'PLAY / STOP';
  playBtn.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => playBtn.classList.toggle('on', D.S.playing));

  const lcd = D.el('div','md-lcd',body);
  const lHdr = D.el('div','md-lcd-hdr',lcd);
  const lGrid = D.el('div','md-lcd-grid',lcd);
  function updLcd() {
    const v = D.voices.find(x => x.id === D.S.sel) || D.voices[0];
    const b = banks[v.id];
    lHdr.innerHTML = '<span>M1: ' + v.label + '</span><span>' + Math.round(D.S.bpm) + '.0 BPM</span>';
    lGrid.innerHTML = [
      'PTCH ' + Math.round(b.ptch*127), 'DEC ' + Math.round(b.dec*127), 'FM ' + Math.round(b.fm*127), 'MOD ' + Math.round(b.mod*127),
      'FILT ' + Math.round(b.flt*127), 'SRR ' + Math.round(b.srr*127), 'DIST ' + Math.round(b.dst*127), 'VOL ' + Math.round(b.vol*127)
    ].map(x => '<div>' + x + '</div>').join('');
  }
  D.refreshers.push(updLcd);

  const encs = D.el('div','md-encs',body);
  [['ptch','PTCH'],['dec','DEC'],['fm','FM'],['mod','MOD'],['flt','FILT'],['srr','SRR'],['dst','DIST'],['vol','VOL']].forEach(([pk,lbl]) => {
    D.knob(encs, { k:'md_'+pk, label:lbl, min:0, max:1, def:0.5, size:32, lblColor:'#222', ptr:'#fff',
      get:()=>(banks[D.S.sel]||banks.bd)[pk], set:v=>{ (banks[D.S.sel]||banks.bd)[pk]=v; updLcd(); } });
  });

  const tbar = D.el('div','md-trks',panel);
  D.voices.forEach(v => {
    const b = D.el('button','md-tbtn',tbar); b.textContent = v.label;
    b.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = b;
  });

  const sw = D.el('div','md-seqwrap',panel);
  const seq = D.el('div','md-seq',sw);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','md-step',seq);
    D.el('div','md-led',st);
    const key = D.el('div','md-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'titan-16');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
