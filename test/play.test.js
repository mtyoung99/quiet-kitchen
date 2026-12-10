/* Plays every step of every recipe in node with the same gestures the hint hand shows,
   and checks each one can be finished, saved and resumed, with no errors while drawing.
   node test/play.test.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
// a pretend canvas: every drawing call does nothing
const grad={addColorStop(){}};
const ctx=new Proxy({},{get(t,k){if(k in t)return t[k];if(k==='createLinearGradient'||k==='createRadialGradient')return()=>grad;if(k==='measureText')return s=>({width:String(s).length*7});if(k==='getImageData')return()=>({data:[]});return()=>{}},set(t,k,v){t[k]=v;return true}});
const sandbox={console,Math,Date,JSON,Object,Array,Map,Set,Number,String,parseInt,isNaN};vm.createContext(sandbox);
for(const f of['words.js','recipes.js','art.js','vessels.js','steps.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',f),'utf8').replace(/^const (\w+)=/gm,'var $1='),sandbox,{filename:f});
const{STEPS,RECIPES,POT,WORDS}=sandbox;
let fails=0,checks=0;const ok=(c,m)=>{checks++;if(!c){fails++;console.log('FAIL',m)}};
const sizes=[[360,470],[300,360],[412,600]];
function kitchen(W,H,rec){const said=[],fx={};return{W,H,th:Math.min(60,Math.max(26,H*.11)),fs:13,pots:{},t:0,dpr:1,recipe:rec,
  fx:n=>{fx[n]=(fx[n]||0)+1},buzz(){},say:w=>said.push(w),changed(){},canvas:(w,h)=>({width:w,height:h,getContext:()=>ctx}),_said:said,_fx:fx}}
function run(rec,W,H){
  const K=kitchen(W,H,rec);let gestures=0;
  for(let si=0;si<rec.steps.length;si++){
    const step=rec.steps[si],kind=STEPS.KINDS[step.k];ok(kind,rec.id+' step '+si+' has a kind '+step.k);if(!kind)return;
    let st=kind.init(step,K,null);const tick=(sec)=>{for(let t=0;t<sec;t+=.05){K.t+=.05;kind.tick(st,K,.05,step)}};
    const P=(x,y)=>({x,y});let n=0,resumed=false;
    while(!kind.done(st,step,K)&&n<400){n++;
      const d=kind.demo(st,K,step);kind.draw(st,K,ctx,step);
      if(d){gestures++;const dn=p=>kind.down(st,K,P(...p),step),mv=p=>kind.move(st,K,P(...p),step),up=p=>kind.up(st,K,P(...p),step);
        if(d.k==='tap'){dn(d.a);tick(.05);up(d.a)}
        else if(d.k==='hold'){dn(d.a);tick(d.ms/1000);up(d.a)}
        else if(d.k==='drag'){dn(d.a);for(let i=1;i<=12;i++){mv([d.a[0]+(d.b[0]-d.a[0])*i/12,d.a[1]+(d.b[1]-d.a[1])*i/12]);if(!d.fast)tick(.02)}if(d.hold)tick(d.hold/1000);up(d.b)}
        else if(d.k==='circle'){const[cx,cy]=d.c;dn([cx+d.rx,cy]);for(let i=1;i<=24;i++){const a=i/24*Math.PI*2;mv([cx+Math.cos(a)*d.rx,cy+Math.sin(a)*d.ry])}up([cx+d.rx,cy])}
        else if(d.k==='rub'){dn(d.a);for(let r=0;r<4;r++){const[A,B]=r%2?[d.b,d.a]:[d.a,d.b];for(let i=1;i<=6;i++)mv([A[0]+(B[0]-A[0])*i/6,A[1]+(B[1]-A[1])*i/6])}up(d.a)}
        else if(d.k==='zig'){dn(d.a);for(let r=0;r<=6;r++){const y=d.a[1]+(d.b[1]-d.a[1])*r/6;for(let i=0;i<=8;i++){const x=r%2?d.b[0]+(d.a[0]-d.b[0])*i/8:d.a[0]+(d.b[0]-d.a[0])*i/8;mv([x,y])}}up(d.b)}
        tick(.6);
      }else{tick(.5)}
      // halfway through, save and resume as if the app had been closed
      if(!resumed&&kind.prog(st,step,K)>.3&&kind.prog(st,step,K)<.9&&step.k!=='serve'){resumed=true;const sv=JSON.parse(JSON.stringify(kind.save(st)));const pots=JSON.parse(JSON.stringify(K.pots));K.pots=pots;const before=kind.prog(st,step,K);st=kind.init(step,K,sv);const after=kind.prog(st,step,K);ok(after>=before-.2,`${rec.id} step ${si} (${step.k}) resumes near where it was: ${before.toFixed(2)} -> ${after.toFixed(2)}`)}
      if(step.k==='serve'&&kind.canFinish(st)){if(!st.g.length&&rec.garnish.length)continue;st.fin=true}
    }
    ok(kind.done(st,step,K),`${rec.id} [${W}x${H}] step ${si+1} (${step.k}: ${step.es}) finishes (after ${n} tries)`);
    kind.draw(st,K,ctx,step);if(kind.finish)kind.finish(st,K,step);
    const w=STEPS.wordsOf(step,rec);ok(w.length>0,rec.id+' step '+si+' has words');for(const x of w)ok(WORDS[x],'word '+x);
    ok(typeof step.es==='string'&&step.es.length<60,rec.id+' step '+si+' instruction short enough');
  }
  return{gestures,said:K._said,fx:K._fx,pots:K.pots};
}
for(const[W,H]of sizes){for(const rec of RECIPES){try{const r=run(rec,W,H);if(W===360)console.log(`${rec.id.padEnd(12)} ${rec.steps.length} steps, ${r.gestures} gestures, says: ${[...new Set(r.said)].join(', ')}`)}catch(e){fails++;console.log('ERROR',rec.id,W,H,e.stack.split('\n').slice(0,4).join(' | '))}}}
// the drinks end up in the glass with the right colour
{const r=run(RECIPES.find(x=>x.id==='jamaica'),360,470);const c=POT.color(r.pots.vaso);ok(c&&c.c==='#a81c45','jamaica glass is red: '+(c&&c.c));ok(r.pots.vaso.ch.some(k=>k.k==='ice'),'ice in the glass')}
{const r=run(RECIPES.find(x=>x.id==='chocolate'),360,470);ok(r.pots.jarrito.foam>0,'chocolate keeps its foam in the mug')}
console.log(fails?`${fails} of ${checks} checks failed`:`all ${checks} checks passed`);process.exit(fails?1:0);
