/* Screens: home, the cookbook, words, results, style, how to cook, the finished dish. Cooking itself is in kitchen.js. */
let TS=1,view='home';
const SCREENS=['home','book','words','cook','stats'];
function show(v){view=v;for(const s of SCREENS)$(s).hidden=s!==v;if(v==='home')drawHome();if(v==='book')drawBook();if(v==='words')drawWords();if(v==='stats')renderStats();if(v!=='cook')SND.ambient(null)}
const closeAll=()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true);
document.querySelectorAll('.modal').forEach(m=>{m.addEventListener('click',e=>{if(e.target===m&&m.id!=='endM')m.hidden=true});m.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{m.hidden=true;SND.fx('page')}))});
const say=t=>{SND.init();VOICE.speak(t)};

/* ---------- results ---------- */
const RES=new Map();
function clean(r){if(!r||!RECIPE[r.recipe])return null;const at=Number(r.at);if(!(at>0))return null;
  return{id:String(r.id||gid()),at,recipe:r.recipe,secs:Math.max(0,Math.round(Number(r.secs)||0)),steps:Math.max(0,Number(r.steps)||RECIPE[r.recipe].steps.length),words:Math.max(0,Number(r.words)||0),day:/^\d{4}-\d\d-\d\d$/.test(r.day)?r.day:today(new Date(at)),g:typeof r.g==='string'?r.g.slice(0,400):'',synced:!!r.synced}}
for(const r of store.get('qk-results-v1',[])){const c=clean(r);if(c)RES.set(c.id,c)}
const saveRes=()=>store.set('qk-results-v1',[...RES.values()]);
const results=()=>[...RES.values()].sort((a,b)=>b.at-a.at);
function cookedCount(){const m={};for(const r of RES.values())m[r.recipe]=(m[r.recipe]||0)+1;return m}
function streaks(){const days=new Set([...RES.values()].map(r=>r.day));let cur=0,d=today();if(!days.has(d))d=shiftDay(d,-1);while(days.has(d)){cur++;d=shiftDay(d,-1)}
  const all=[...days].sort();let best=0,run=0,prev=null;for(const x of all){run=prev&&shiftDay(prev,1)===x?run+1:1;best=Math.max(best,run);prev=x}return{cur,best}}
const dailyId=(d=today())=>RECIPES[ART.hash('receta-'+d)%RECIPES.length].id;

/* ---------- small dish pictures ---------- */
function drawDishIcon(cv,id,{bg=null}={}){const d=Math.min(2.5,devicePixelRatio||1),w=cv.clientWidth||58,h=cv.clientHeight||58;cv.width=Math.round(w*d);cv.height=Math.round(h*d);
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
  const glass=VES.DISH_TYPE[id]==='vaso',mug=VES.DISH_TYPE[id]==='jarrito';VES.dish(c,id,w/2,h*(glass?.56:mug?.58:.55),Math.min(w,h)*(glass?.62:mug?.7:.86),0)}
function drawPlate(cv,id,garn){const d=Math.min(2.5,devicePixelRatio||1),w=cv.clientWidth||300,h=cv.clientHeight||170;cv.width=Math.round(w*d);cv.height=Math.round(h*d);const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
  VES.counter(c,w,h,OPT.style);const glass=VES.DISH_TYPE[id]==='vaso';const s=Math.min(w*.7,h*(glass?.62:.95)),x=w/2,y=h*(glass?.58:.58);VES.dish(c,id,x,y,s,0);
  if(garn&&garn.length){const A=VES.garnishArea(id,x,y,s),gs=Math.max(18,Math.min(A.rx*.4,48));for(const[k,u,v]of garn)ART.garnish(c,k,A.x+u*A.rx,A.y+v*A.ry,gs)}}
const parseG=g=>g?g.split('|').map(x=>{const[k,u,v]=x.split(':');return[k,+u,+v]}).filter(x=>ART.GAR[x[0]]||ART.has(x[0])):[];

