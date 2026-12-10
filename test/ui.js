/* Cooks recipes in a phone-sized headless browser with real pointer gestures (the same ones the hint hand
   shows), and checks: first-time tips, saving and resuming after a reload, the end sheet and results, the
   cookbook and recipe cards, words, every style, results CSV and Import, the back button, and that nothing
   spills off the screen. Takes a screenshot of every step.
   Serve the folder on :8800 first (python3 -m http.server 8800).
   node test/ui.js [width] [height] [text size %]     ALL=1 cooks all 18 recipes   (needs Playwright) */
const {chromium}=require(process.env.PW||'playwright');
const fs=require('fs');
const W=+(process.argv[2]||360),H=+(process.argv[3]||740),TS=+(process.argv[4]||100),OUT=process.env.OUT||'/tmp/qk-shots',URL='http://localhost:8800/index.html';
fs.mkdirSync(OUT,{recursive:true});
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8800'});
  const pg=await ctx.newPage();const errs=[];let fails=0,checks=0;const ok=(c,m)=>{checks++;if(!c){fails++;console.log('FAIL',m)}};
  pg.on('pageerror',e=>errs.push('pageerror: '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load/.test(m.text()))errs.push('console: '+m.text())});
  if(TS!==100)await pg.addInitScript(ts=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=`html{-webkit-text-size-adjust:${ts}%;text-size-adjust:${ts}%}`;document.head.appendChild(s)})},TS);
  await pg.addInitScript(()=>{try{if(!localStorage.getItem('qk-sound-v1'))localStorage.setItem('qk-sound-v1',JSON.stringify({music:false,amb:false,words:true}))}catch(e){}});
  await pg.goto(URL);await pg.waitForTimeout(700);
  const tag=`${W}x${H}-${TS}`,shot=async n=>{await pg.screenshot({path:`${OUT}/${tag}-${n}.png`})};
  const tap=async sel=>{const el=await pg.$(sel);if(!el)throw new Error('no '+sel);await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();await pg.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await pg.waitForTimeout(200)};
  const fits=async where=>{const bad=await pg.evaluate(()=>{const bad=[];
    document.querySelectorAll('section:not([hidden]) *, .modal:not([hidden]) *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('textarea,.chips,#karea'))return;if(r.right>innerWidth+1||r.left<-1)bad.push('offscreen: '+(e.id||e.className.baseVal||e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});
    document.querySelectorAll('.mcard b,.mcard span,.hud b,.opts button,.big,.tile b,.li .r,.top h2,.instr b,.rrow b').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2)bad.push('clipped: '+e.textContent.slice(0,30)+' '+e.scrollWidth+'/'+e.clientWidth)});
    const ka=document.querySelector('#cook:not([hidden]) #karea');if(ka&&ka.getBoundingClientRect().height<200)bad.push('counter too small '+ka.getBoundingClientRect().height);
    const sh=document.querySelector('.modal:not([hidden]) .sheet');if(sh&&sh.getBoundingClientRect().bottom>innerHeight+1)bad.push('sheet runs off the bottom');
    return[...new Set(bad)].slice(0,8)});ok(!bad.length,where+' layout: '+bad.join(' | '))};
  const state=()=>pg.evaluate(()=>{const Kc=__qk.KITCHEN;if(!Kc.rec||!Kc.st)return null;const r=document.getElementById('kc').getBoundingClientRect();let d=null;try{d=Kc.kind.demo(Kc.st,Kc.K,Kc.step)}catch(e){}
    return{d,x:r.left,y:r.top,si:Kc.si,k:Kc.step.k,fin:!!Kc.st._fin,can:!!(Kc.kind.canFinish&&Kc.kind.canFinish(Kc.st)),g:Kc.st.g?Kc.st.g.length:0}});
  const M=pg.mouse,wait=ms=>pg.waitForTimeout(ms);
  async function gesture(s){const d=s.d,P=p=>[p[0]+s.x,p[1]+s.y];
    if(d.k==='tap'){const[a,b2]=P(d.a);await M.move(a,b2);await M.down();await wait(60);await M.up()}
    else if(d.k==='hold'){const[a,b2]=P(d.a);await M.move(a,b2);await M.down();await wait(d.ms);await M.up()}
    else if(d.k==='drag'){const A=P(d.a),B=P(d.b);await M.move(...A);await M.down();for(let i=1;i<=12;i++){await M.move(A[0]+(B[0]-A[0])*i/12,A[1]+(B[1]-A[1])*i/12);if(!d.fast)await wait(16)}if(d.hold)await wait(d.hold);await M.up()}
    else if(d.k==='circle'){const[cx,cy]=P(d.c);await M.move(cx+d.rx,cy);await M.down();for(let i=1;i<=24;i++){const a=i/24*Math.PI*2;await M.move(cx+Math.cos(a)*d.rx,cy+Math.sin(a)*d.ry)}await M.up()}
    else if(d.k==='rub'){const A=P(d.a),B=P(d.b);await M.move(...A);await M.down();for(let r=0;r<4;r++){const[F,T]=r%2?[B,A]:[A,B];for(let i=1;i<=6;i++)await M.move(F[0]+(T[0]-F[0])*i/6,F[1]+(T[1]-F[1])*i/6)}await M.up()}
    else if(d.k==='zig'){const A=P(d.a),B=P(d.b);await M.move(...A);await M.down();for(let r=0;r<=6;r++){const y=A[1]+(B[1]-A[1])*r/6;for(let i=0;i<=8;i++){const x=r%2?B[0]+(A[0]-B[0])*i/8:A[0]+(B[0]-A[0])*i/8;await M.move(x,y)}}await M.up()}
    await wait(350)}
  /* cook until the end sheet shows; stopAt = step index to stop at (for the resume test) */
  async function play(rid,{stopAt=null,shots=true}={}){let seen=-1,n=0;
    while(n++<500){if(!(await pg.isHidden('#endM')))return true;const s=await state();if(!s){await wait(200);continue}
      if(s.si!==seen&&!s.fin){seen=s.si;if(stopAt!=null&&s.si>=stopAt)return false;await wait(450);if(shots){await shot(`${rid}-${s.si}`);await fits(`${rid} step ${s.si+1}`)}continue}
      if(s.fin){await wait(200);continue}
      if(s.d)await gesture(s);else if(s.can){await tap('#kDone')}else await wait(300)}
    return false}

  /* ---- home, first time ---- */
  await shot('home');await fits('home');
  ok(await pg.isVisible('#cStart'),'first time: Start here card');ok(await pg.isHidden('#cCont'),'no Continue card yet');
  await tap('#cStart');await wait(500);
  ok(await pg.isVisible('#kTip'),'first step shows a tip');ok(/Tap any Spanish word/.test(await pg.textContent('#kTip')),'first tip says words can be tapped');
  ok(await pg.isVisible('#hand'),'the hand shows the first gesture straight away');
  await tap('#kChips .chip:nth-child(2)');ok(await pg.evaluate(()=>document.querySelector('#kChips .chip:nth-child(2)').dataset.w==='limon'),'chips name the lime');
  ok(await play('limon'),'Agua de limón cooked to the end');await wait(500);await shot('end');await fits('end sheet');
  ok(/Buen provecho/.test(await pg.textContent('#endT')),'end title');
  ok(await pg.evaluate(()=>__qk.RES.size===1&&[...__qk.RES.values()][0].recipe==='limon'),'result recorded');
  ok(await pg.evaluate(()=>[...__qk.RES.values()][0].g.split('|').length>=1&&[...__qk.RES.values()][0].g.length>0),'garnish kept with the result');
  ok(await pg.evaluate(()=>PLAY.seen.chop&&PLAY.seen.squeeze&&PLAY.seen.pour),'tips marked as seen');
  await tap('#endBook');ok(await pg.isVisible('#book'),'Recetario from the end sheet');await wait(300);await shot('book');await fits('book');

  /* ---- tortillas: leave in the middle, reload, carry on ---- */
  await pg.evaluate(()=>__qk.openRecipe('tortillas'));await wait(400);await shot('recipe-card');await fits('recipe card');
  await tap('#rGo');await wait(400);ok(await pg.isHidden('#kTip'),'a kind of step already met shows no tip');
  await play('tortillas',{stopAt:2});const s1=await state();ok(s1&&s1.si===2,'reached the shaping step');
  // shape one ball, then close the app
  const d=(await state());await gesture(d);await wait(600);
  const before=await pg.evaluate(()=>JSON.stringify(__qk.KITCHEN.kind.save(__qk.KITCHEN.st)));
  await pg.reload();await wait(800);
  ok(await pg.isVisible('#cCont'),'Continue card after reopening');ok(/Tortillas/.test(await pg.textContent('#cContT')),'Continue names the tortillas');ok(/step 3 of 6/.test(await pg.textContent('#cContSub')),'Continue says step 3');
  await tap('#cCont');await wait(700);
  ok(await pg.evaluate(b=>__qk.KITCHEN.si===2&&JSON.stringify(__qk.KITCHEN.kind.save(__qk.KITCHEN.st))===b,before),'resumes on the same ball');
  ok(await pg.evaluate(()=>{const p=__qk.KITCHEN.K.pots.tazon;return p&&p.mix.length>0}),'the bowl still has its water');
  ok(await play('tortillas'),'tortillas cooked to the end');await tap('#endBook');

  /* ---- more recipes ---- */
  const list=process.env.ALL?['salsaroja','guacamole','frijoles','salsaverde','pico','quesadillas','huevos','molletes','enchiladas','platanos','jamaica','chocolate','horchata','conchas','polvorones','arroz']:['guacamole','quesadillas','enchiladas','chocolate','conchas'];
  for(const rid of list){await pg.evaluate(r=>__qk.cook(r,true),rid);await wait(400);const t0=Date.now();ok(await play(rid),rid+' cooked to the end');console.log(rid,'cooked in',((Date.now()-t0)/1000).toFixed(1)+'s');await shot('end-'+rid);await tap('#endBook')}
  ok(await pg.evaluate(n=>__qk.RES.size===n,2+list.length),'every dish recorded');

  /* ---- words ---- */
  await pg.evaluate(()=>show('words'));await wait(300);await shot('words');await fits('words');
  ok(await pg.evaluate(()=>document.querySelectorAll('#wList .wrow:not(.unmet)').length>10),'words met are listed');
  await tap('#wTabs [data-k=v]');ok(await pg.evaluate(()=>document.querySelector('#wList .wrow b').textContent.length>2),'verbs tab');await shot('words-verbs');
  await tap('#wBack');
  /* ---- styles ---- */
  await tap('#hStyle');await shot('style');await fits('style sheet');
  for(const s of['terracota','jardin','noche','bold','talavera']){await tap(`#stOpts [data-k=${s}]`);ok(await pg.evaluate(s=>document.body.className==='st-'+s,s),'style '+s);
    if(s!=='talavera'){await pg.evaluate(()=>document.getElementById('styleM').hidden=true);await pg.evaluate(()=>__qk.cook('pico',true));await wait(600);await shot('style-'+s);await pg.evaluate(()=>{__qk.KITCHEN.leave();show('home')});await tap('#hStyle')}}
  await tap('#styleM [data-o=english]');ok(await pg.evaluate(()=>OPT.english===false),'English can be hidden');await tap('#styleM [data-o=english]');
  await tap('#styleM [data-close]');
  /* ---- help ---- */
  await tap('#hHelp');await shot('help');await fits('help');await tap('#helpM [data-close]');
  /* ---- results ---- */
  await tap('#hStats');await shot('stats');await fits('results');
  const n=await pg.evaluate(()=>__qk.RES.size);
  await tap('#csvBtn');const text=await pg.evaluate(()=>document.querySelector('#csvBox textarea').value);ok(text.split('\n').length===n+1,'CSV has every result');
  await tap('#resetBtn');await tap('#resetBtn');ok(await pg.evaluate(()=>__qk.RES.size===0),'clear removes results');
  await tap('#impBtn');await pg.fill('#impText',text);await tap('#impGo');ok(await pg.evaluate(n=>__qk.RES.size===n,n),'import brings them all back');
  await tap('#impBtn');await pg.fill('#impText',text);await tap('#impGo');ok(await pg.evaluate(n=>__qk.RES.size===n,n),'importing twice adds nothing');
  /* ---- Android back button ---- */
  ok(await pg.evaluate(()=>window.__back()===true),'back from results');ok(await pg.evaluate(()=>window.__back()===false),'back at home leaves');
  await pg.evaluate(()=>{location.hash='book'});await wait(300);ok(await pg.isVisible('#book'),'#book opens the cookbook');
  // smooth enough
  await pg.evaluate(()=>__qk.cook('salsaroja',true));await wait(500);
  const fps=await pg.evaluate(()=>new Promise(r=>{let n=0;const t0=performance.now();const f=t=>{n++;if(t-t0<2000)requestAnimationFrame(f);else r(n/((t-t0)/1000))};requestAnimationFrame(f)}));console.log('fps cooking',fps.toFixed(1));ok(fps>30,'smooth: '+fps.toFixed(1));
  ok(!errs.length,'no errors: '+errs.slice(0,5).join(' | '));
  console.log(fails?`${tag}: ${fails} of ${checks} checks failed`:`${tag}: all ${checks} checks passed`);
  await b.close();process.exit(fails?1:0);
})();
