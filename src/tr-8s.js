//TITLE: KINETIC-8 · TR-8S-Style Performance Drum Machine
/*CSS
#panel{width:1240px;background:#111216;border-radius:8px;border:3px solid #262830;color:#e6e8ee;overflow:hidden}
.k8-top{display:flex;align-items:center;justify-content:space-between;padding:8px 18px;border-bottom:2px solid #00e676;background:#0b0c0f}
.k8-logo{font-size:20px;font-weight:900;letter-spacing:.12em;color:#fff}
.k8-logo span{color:#00e676}
.k8-sub{font-size:10px;letter-spacing:.2em;color:#7e8490;font-weight:700}
.k8-main{display:flex;gap:10px;padding:10px 14px;background:#14151a}
.k8-strips{flex:1;display:grid;grid-template-columns:repeat(11,1fr);gap:4px}
.k8-ch{display:flex;flex-direction:column;align-items:center;gap:5px;padding:5px 2px 6px;background:#1a1c22;border:1px solid #272a33;border-radius:4px}
.k8-chbtn{width:92%;padding:3px 0;font-size:9px;font-weight:800;border-radius:2px;border:1px solid #353844;background:#242730;color:#cfd4de;cursor:pointer;text-align:center}
.k8-chbtn.sel{background:#00e676;color:#05140c;border-color:#5cffad}
.k8-right{width:175px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px;background:#181a20;border:1px solid #2a2d38;border-radius:4px}
.k8-oled{width:100%;background:#060c14;border:1.5px solid #2a3a4a;border-radius:3px;padding:6px 8px;font-family:ui-monospace,monospace;font-size:10px;color:#52e5ff;line-height:1.4}
.k8-led{background:#120505;color:#ff2a1f;font-family:ui-monospace,monospace;font-size:22px;font-weight:800;padding:3px 10px;border-radius:3px;border:1px solid #3a1a1a;text-shadow:0 0 8px #ff2a1f;width:100%;text-align:center}
.k8-tempo-ring{padding:5px;border-radius:50%;border:2.5px solid #00e676;box-shadow:0 0 12px rgba(0,230,118,.35)}
.k8-bottom{display:flex;align-items:center;gap:12px;padding:10px 14px 14px;background:#0d0e12;border-top:1px solid #252830}
.k8-play{width:78px;height:48px;border-radius:4px;background:#10291b;border:2px solid #00e676;color:#00e676;font-size:10px;font-weight:900;cursor:pointer;box-shadow:0 0 10px rgba(0,230,118,.25)}
.k8-play.on{background:#00e676;color:#04140a;box-shadow:0 0 16px rgba(0,230,118,.7)}
.k8-seq{flex:1;display:grid;grid-template-columns:repeat(16,1fr);gap:6px}
.k8-step{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.k8-key{width:100%;height:42px;border-radius:4px;border:1.5px solid #2c2f3a;background:#1b1d24;color:#888;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;transition:all .06s}
.k8-step:nth-child(-n+4).active .k8-key{background:#e53935;color:#fff;box-shadow:0 0 10px rgba(229,57,53,.7);border-color:#ff7961}
.k8-step:nth-child(n+5):nth-child(-n+8).active .k8-key{background:#fb8c00;color:#fff;box-shadow:0 0 10px rgba(251,140,0,.7);border-color:#ffbd45}
.k8-step:nth-child(n+9):nth-child(-n+12).active .k8-key{background:#fdd835;color:#111;box-shadow:0 0 10px rgba(253,216,53,.7);border-color:#ffff6b}
.k8-step:nth-child(n+13).active .k8-key{background:#e0f7fa;color:#111;box-shadow:0 0 10px rgba(128,222,234,.75);border-color:#fff}
.k8-step.now .k8-key{outline:2px solid #00e676;transform:translateY(-1px)}
.k8-step.acc .k8-key{border-bottom:4px solid #fff}
.vutil{background:#090a0d}
CSS*/
(function(){
  const cols = ['#ff3b30','#ff7020','#ffcc00','#a4e812','#00e676','#00e5ff','#2979ff','#651fff','#d500f9','#ff4081','#ff80ab'];
  const defs = [
    ['bd','BD',36,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.kick(ctx,dest,t,{vel,level:lv,baseHz:expMap(tu,38,76),startHz:expMap(tu,170,340),decay:lerp(0.14,0.8,dc),attack:ct,drive:ct*0.5})],
    ['sd','SD',38,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.snare(ctx,dest,t,{vel,level:lv,toneHz:expMap(tu,145,270),bodyDec:lerp(0.08,0.24,dc),noiseDec:lerp(0.1,0.38,dc),snappy:ct})],
    ['lt','LT',41,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.tom(ctx,dest,t,{vel,level:lv,hz:expMap(tu,60,120),decay:lerp(0.12,0.5,dc),bend:lerp(1.2,2.1,ct)})],
    ['mt','MT',45,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.tom(ctx,dest,t,{vel,level:lv,hz:expMap(tu,95,180),decay:lerp(0.1,0.42,dc),bend:lerp(1.2,2.0,ct)})],
    ['ht','HT',48,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.tom(ctx,dest,t,{vel,level:lv,hz:expMap(tu,150,280),decay:lerp(0.09,0.36,dc),bend:lerp(1.2,1.9,ct)})],
    ['rs','RS',37,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.rim(ctx,dest,t,{vel,level:lv,hz:expMap(tu,360,720),decay:lerp(0.02,0.08,dc)})],
    ['hc','HC',39,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.clap(ctx,dest,t,{vel,level:lv,toneHz:expMap(tu,850,2100),decay:lerp(0.12,0.45,dc)})],
    ['ch','CH',42,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.hat(ctx,dest,t,{vel,level:lv,tune:lerp(0.75,1.35,tu),decay:lerp(0.02,0.14,dc),open:false,hpHz:expMap(ct,5500,11000)})],
    ['oh','OH',46,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.hat(ctx,dest,t,{vel,level:lv,tune:lerp(0.75,1.35,tu),decay:lerp(0.16,0.75,dc),open:true,hpHz:expMap(ct,5000,10000)})],
    ['cc','CC',49,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.fmPerc(ctx,dest,t,{vel,level:lv,hz:expMap(tu,160,520),ratio:lerp(1.4,4.2,ct),modIdx:420,decay:lerp(0.1,0.55,dc)})],
    ['rc','RC',51,(ctx,dest,t,vel,tu,dc,ct,lv)=>D.synth.cymbal(ctx,dest,t,{vel,level:lv,tune:lerp(0.75,1.35,tu),decay:lerp(0.25,1.0,dc),ride:true})],
  ];
  D.voices = defs.map(([id,label,gm,fn],i) => ({
    id, label, gm, color:cols[i],
    synth(ctx,dest,t,vel){ fn(ctx,dest,t,vel, D.P[id+'_tu'], D.P[id+'_dc'], D.P[id+'_ct'], D.P[id+'_lv']); }
  }));

  D.presets = [
    { name:'Peak-Time Psy Performance', bpm:145, swing:0.05, acc:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], sd:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ch:[1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], hc:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], cc:[0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0], rc:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0] } },
    { name:'Berlin Techno Live', bpm:138, swing:0.1, acc:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], oh:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], ch:[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1], hc:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], lt:[0,0,0,1,0,0,1,0,0,0,0,1,0,1,0,0], rs:[0,1,0,0,0,0,0,1,0,0,0,0,0,0,1,0] } },
    { name:'FM Percussive Roller', bpm:145, swing:0.04, acc:[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1],
      pat:{ bd:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], cc:[1,0,1,0,0,1,0,1,1,0,1,0,0,1,0,1], ch:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], hc:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], ht:[0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0] } },
  ];

  const panel = document.getElementById('panel');
  const top = D.el('div','k8-top',panel);
  const logo = D.el('div','k8-logo',top); logo.innerHTML = 'KINETIC-<span>8</span>';
  const sub = D.el('div','k8-sub',top); sub.textContent = 'RHYTHM PERFORMER · ACB/FM ENGINE';

  const main = D.el('div','k8-main',panel);
  const strips = D.el('div','k8-strips',main);
  D.voices.forEach(v => {
    const ch = D.el('div','k8-ch',strips);
    D.knob(ch, { k:v.id+'_tu', label:'TUNE', def:0.48, size:24, lblColor:'#99a0ad', ptr:v.color });
    D.knob(ch, { k:v.id+'_dc', label:'DECAY', def:0.5, size:24, lblColor:'#99a0ad', ptr:v.color });
    D.knob(ch, { k:v.id+'_ct', label:'CTRL', def:0.55, size:24, lblColor:'#99a0ad', ptr:v.color });
    D.fader(ch, { k:v.id+'_lv', def:v.id==='bd'?0.9:0.75, height:86, color:v.color });
    const btn = D.el('button','k8-chbtn',ch); btn.textContent = v.label;
    btn.addEventListener('pointerdown', e => { e.preventDefault(); D.selectVoice(v.id, true); });
    D.voiceBtns[v.id] = btn;
  });

  const right = D.el('div','k8-right',main);
  const oled = D.el('div','k8-oled',right);
  const led = D.el('div','k8-led',right);
  D.refreshers.push(() => {
    oled.innerHTML = 'KIT: PSY-TECH 01<br>INST: ' + (D.S.accMode ? 'ACCENT' : D.S.sel.toUpperCase()) + '<br>SWING: ' + Math.round(D.S.swing*100) + '%';
    led.textContent = D.S.bpm.toFixed(1);
  });
  const tring = D.el('div','k8-tempo-ring',right);
  D.knob(tring, { k:'bpm', label:'', min:60, max:200, def:145, size:44, ptr:'#00e676',
    get:()=>D.S.bpm, set:v=>{ D.S.bpm=Math.round(v); led.textContent=D.S.bpm.toFixed(1); } });
  const rRow = D.el('div','',right,'display:flex;gap:14px');
  D.knob(rRow, { k:'accAmt', label:'ACCENT', min:0, max:1, def:0.7, size:26, lblColor:'#aaa', ptr:'#ff3b30', get:()=>D.S.accAmt, set:v=>{ D.S.accAmt=v; } });
  D.knob(rRow, { k:'masterVol', label:'MASTER', min:0, max:1, def:0.85, size:26, lblColor:'#aaa', ptr:'#00e676', get:()=>D.S.masterVol, set:v=>{ D.S.masterVol=v; if(D.master) D.master.gain.value=v; } });

  const bot = D.el('div','k8-bottom',panel);
  const play = D.el('button','k8-play',bot); play.textContent = 'START / STOP';
  play.addEventListener('click', D.togglePlay);
  D.refreshers.push(() => play.classList.toggle('on', D.S.playing));
  const seq = D.el('div','k8-seq',bot);
  for (let i = 0; i < 16; i++) {
    const st = D.el('div','k8-step',seq);
    const key = D.el('div','k8-key',st); key.textContent = i + 1;
    D.bindStepClick(st, i);
    D.stepEls.push(st);
  }

  D.addUtilBar(panel, 'kinetic-8');
  D.S.sel = 'bd';
  D.loadPreset(0);
  D.fitPanel();
})();