/* ---------- home ---------- */
const hero=$('hero'),hx=hero.getContext('2d');let heroBg=null;
function sizeHero(){const d=Math.min(2.5,devicePixelRatio||1);hero.width=Math.round(hero.clientWidth*d);hero.height=Math.round(hero.clientHeight*d);heroBg=null}
function drawHero(t){if(!hero.clientWidth)return;const d=hero.width/hero.clientWidth,w=hero.clientWidth,h=hero.clientHeight;
  if(!heroBg){heroBg=document.createElement('canvas');heroBg.width=hero.width;heroBg.height=hero.height;const b=heroBg.getContext('2d');b.setTransform(d,0,0,d,0,0);VES.counter(b,w,h,OPT.style)}
  hx.setTransform(1,0,0,1,0,0);hx.drawImage(heroBg,0,0);hx.setTransform(d,0,0,d,0,0);
  const R=Math.min(h*.26,w*.15),C=POT.make();C.mix=[{c:'#4b2b26',a:.8,o:.95}];C.ch=[{k:'bean',c:'#5a2e2a',u:.2,v:.1,r:.2},{k:'bean',c:'#6e3a32',u:-.3,v:-.2,r:.5},{k:'leaf',c:'#5b7f37',u:.1,v:-.4,r:.3,s:1.3}];
  VES.draw(hx,'olla',{cx:w*.22,cy:h*.5,R},C,{t,steam:1});
  VES.dish(hx,'guacamole',w*.5,h*.56,Math.min(h*.62,w*.26),t);
  VES.dish(hx,'tortillas',w*.79,h*.6,Math.min(h*.66,w*.28),t);
  ART.ing(hx,'limon',w*.62,h*.86,R*.55);ART.ing(hx,'chile',w*.38,h*.88,R*.8);ART.ing(hx,'jitomate',w*.07,h*.86,R*.6)}
function drawHome(){
  const cnt=cookedCount(),done=Object.keys(cnt).length,lastId=store.get('qk-last',null),sv=lastId?KITCHEN.saveOf(lastId):null;
  $('cCont').hidden=!sv;if(sv){const r=RECIPE[lastId];$('cContT').textContent=r.es;$('cContSub').textContent=`Continue · step ${Math.min(sv.si+1,r.steps.length)} of ${r.steps.length}`;drawDishIcon($('cContIc'),lastId)}
  $('cStart').hidden=!!RES.size||!!sv;if(!$('cStart').hidden)drawDishIcon($('cStartIc'),'limon');
  const dId=dailyId(),dr=RECIPE[dId],cookedToday=[...RES.values()].some(r=>r.day===today()&&r.recipe===dId);
  $('cDailySub').textContent=dr.es+(cookedToday?' · cooked today ✓':' · '+dr.en);drawDishIcon($('cDailyIc'),dId);
  $('cBookSub').textContent=`${done} of ${RECIPES.length} recipes cooked`;$('cBookBar').style.width=Math.round(done/RECIPES.length*100)+'%';drawDishIcon($('cBookIc'),'conchas');
  const m=KITCHEN.metAll(),nw=Object.keys(WORDS).length,mw=Object.keys(WORDS).filter(k=>m[k]).length;$('cWordsSub').textContent=mw?`${mw} of ${nw} words met`:'Kitchen Spanish';
  const wc=$('cWordsIc'),d2=Math.min(2.5,devicePixelRatio||1);wc.width=58*d2;wc.height=58*d2;const c=wc.getContext('2d');c.setTransform(d2,0,0,d2,0,0);ART.ing(c,'cilantro',20,30,40);ART.ing(c,'limon',40,38,26);ART.ing(c,'ajo',38,18,20);
  sizeHero();
}
$('cCont').addEventListener('click',()=>{const id=store.get('qk-last',null);if(id)cook(id,false)});
$('cStart').addEventListener('click',()=>cook('limon',true));
$('cDaily').addEventListener('click',()=>openRecipe(dailyId()));
$('cBook').addEventListener('click',()=>{SND.fx('page');show('book')});
$('cWords').addEventListener('click',()=>{SND.fx('page');show('words')});
$('hStats').addEventListener('click',()=>{SND.fx('page');show('stats')});
$('hHelp').addEventListener('click',()=>{$('helpM').hidden=false;SND.fx('page')});
$('hStyle').addEventListener('click',openStyle);$('kStyle').addEventListener('click',openStyle);
['bBack','wBack','sBack'].forEach(id=>$(id).addEventListener('click',()=>{$('csvBox').innerHTML='';show('home')}));

