/* The cooking screen: plays a recipe step by step on the canvas, shows the Spanish instruction and the word
   chips, the pointing hand when you might want a hint, and saves after every gesture so you can leave at any
   moment and come back to exactly the same spot. */
const KITCHEN=(()=>{
  const SAVES='qk-cook-v1';
  let rec=null,si=0,step=null,kind=null,st=null,K=null,cv=null,cx=null,bg=null,W=0,H=0,dpr=1,fade=1,doneT=0,secs=0,idle=0,saveT=0,said=new Set(),handOn=false,handT=0,met=null,onFinish=null,wasDone=false,lastDots='';
  const saves=()=>store.get(SAVES,{});
  function saveOf(id){return saves()[id]||null}
  function dropSave(id){const s=saves();delete s[id];store.set(SAVES,s)}
  function persist(){if(!rec||!st)return;const s=saves();s[rec.id]={si:st._fin?si+1:si,sv:st._fin?null:kind.save(st),pots:K.pots,secs:Math.round(secs),at:Date.now(),met:[...met]};store.set(SAVES,s);store.set('qk-last',rec.id)}
  /* words met for the first time while cooking this recipe */
  const metAll=()=>store.get('qk-words-v1',{});
  function meet(keys){const m=metAll();let ch=false;for(const k of keys){if(!m[k]){met.add(k)}m[k]=(m[k]||0)+1;ch=true}if(ch)store.set('qk-words-v1',m)}

  function setup(){cv=$('kc');cx=cv.getContext('2d');
    cv.addEventListener('pointerdown',e=>{if(K&&K._pid!=null)return;K._pid=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch(_){}SND.init();idle=0;hideHand();input('down',e)});
    cv.addEventListener('pointermove',e=>{if(K&&e.pointerId===K._pid)input('move',e)});
    const end=e=>{if(K&&e.pointerId===K._pid){K._pid=null;input('up',e)}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
    $('kInstr').addEventListener('click',()=>{if(step)speak(step.es)});
    $('kDone').addEventListener('click',()=>{if(st&&kind.canFinish&&kind.canFinish(st)){st.fin=true;SND.fx('tap')}});
    $('kHand').addEventListener('click',()=>{idle=99;handOn=false;SND.fx('tap')});
    new ResizeObserver(()=>{if(rec)layout()}).observe($('karea'));
  }
  function input(type,e){if(!kind||!st||st._fin)return;const r=cv.getBoundingClientRect();const p={x:e.clientX-r.left,y:e.clientY-r.top};try{kind[type](st,K,p,step)}catch(err){console.error(err)}}
  function speak(text){if(typeof VOICE!=='undefined')VOICE.speak(text)}
  function layout(){const r=$('karea').getBoundingClientRect();W=Math.max(200,r.width);H=Math.max(200,r.height);dpr=Math.min(2.5,window.devicePixelRatio||1);
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const b=bg.getContext('2d');b.setTransform(dpr,0,0,dpr,0,0);const th=VES.counter(b,W,H,OPT.style);
    if(K){K.W=W;K.H=H;K.th=th;K.dpr=dpr;K.fs=Math.round(13*Math.min(1.35,TS))}}
  function chipHTML(k){const w=WORDS[k];if(!w)return'';return`<button class="chip" data-w="${k}"><b>${esc(w.es)}</b>${OPT.english?`<small>${esc(w.en)}</small>`:''}</button>`}
  function pop(k){const w=WORDS[k];if(!w)return;const el=$('kPop');el.innerHTML=`<b>${esc(w.es)}</b>${OPT.english?`<small>${esc(w.en)}</small>`:''}`;el.hidden=false;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');clearTimeout(pop.t);pop.t=setTimeout(()=>{el.hidden=true},1700)}
  function tipKey(){if(!step)return'';if(step.k==='stir'&&step.motion==='rub')return'rub';if(step.k==='sprinkle')return step.mode||'sprinkle';return step.k}

  /* ---------- open a recipe ---------- */
  function open(id,fresh,done){rec=RECIPE[id];onFinish=done;const sv=fresh?null:saveOf(id);if(fresh)dropSave(id);
    said=new Set();met=new Set(sv&&sv.met||[]);secs=sv?sv.secs||0:0;
    K={W,H,th:0,fs:13,pots:sv?sv.pots||{}:{},t:0,dpr,recipe:rec,_pid:null,
      fx:n=>SND.fx(n),buzz:ms=>buzz(ms),changed:()=>{saveT=.35},canvas:(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},
      say:k=>{if(!k||said.has(k))return;said.add(k);if(WORDS[k]){pop(k);if(SO.words)speak(WORDS[k].es)}}};
    layout();si=sv?Math.min(sv.si,rec.steps.length-1):0;$('kTitle').textContent=rec.es;startStep(sv&&sv.si===si?sv.sv:null);
  }
  function startStep(saved){step=rec.steps[si];kind=STEPS.KINDS[step.k];st=kind.init(step,K,saved);said=new Set();fade=0;doneT=0;idle=0;wasDone=false;hideHand();
    $('kEs').textContent=step.es;$('kEn').textContent=step.en;$('kEn').hidden=!OPT.english;
    const words=[step.v,...STEPS.wordsOf(step,rec)];$('kChips').innerHTML=words.map(chipHTML).join('');$('kChips').scrollLeft=0;
    $('kChips').querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.w;speak(WORDS[k].es);SND.init();b.classList.add('said');setTimeout(()=>b.classList.remove('said'),600)}));
    meet(words);
    const tk=tipKey(),first=!PLAY.seen[tk];$('kTip').hidden=!first;if(first)$('kTip').textContent=COACH.tip(tk,step);handOn=false;if(first)idle=99;
    if(si===0&&!PLAY.seen.words){$('kTip').hidden=false;$('kTip').textContent=COACH.first+' '+(first?COACH.tip(tk,step):'')}
    SND.ambient(step.k==='cook'?'sizzle':step.k==='wait'?(step.oven?'oven':step.rise?null:'bubble'):step.k==='stir'&&step.in==='sarten'?'sizzle':null);
    if(SO.steps)setTimeout(()=>{if(step===rec.steps[si])speak(step.es)},350);
    $('kStep').textContent=`${si+1} / ${rec.steps.length}`;dots();$('kDone').hidden=true;persist();
  }
  function dots(){const pr=st?Math.min(1,kind.prog(st,step,K)||0):0;const key=si+':'+Math.round(pr*20);if(key===lastDots)return;lastDots=key;
    $('kDots').innerHTML=rec.steps.map((_,i)=>`<i class="${i<si?'d':i===si?'c':''}">${i===si?`<b style="width:${Math.round(pr*100)}%"></b>`:''}</i>`).join('')}
  function finishStep(){st._fin=true;if(kind.finish)kind.finish(st,K,step);const tk=tipKey();if(!PLAY.seen[tk]||!PLAY.seen.words){PLAY.seen[tk]=1;PLAY.seen.words=1;savePLAY()}
    $('kTip').hidden=true;hideHand();SND.fx(si===rec.steps.length-1?'done':'step');buzz(20);doneT=step.k==='serve'?.35:.95;persist()}
  function next(){si++;if(si>=rec.steps.length){complete();return}startStep(null)}
  function complete(){const r=rec,sv=saveOf(r.id),serveSt=st;const garn=(serveSt&&serveSt.g)||[];dropSave(r.id);SND.ambient(null);
    const res={id:gid(),at:Date.now(),recipe:r.id,secs:Math.max(1,Math.round(secs)),steps:r.steps.length,words:met.size,day:today(),g:garn.map(x=>x.join(':')).join('|')};
    const f=onFinish;rec=null;st=null;kind=null;if(f)f(res);void sv}
  function leave(){if(rec){persist();SND.ambient(null);SND.fx('blendOff');SND.fx('pourOff')}rec=null;st=null;kind=null;hideHand()}

  /* ---------- the pointing hand ---------- */
  function hideHand(){$('hand').hidden=true;handOn=false}
  function handAt(d,t){ // where the finger is t seconds into the gesture, and whether it is pressing
    const L=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
    if(d.k==='tap'){const ph=t%1.1;return{p:d.a,down:ph>.35&&ph<.6}}
    if(d.k==='hold'){const ph=t%2.2;return{p:d.a,down:ph>.3&&ph<1.8}}
    if(d.k==='drag'){const tot=d.hold?3:2,ph=t%tot;if(ph<.3)return{p:d.a,down:ph>.15};if(ph<1.3)return{p:L(d.a,d.b,STEPS.clamp((ph-.3)/1)),down:true};if(d.hold&&ph<2.5)return{p:d.b,down:true};return{p:d.b,down:false}}
    if(d.k==='circle'){const ph=t%2;const a=ph/1.8*Math.PI*2;return{p:[d.c[0]+Math.cos(a)*d.rx,d.c[1]+Math.sin(a)*d.ry],down:ph<1.8}}
    if(d.k==='rub'){const ph=t%2;const k=(Math.sin(ph/2*Math.PI*6)+1)/2;return{p:L(d.a,d.b,k),down:ph<1.8}}
    if(d.k==='zig'){const ph=t%2.2,k=Math.min(1,ph/1.9);const row=k*4,f=row%1,r=Math.floor(row);const x=r%2?1-f:f;return{p:[d.a[0]+(d.b[0]-d.a[0])*x,d.a[1]+(d.b[1]-d.a[1])*k],down:ph<1.9}}
    return{p:[W/2,H/2],down:false}}
  function hand(dt){const el=$('hand');if(!PLAY.hints||!st||st._fin){if(!el.hidden)el.hidden=true;return}
    const want=idle>(PLAY.seen[tipKey()]?7:0)||idle>90;if(!want){if(!el.hidden)el.hidden=true;handOn=false;return}
    let d=null;try{d=kind.demo(st,K,step)}catch(e){}if(!d){el.hidden=true;return}
    if(!handOn){handOn=true;handT=0}handT+=dt;const h=handAt(d,handT);el.hidden=false;el.style.transform=`translate(${h.p[0]-10}px,${h.p[1]-4}px) scale(${h.down?.86:1})`;el.classList.toggle('dn',h.down)}

  /* ---------- every frame ---------- */
  function frame(dt,t){if(!rec||!st)return;K.t=t;
    if(!document.hidden)secs+=Math.min(dt,.25);idle+=dt;
    try{kind.tick(st,K,dt,step)}catch(e){console.error(e)}
    cx.setTransform(1,0,0,1,0,0);cx.drawImage(bg,0,0);cx.setTransform(dpr,0,0,dpr,0,0);
    try{kind.draw(st,K,cx,step)}catch(e){console.error(e)}
    if(fade<1){fade=Math.min(1,fade+dt/.35);cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1-fade;cx.drawImage(bg,0,0);cx.restore()}
    if(!st._fin){let isDone=false;try{isDone=kind.done(st,step,K)}catch(e){}if(isDone)finishStep()}
    else{doneT-=dt;if(doneT<=0){next();return}}
    if(kind.canFinish){const show=!st._fin&&kind.canFinish(st);if($('kDone').hidden===show)$('kDone').hidden=!show}
    if(saveT>0){saveT-=dt;if(saveT<=0)persist()}
    dots();hand(dt);
  }
  function restyle(){if(rec){layout();startChipsLang()}}
  function startChipsLang(){if(!step)return;$('kEn').hidden=!OPT.english;const words=[step.v,...STEPS.wordsOf(step,rec)];$('kChips').innerHTML=words.map(chipHTML).join('');$('kChips').querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>speak(WORDS[b.dataset.w].es)))}
  return{setup,open,leave,frame,persist,saveOf,saves,dropSave,restyle,metAll,get rec(){return rec},get st(){return st},get si(){return si},get K(){return K},get step(){return step},get kind(){return kind}};
})();
