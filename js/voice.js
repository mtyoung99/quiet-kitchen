/* Spoken Mexican Spanish, from the phone's own text-to-speech:
   - inside the Android app, the app's bridge (window.QuietApp), because Android web views have no speech of their own
   - in a browser, the Web Speech API (speechSynthesis), picking a Mexican voice when there is one
   - in the Claude copy with no Spanish voice, Claude's own voice
   Needs a global SO with {voiceName, rate, mute} */
const VOICE=(()=>{
  const bridge=window.QuietApp||null,ss=window.speechSynthesis||null;
  let list=[],primed=false,onDone=null,doneT=null,claudeTts=null,speaking=false;
  /* most Mexican first: es-MX, then US Spanish (Latin American), other Latin American countries, then any Spanish */
  const RANK=l=>{l=(l||'').replace('_','-').toLowerCase();if(l==='es-mx')return 0;if(l==='es-us')return 1;if(l==='es-419')return 2;if(/^es-(co|ar|cl|pe|ve|ec|gt|cr|pa|do|pr|uy|py|bo|sv|hn|ni|cu)/.test(l))return 3;if(l==='es-es')return 5;if(/^es/.test(l))return 4;return 9};
  function load(){if(!ss)return;list=ss.getVoices().filter(v=>RANK(v.lang)<9).sort((a,b)=>RANK(a.lang)-RANK(b.lang)||(b.localService-a.localService))}
  if(ss){load();if(ss.addEventListener)ss.addEventListener('voiceschanged',load);else ss.onvoiceschanged=load}
  function pick(){
    if(!list.length)load();
    if(SO.voiceName){const v=list.find(v=>v.name===SO.voiceName);if(v)return v}
    const nice=v=>/natural|neural|premium|enhanced|google|paulina|juan|sabina|raul|dalia|jorge/i.test(v.name);
    return list.find(v=>RANK(v.lang)===0&&nice(v))||list.find(v=>RANK(v.lang)===0)||list.find(v=>RANK(v.lang)<=1&&nice(v))||list[0]||null;
  }
  const hasSpanish=()=>bridge?(bridge.hasSpanish?bridge.hasSpanish():true):(!!pick()||!!claudeTts);
  const available=()=>!!(bridge||ss||claudeTts);
  function finish(){if(speaking&&typeof SND!=='undefined'&&SND.duck)SND.duck(false);speaking=false;clearTimeout(doneT);const f=onDone;onDone=null;if(f)f()}
  window.__voiceDone=finish;
  /* speak Spanish text; rate 1 = normal for learners (a little slower than natural) */
  function speak(text,opt={}){
    stop();if(SO.mute||!text)return Promise.resolve(false);
    const rate=(opt.slow?.62:1)*(SO.rate||.9);
    return new Promise(res=>{
      speaking=true;onDone=()=>res(true);if(typeof SND!=='undefined'&&SND.duck)SND.duck(true);
      doneT=setTimeout(finish,1500+text.length*110/rate);
      try{
        if(bridge){bridge.speak(text,String(rate));return}
        const v=pick();
        if(!v&&claudeTts){claudeTts.speak(text,{language:'es-MX',rate:Math.max(.7,Math.min(1.5,rate))}).then(finish,finish);return}
        if(!ss){finish();return}
        const u=new SpeechSynthesisUtterance(text);
        if(v){u.voice=v;u.lang=v.lang}else u.lang='es-MX';
        u.rate=rate;u.pitch=1;u.volume=1;u.onend=finish;u.onerror=finish;
        ss.speak(u);
      }catch(e){finish()}
    });
  }
  function stop(){
    clearTimeout(doneT);onDone=null;speaking=false;
    try{if(bridge)bridge.stop();else if(ss&&(ss.speaking||ss.pending))ss.cancel();if(claudeTts)claudeTts.stop()}catch(e){}
  }
  /* iPhones only allow speech that starts from a tap: say nothing once on the first tap */
  function prime(){if(primed||!ss||bridge)return;primed=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;ss.speak(u)}catch(e){}}
  document.addEventListener('pointerdown',prime,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  /* Claude's voice as a fallback in the Claude copy */
  (async()=>{try{if(window.claude&&window.claude.use){const t=await window.claude.use('tts');if(t)claudeTts=t}}catch(e){}})();
  return{speak,stop,available,hasSpanish,voices:()=>{load();return list},pick,isApp:!!bridge,get speaking(){return speaking},RANK};
})();