/* ---------- cookbook ---------- */
function drawBook(){const cnt=cookedCount(),sv=KITCHEN.saves();$('bCount').textContent=`${Object.keys(cnt).length}/${RECIPES.length}`;
  $('bList').innerHTML=BOOK.map(ch=>`<div class="chap"><b>${esc(ch.es)}</b>${OPT.english?`<span>${esc(ch.en)}</span>`:''}</div>`+ch.recipes.map(r=>{const n=cnt[r.id]||0,s=sv[r.id];
    const badge=s?`<span class="badge prog">Step ${Math.min(s.si+1,r.steps.length)}</span>`:n>=3?`<span class="badge house">${n}×</span>`:n?`<span class="badge">${n}×</span>`:`<span class="badge">New</span>`;
    return`<button class="rrow" data-r="${r.id}"><canvas class="${n?'':'new'}" data-ic="${r.id}"></canvas><div><b>${esc(r.es)}</b>${OPT.english?`<span>${esc(r.en)}</span>`:''}</div>${badge}</button>`}).join('')).join('');
  $('bList').querySelectorAll('canvas[data-ic]').forEach(cv=>drawDishIcon(cv,cv.dataset.ic));
  $('bList').querySelectorAll('.rrow').forEach(b=>b.addEventListener('click',()=>openRecipe(b.dataset.r)))}
function recipeWords(r){const ing=new Set(),tools=new Set();for(const s of r.steps)for(const k of STEPS.wordsOf(s,r)){if(WORDS[k].t==='i')ing.add(k);else if(WORDS[k].t==='u')tools.add(k)}for(const g of r.garnish)ing.delete(g);return{ing:[...ing],tools:[...tools]}}
const chip=k=>`<button class="chip" data-w="${k}"><b>${esc(WORDS[k].es)}</b>${OPT.english?`<small>${esc(WORDS[k].en)}</small>`:''}</button>`;
function bindChips(root){root.querySelectorAll('.chip[data-w]').forEach(b=>b.addEventListener('click',()=>{say(WORDS[b.dataset.w].es);b.classList.add('said');setTimeout(()=>b.classList.remove('said'),600)}))}
function openRecipe(id){const r=RECIPE[id],cnt=cookedCount()[id]||0,sv=KITCHEN.saveOf(id),w=recipeWords(r);SND.fx('page');
  $('recipeM').hidden=false;$('rName').textContent=r.es;$('rEn').textContent=r.en;$('rEn').hidden=!OPT.english;
  $('rIng').innerHTML=w.ing.map(chip).join('');$('rTools').innerHTML=w.tools.map(chip).join('');bindChips($('recipeM'));
  const last=results().find(x=>x.recipe===id);
  $('rMeta').textContent=`${r.steps.length} steps`+(cnt?` · cooked ${cnt===1?'once':cnt+' times'}`:'')+(cnt>=3?' · a house recipe':'');
  requestAnimationFrame(()=>drawPlate($('rPic'),id,last?parseG(last.g):[]));
  $('rBtns').innerHTML=sv?`<button class="big soft" id="rOver">Start over</button><button class="big" id="rGo">Continue · step ${Math.min(sv.si+1,r.steps.length)}</button>`:`<button class="big" id="rGo">Cocinar</button>`;
  $('rGo').addEventListener('click',()=>cook(id,false));if($('rOver'))$('rOver').addEventListener('click',()=>cook(id,true))}
