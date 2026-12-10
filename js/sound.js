/* Quiet Kitchen sounds, made with Web Audio (no sound files): a slow marimba waltz that makes itself up as
   it goes, soft kitchen sounds (a sizzling comal, a bubbling pot, the oven) and gentle effects for each gesture.
   All written for this game. Needs a global SO = {sfx, music, amb, vol, mute}. */
const SND=(()=>{
  let ac=null,master,fx,mus,amb,noise,white,timer=null,nextT=0,beat=0,ambKind=null,ambNodes=[],loops={},duckG=null;
  const m2f=m=>440*Math.pow(2,(m-69)/12);
  const on=()=>ac&&!SO.mute,fxOn=()=>on()&&SO.sfx!==false;
  // F major pentatonic: F G A C D, so the melody never clashes
  const PENTA=[65,67,69,72,74,77,79,81,84,86];
  const CHORDS=[[41,57,60,65],[36,55,60,64],[38,57,62,65],[34,58,62,65],[41,57,60,65],[38,57,62,65],[34,58,62,65],[36,55,60,64]]; // F C Dm Bb F Dm Bb C
  function init(){
    if(ac){if(ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{ac=new AC()}catch(e){return}
    master=ac.createGain();master.gain.value=vol();const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;master.connect(lim);lim.connect(ac.destination);
    const verb=ac.createConvolver();verb.buffer=room(1.8);const wet=ac.createGain();wet.gain.value=.22;verb.connect(wet);wet.connect(master);
    fx=ac.createGain();fx.gain.value=.85;fx.connect(master);fx.connect(verb);
    duckG=ac.createGain();duckG.gain.value=1;duckG.connect(master);duckG.connect(verb);
    mus=ac.createGain();mus.gain.value=0;mus.connect(duckG);
    amb=ac.createGain();amb.gain.value=0;amb.connect(master);
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let d=noise.getChannelData(0),b=0;for(let i=0;i<d.length;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.5}
    white=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);d=white.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    apply();
  }
  function room(sec){const n=ac.sampleRate*sec,buf=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}return buf}
  const vol=()=>SO.mute?0:.15+.85*(SO.vol==null?.6:SO.vol);
  const now=()=>ac.currentTime;
  function tone(f,t,dur,type,v,dest,att=.005,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||fx);o.start(t);o.stop(t+dur+.05)}
  /* a wooden marimba bar: a warm tone, a quick bright overtone and a soft mallet tap */
  function marimba(f,t,v,dest){tone(f,t,.9,'sine',v,dest,.003);tone(f*3.98,t,.09,'sine',v*.35,dest,.002);tone(f*9.2,t,.03,'sine',v*.08,dest,.001)}
  function burst(t,dur,freq,q,v,type='bandpass',buf){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=buf||white;f.type=type;f.frequency.value=freq;f.Q.value=q;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(g);g.connect(fx);n.start(t,Math.random());n.stop(t+dur+.05)}

  /* ---------- the waltz ---------- */
  let mel=4;
  function sched(){
    if(!ac)return;const bt=60/84;
    while(nextT<now()+1){
      const t=nextT,bar=Math.floor(beat/3),pos=beat%3,ch=CHORDS[bar%CHORDS.length],R=Math.random;
      if(pos===0){marimba(m2f(ch[0]),t,.09,mus);if(R()<.8){mel=Math.max(0,Math.min(PENTA.length-1,mel+[-2,-1,0,1,1,2][Math.floor(R()*6)]));marimba(m2f(PENTA[mel]),t+.01,.06,mus)}}
      else{marimba(m2f(ch[1]),t,.035,mus);marimba(m2f(ch[2]),t+.012,.03,mus);if(pos===1&&R()<.35){mel=Math.max(0,Math.min(PENTA.length-1,mel+[-1,1][Math.floor(R()*2)]));marimba(m2f(PENTA[mel]),t+bt/2,.045,mus)}
        if(pos===2&&bar%4===3&&R()<.6)marimba(m2f(PENTA[Math.min(PENTA.length-1,mel+2)]),t+bt/2,.04,mus)}
      nextT+=bt;beat++;
    }
  }
  function music(){if(!ac)return;const want=on()&&SO.music!==false;mus.gain.setTargetAtTime(want?.8:0,now(),.6);
    if(want&&!timer){nextT=Math.max(nextT,now()+.1);timer=setInterval(sched,300);sched()}if(!want&&timer){clearInterval(timer);timer=null}}

  /* ---------- kitchen sounds ---------- */
  function stopAmb(){for(const n of ambNodes){try{n.stop()}catch(e){}}ambNodes=[]}
  function ambient(kind){
    if(!ac){ambKind=kind;return}
    const want=on()&&SO.amb!==false?kind:null;
    if(want===ambKind&&ambNodes.length){amb.gain.setTargetAtTime(want?.5:0,now(),.4);return}
    ambKind=kind;amb.gain.setTargetAtTime(0,now(),.15);const old=ambNodes;ambNodes=[];setTimeout(()=>{for(const n of old){try{n.stop()}catch(e){}}},700);
    if(!want)return;
    const src=ac.createBufferSource();src.loop=true;const g=ac.createGain();
    if(want==='sizzle'){src.buffer=white;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=3500;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=13;lg.gain.value=.05;lfo.connect(lg);lg.connect(g.gain);g.gain.value=.08;src.connect(hp);hp.connect(g);lfo.start();ambNodes.push(lfo)}
    else if(want==='bubble'){src.buffer=noise;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;g.gain.value=.35;src.connect(lp);lp.connect(g);
      const pop=()=>{if(ambKind!=='bubble'||!ac)return;const t=now();tone(180+Math.random()*260,t,.08,'sine',.035,amb,.004,500+Math.random()*400);setTimeout(pop,140+Math.random()*420)};setTimeout(pop,200)}
    else if(want==='oven'){src.buffer=noise;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=160;g.gain.value=.5;src.connect(lp);lp.connect(g)}
    g.connect(amb);src.start();ambNodes.push(src);amb.gain.setTargetAtTime(.5,now()+.2,.5);
  }
  /* a sound that keeps going while you hold (blender, pouring) */
  function loop(name,onNow){
    if(!ac||!fxOn()){if(loops[name]){try{loops[name].stop()}catch(e){}loops[name]=null}return}
    if(onNow&&!loops[name]){const s=ac.createBufferSource();s.loop=true;const f=ac.createBiquadFilter(),g=ac.createGain();
      if(name==='blend'){s.buffer=noise;f.type='bandpass';f.frequency.value=700;f.Q.value=.8;g.gain.value=0;g.gain.linearRampToValueAtTime(.45,now()+.15);const o=ac.createOscillator(),og=ac.createGain();o.type='triangle';o.frequency.value=110;og.gain.value=.025;o.connect(og);og.connect(fx);o.start();s._o=o}
      else{s.buffer=white;f.type='bandpass';f.frequency.value=1300;f.Q.value=1.4;g.gain.value=0;g.gain.linearRampToValueAtTime(.12,now()+.1);const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=7;lg.gain.value=400;lfo.connect(lg);lg.connect(f.frequency);lfo.start();s._o=lfo}
      s.connect(f);f.connect(g);g.connect(fx);s.start();s._g=g;loops[name]=s}
    if(!onNow&&loops[name]){const s=loops[name];loops[name]=null;s._g.gain.setTargetAtTime(0,now(),.06);setTimeout(()=>{try{s.stop();s._o&&s._o.stop()}catch(e){}},400)}
  }
  function apply(){if(!ac)return;master.gain.setTargetAtTime(vol(),now(),.05);music();ambient(ambKind);if(!fxOn())for(const k in loops)loop(k,false)}
  document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){for(const k in loops)loop(k,false);ac.suspend().catch(()=>{})}else ac.resume().catch(()=>{})});

  let last={};const gap=(n,s)=>{const t=now();if(t-(last[n]||0)<s)return true;last[n]=t;return false};
  const E={
    tap:t=>tone(1200,t,.05,'sine',.025),
    pick:t=>tone(m2f(84),t,.12,'sine',.03),
    page:t=>tone(m2f(81),t,.25,'sine',.03),
    chop:t=>{burst(t,.06,2600,1.2,.35);tone(170,t,.09,'sine',.12,fx,.002)},
    plop:t=>{tone(260,t,.16,'sine',.12,fx,.003,120);burst(t,.05,900,2,.12)},
    pour:t=>{for(let i=0;i<6;i++)burst(t+i*.07,.12,900+Math.random()*900,1.5,.08)},
    sprinkle:t=>{for(let i=0;i<7;i++)burst(t+i*.025+Math.random()*.02,.03,6000+Math.random()*2000,3,.06)},
    ice:t=>{for(let i=0;i<3;i++){tone(2200+Math.random()*900,t+i*.07,.12,'sine',.05);burst(t+i*.07,.04,4000,4,.08)}},
    crack:t=>{burst(t,.03,3000,2,.3);burst(t+.07,.04,2200,2,.2);tone(300,t+.15,.15,'sine',.06,fx,.003,140)},
    squeeze:t=>burst(t,.15,1200,1,.06),
    drip:t=>{for(let i=0;i<3;i++)tone(900+i*240,t+i*.06,.08,'sine',.04,fx,.002,1600+i*200)},
    stir:t=>burst(t,.22,700,.8,.09,'bandpass',noise),
    grind:t=>{burst(t,.25,400,.7,.22,'bandpass',noise);burst(t+.05,.2,1600,1,.06)},
    whisk:t=>burst(t,.1,2400,1.5,.12),
    knead:t=>{tone(120,t,.14,'sine',.12,fx,.004);burst(t,.08,500,1,.1,'lowpass',noise)},
    pat:t=>burst(t,.05,800,1,.12,'lowpass',noise),
    ball:t=>{marimba(m2f(77),t,.05);marimba(m2f(84),t+.08,.04)},
    press:t=>{tone(90,t,.2,'sine',.16,fx,.003);burst(t,.1,300,1,.15,'lowpass',noise);tone(m2f(72),t+.05,.3,'triangle',.02)},
    place:t=>{tone(220,t,.1,'sine',.07,fx,.003,140);burst(t,.04,1200,1.5,.05)},
    flip:t=>{burst(t,.09,1800,1,.12);tone(400,t,.08,'sine',.04,fx,.002,700)},
    puff:t=>{tone(300,t,.5,'sine',.05,fx,.08,520)},
    ready:t=>{if(!gap('ready',.6))marimba(m2f(84),t,.035)},
    mash:t=>{tone(110,t,.12,'sine',.1,fx,.003);burst(t,.12,600,.8,.12,'lowpass',noise)},
    peek:t=>{burst(t,.25,2500,.7,.05);tone(m2f(79),t,.2,'sine',.02)},
    spread:t=>burst(t,.14,500,.8,.08,'bandpass',noise),
    drizzle:t=>burst(t,.1,1500,2,.04),
    fold:t=>{burst(t,.12,1400,1,.08);tone(260,t+.08,.1,'sine',.04,fx,.003,180)},
    score:t=>burst(t,.18,3200,2,.05),
    serve:t=>{marimba(m2f(72),t,.06);marimba(m2f(77),t+.1,.05);marimba(m2f(81),t+.2,.05)},
    garnish:t=>marimba(m2f(PENTA[3+Math.floor(Math.random()*5)]),t,.04),
    step:t=>{[77,81,84].forEach((m,i)=>marimba(m2f(m),t+i*.09,.05))},
    done:t=>{[65,69,72,77,81,84,89].forEach((m,i)=>marimba(m2f(m),t+i*.11,.06));tone(m2f(53),t,1.6,'sine',.05)}
  };
  return{
    init,apply,ambient,
    fx(name){if(name==='blendOn'||name==='blendOff'){loop('blend',name==='blendOn');return}if(name==='pourOn'||name==='pourOff'){loop('pour',name==='pourOn');return}
      if(!fxOn()||!E[name])return;if(gap('fx'+name,.04))return;try{E[name](now())}catch(e){}},
    duck(onNow){if(!ac)return;duckG.gain.setTargetAtTime(onNow?.35:1,now(),.15)},
    test(){if(!on())return;E.serve(now())},
    get ctx(){return ac}
  };
})();