$('rName').addEventListener('click',()=>say($('rName').textContent));

/* ---------- cooking ---------- */
function cook(id,fresh){closeAll();SND.init();show('cook');requestAnimationFrame(()=>KITCHEN.open(id,fresh,finished))}
$('kBack').addEventListener('click',()=>{KITCHEN.leave();show('book')});
function finished(res){RES.set(res.id,res);saveRes();queueUp(res);const r=RECIPE[res.recipe],n=cookedCount()[r.id];
  $('endM').hidden=false;$('endName').textContent=r.es+(OPT.english?' · '+r.en:'');
  $('endLine').textContent=`${dur(res.secs)} in the kitchen`+(res.words?` · ${plural(res.words,'new word')}`:'');
  $('endRib').innerHTML=n===1?'<span class="ribbon">New in your recetario</span>':n===3?'<span class="ribbon">Receta de la casa · a house recipe</span>':`<span class="ribbon">Cooked ${n} times</span>`;
  const nx=RECIPES.find(x=>!cookedCount()[x.id]);$('endNext').textContent=nx?nx.es:'Home';$('endNext').dataset.r=nx?nx.id:'';
  requestAnimationFrame(()=>drawPlate($('endPic'),r.id,parseG(res.g)));setTimeout(()=>say('¡Buen provecho!'),500)}
$('endT').addEventListener('click',()=>say('¡Buen provecho!'));
$('endBook').addEventListener('click',()=>{$('endM').hidden=true;show('book')});
$('endNext').addEventListener('click',()=>{$('endM').hidden=true;const id=$('endNext').dataset.r;if(id){show('book');openRecipe(id)}else show('home')});

/* ---------- words ---------- */
let wTab='i';
function drawWords(){const m=KITCHEN.metAll(),keys=Object.keys(WORDS),met=keys.filter(k=>m[k]).length;$('wCount').textContent=`${met}/${keys.length}`;
  $('wTabs').innerHTML=[['i','Ingredientes'],['u','Utensilios'],['v','Verbos']].map(([k,n])=>`<button data-k="${k}" aria-pressed="${wTab===k}">${n}</button>`).join('');
  $('wTabs').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{wTab=b.dataset.k;SND.fx('tap');drawWords()}));
  const list=keys.filter(k=>WORDS[k].t===wTab).sort((a,b)=>(!m[a])-(!m[b])||bare(a).localeCompare(bare(b),'es'));
  $('wList').innerHTML=list.map(k=>{const w=WORDS[k];return`<button class="wrow${m[k]?'':' unmet'}" data-w="${k}"><b>${esc(w.es)}</b><svg class="i"><use href="#i-say"/></svg><span>${esc(w.en)}</span>${w.note&&m[k]?`<small>${esc(w.note)}</small>`:''}</button>`}).join('');
  $('wList').querySelectorAll('.wrow').forEach(b=>b.addEventListener('click',()=>say(WORDS[b.dataset.w].es)))}

/* ---------- results ---------- */
function renderStats(){const all=results(),st=streaks(),cnt=cookedCount(),m=KITCHEN.metAll();
  const T=[[num(all.length),'Dishes cooked'],[`${Object.keys(cnt).length}/${RECIPES.length}`,'Recipes'],[num(st.cur),'Day streak'],[num(st.best),'Best streak'],
    [dur(all.reduce((s,r)=>s+r.secs,0)),'In the kitchen'],[`${Object.keys(WORDS).filter(k=>m[k]).length}/${Object.keys(WORDS).length}`,'Words met'],[num(Object.values(cnt).filter(n=>n>=3).length),'House recipes']];
  $('sTiles').innerHTML=T.map(([b,s])=>`<div class="tile"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  $('sRec').innerHTML=RECIPES.filter(r=>cnt[r.id]).map(r=>{const rs=all.filter(x=>x.recipe===r.id),avg=rs.reduce((s,x)=>s+x.secs,0)/rs.length;return`<div class="li"><span>${esc(r.es)}<br><small>${esc(r.en)}</small></span><span class="r">${rs.length}×<br><small>${dur(avg)} avg</small></span></div>`}).join('')||'<div class="empty">Nothing cooked yet.</div>';
  $('sList').innerHTML=all.slice(0,40).map(r=>{const d=new Date(r.at);return`<div class="li"><span>${esc(RECIPE[r.recipe].es)}<br><small>${d.toLocaleDateString('en-US',{month:'short',day:'numeric'})} ${d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</small></span><span class="r">${dur(r.secs)}<br><small>${r.words?plural(r.words,'new word'):''}</small></span></div>`}).join('')||'<div class="empty">Your dishes show here.</div>'}
const p2=n=>String(n).padStart(2,'0');
function csv(){const rows=['date,recipe,seconds,steps,words,day,garnish'];for(const r of results().reverse()){const d=new Date(r.at);rows.push([`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`,r.recipe,r.secs,r.steps,r.words,r.day,r.g].join(','))}return rows.join('\n')}
$('csvBtn').addEventListener('click',async()=>{const text=csv();let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){}
  $('csvBox').innerHTML=`<p class="note">${ok?'Copied. ':''}You can also select the text below.</p><textarea readonly></textarea>`;$('csvBox').querySelector('textarea').value=text});
$('impBtn').addEventListener('click',()=>{$('csvBox').innerHTML='<p class="note">Paste results copied from Quiet Kitchen on another device.</p><textarea id="impText" placeholder="date,recipe,..."></textarea><div class="btns" style="margin-top:8px"><button id="impGo">Add these results</button></div>';
  $('impGo').addEventListener('click',()=>{const n=importCSV($('impText').value);$('csvBox').innerHTML=`<p class="note">${n?`Added ${plural(n,'result')}.`:'No new results found.'}</p>`})});
function importCSV(text){const key=r=>r.recipe+'|'+Math.floor(r.at/60000);const have=new Set([...RES.values()].map(key));let n=0;
  for(const line of String(text).split(/\r?\n/)){const f=line.split(',').map(x=>x.trim());if(f.length<6)continue;const m=f[0].match(/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/);if(!m)continue;
    const at=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime();const r=clean({id:'imp-'+at.toString(36)+'-'+f[1],at,recipe:f[1],secs:f[2],steps:f[3],words:f[4],day:f[5],g:f[6]||''});
    if(!r||RES.has(r.id)||have.has(key(r)))continue;have.add(key(r));RES.set(r.id,r);queueUp(r);n++}
  saveRes();renderStats();return n}
let resetArm=null;const deleting=new Set();
$('resetBtn').addEventListener('click',async()=>{const b=$('resetBtn');if(!RES.size)return;if(!resetArm){b.textContent='Clear all?';resetArm=setTimeout(()=>{resetArm=null;b.textContent='Clear'},4000);return}
  clearTimeout(resetArm);resetArm=null;b.textContent='Clear';const ids=[...RES.keys()];ids.forEach(id=>deleting.add(id));RES.clear();up.length=0;saveRes();renderStats();if(col)for(const id of ids){try{await col.doc(id).delete()}catch(e){}}});

/* ---------- sync to the Claude account when this runs as a Claude artifact ---------- */
let col=null,upBusy=false;const up=[];
const SYNC={local:'Results are saved on this device.',loading:'Loading your saved results…',slow:"Can't reach your saved results yet. Showing this device's copy.",synced:'Results sync to your Claude account, so they follow you across devices.',error:'Syncing stopped. Results are still saved on this device.',full:'Your results storage is full. New results are saved on this device only.'};
const setSync=k=>{$('sync').textContent=SYNC[k]};
function queueUp(r){if(col&&!up.includes(r)){up.push(r);pump()}}
async function pump(){if(upBusy)return;upBusy=true;while(up.length){const r=up.shift();if(!RES.has(r.id))continue;const{synced,...body}=r;void synced;for(let k=0;k<2;k++){try{await col.doc(r.id).set(body);const c=RES.get(r.id);if(c){c.synced=true;saveRes()}break}catch(e){if(e&&e.code==='unavailable'&&!k){await new Promise(z=>setTimeout(z,800+Math.random()*1200));continue}setSync(e&&e.code==='quota_exceeded'?'full':'error');up.length=0;break}}}upBusy=false}
(async()=>{try{
  if(!window.claude||!window.claude.use)return;
  const db=await window.claude.use('db'),user=await window.claude.use('user');if(!db||!user)return;
  const uid=await user.id();if(!uid)return;col=db.collection('data/users/'+uid);/* private to each player */setSync('loading');
  const tm=setTimeout(()=>setSync('slow'),10000);
  col.onSnapshot(snap=>{const ids=new Set();for(const d of snap.docs){if(deleting.has(d.id))continue;const c=clean({...d.data(),id:d.id});if(!c)continue;c.synced=true;ids.add(c.id);RES.set(c.id,c)}
    if(!snap.metadata.fromCache){clearTimeout(tm);setSync('synced');for(const r of[...RES.values()]){if(ids.has(r.id))continue;if(r.synced&&!snap.metadata.hasPendingWrites)RES.delete(r.id);else if(!r.synced)queueUp(r)}}
    saveRes();if(view==='stats')renderStats();if(view==='home')drawHome();if(view==='book')drawBook()},()=>{clearTimeout(tm);setSync('error')});
}catch(e){setSync('local')}})();

/* ---------- style and sound ---------- */
const STYLES=[['talavera','Talavera'],['terracota','Terracota'],['jardin','Jardín'],['noche','Noche'],['bold','High contrast']];
const darkStyle=()=>OPT.style==='noche'||OPT.style==='bold';
function applyStyle(){document.body.className='st-'+OPT.style;
  // a chosen background (the same set as Solitaire's tables) sits behind the screens; the counter keeps its own look
  const edge=BACKDROP.set(OPT.bg,OPT.bgmove,darkStyle());
  const tc=edge||{talavera:'#f3ead8',terracota:'#f2d7bd',jardin:'#e8efd9',noche:'#2a2f45',bold:'#000'}[OPT.style];document.querySelector('meta[name=theme-color]').content=tc;BACKDROP.bars(tc);heroBg=null}
function openStyle(){$('styleM').hidden=false;SND.init();SND.fx('page');syncStyle()}
function syncStyle(){
  BACKDROP.picker($('bgSet'),{value:OPT.bg,move:OPT.bgmove,night:darkStyle(),orig:{name:'Original',bg:'linear-gradient(170deg,var(--bg1),var(--bg2))'},accent:'var(--acc)',swClass:'sw',rowClass:'row',
    onChange:(v,mv)=>{OPT.bg=v;OPT.bgmove=mv;saveOPT();applyStyle();syncStyle();KITCHEN.restyle();SND.fx('tap')}});
  $('stOpts').innerHTML=STYLES.map(([k,n])=>`<button data-k="${k}" aria-pressed="${OPT.style===k}">${n}</button>`).join('');
  $('stOpts').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{OPT.style=b.dataset.k;saveOPT();applyStyle();syncStyle();KITCHEN.restyle();SND.fx('tap')}));
  $('rateOpts').innerHTML=[[.7,'Slow'],[.9,'Normal']].map(([v,n])=>`<button data-v="${v}" aria-pressed="${Math.abs(SO.rate-v)<.05}">${n}</button>`).join('');
  $('rateOpts').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{SO.rate=+b.dataset.v;saveSO();syncStyle();VOICE.speak('la tortilla')}));
  document.querySelectorAll('#styleM .sw:not([data-bdxmove])').forEach(b=>{const o=b.dataset.o,s=b.dataset.s,p=b.dataset.p;b.setAttribute('aria-checked',String(o?!!OPT[o]:s?SO[s]!==false:!!PLAY[p]))});
  $('vol').value=SO.vol;
  const vs=VOICE.voices();if(!VOICE.isApp&&vs.length>1){$('voiceBox').innerHTML='<div class="row"><span>Voice</span></div><div class="opts" id="vOpts">'+vs.slice(0,6).map(v=>`<button data-n="${esc(v.name)}" aria-pressed="${(SO.voiceName||(VOICE.pick()||{}).name)===v.name}">${esc(v.name.replace(/Microsoft |Google |Online|\(Natural\)| - .*$/g,'').trim().slice(0,22))} <small>${esc(v.lang)}</small></button>`).join('')+'</div>';
    $('vOpts').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{SO.voiceName=b.dataset.n;saveSO();syncStyle();VOICE.speak('el molcajete')}))}
  else $('voiceBox').innerHTML=VOICE.hasSpanish()?'':'<p class="note" style="text-align:left">No Spanish voice found on this phone. In Android settings, under Text-to-speech, add Spanish (Mexico or United States).</p>';
}
document.querySelectorAll('#styleM .sw:not([data-bdxmove])').forEach(b=>b.addEventListener('click',()=>{const o=b.dataset.o,s=b.dataset.s,p=b.dataset.p;
  if(o){OPT[o]=!OPT[o];saveOPT();KITCHEN.restyle()}else if(s){SO[s]=SO[s]===false;saveSO();SND.apply();if(s==='words'&&SO.words)VOICE.speak('la cebolla')}else{PLAY[p]=!PLAY[p];savePLAY();if(p==='vib'&&PLAY.vib)buzz(30)}syncStyle();SND.fx('tap')}));
$('vol').addEventListener('input',()=>{SO.vol=+$('vol').value;saveSO();SND.apply()});$('vol').addEventListener('change',()=>SND.test());
$('tipsAgain').addEventListener('click',()=>{PLAY.seen={};savePLAY();$('tipsAgain').textContent='Tips will show again';SND.fx('tap')});
$('helpStart').addEventListener('click',()=>cook('limon',!KITCHEN.saveOf('limon')));

/* ---------- one loop draws whatever is on screen ---------- */
let lastT=performance.now(),fr=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-lastT)/1000);lastT=now;const t=now/1000;fr++;
  if(view==='cook')KITCHEN.frame(dt,t);else if(view==='home'&&fr%2===0)drawHero(t)}

/* ---------- start ---------- */
TS=textScale();KITCHEN.setup();applyStyle();show('home');requestAnimationFrame(loop);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(view==='home')drawHome()}).catch(()=>{});
addEventListener('resize',()=>{if(view==='home')drawHome();if(view==='book')drawBook()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)KITCHEN.persist()});
document.addEventListener('pointerdown',()=>SND.init(),{once:true});
/* open a screen straight from a link such as index.html#daily (the Android app's shortcuts use this) */
function deepLink(){const h=location.hash.slice(1);if(!h)return;closeAll();if(view==='cook')KITCHEN.leave();
  if(h==='daily'){show('home');openRecipe(dailyId())}else if(h==='book')show('book');else if(h==='words')show('words');else if(h==='continue'){const id=store.get('qk-last',null);if(id&&KITCHEN.saveOf(id))cook(id,false);else show('home')}}
deepLink();addEventListener('hashchange',deepLink);
/* Android back button: close whatever is open, then step back towards the home screen. Returns false at home. */
window.__back=()=>{const open=[...document.querySelectorAll('.modal')].filter(m=>!m.hidden);
  if(open.length){const m=open[open.length-1];if(m.id==='endM'){$('endBook').click();return true}m.hidden=true;return true}
  if(view==='cook'){$('kBack').click();return true}
  if(view!=='home'){$('csvBox').innerHTML='';show('home');return true}return false};
window.__pause=()=>KITCHEN.persist();
window.__qk={RES,cook,openRecipe,KITCHEN,results,streaks,dailyId,importCSV,csv};
