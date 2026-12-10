/* The cooking steps. Each kind of step is a small touch activity with no timer and no way to fail.
   A kind has: init(step, K, saved) -> state, down/move/up(st, K, p) for one finger, tick(st, K, dt),
   draw(st, K, ctx), prog(st) 0..1, done(st), finish(st, K) (changes the pots), demo(st, K) (the gesture
   the hint hand shows, which the tests also play), save(st) -> JSON, words(step) -> word keys.
   K is the kitchen: {W, H, th (tile strip height), fs (label size), pots, t, fx(), buzz(), say(), changed(), canvas()}.
   No DOM here, so the tests can play every recipe in node. */
const STEPS=(()=>{
  const{TAU,mix,shade,rgba,rng,E,fillE,line,rrect}=ART;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const D=(a,b,c,d)=>Math.hypot(a-c,b-d);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const itemOf=it=>typeof it==='string'?{w:it}:{...it};
  const wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
  const rnd=Math.random;
  const pot=(K,name)=>K.pots[name]||(K.pots[name]=POT.make());
  /* the main working area, below the strip of tiles */
  function stage(K,dy=.45,kr=.3,kw=.37){const top=K.th||0,h=K.H-top;return{cx:K.W/2,cy:top+h*dy,R:Math.max(30,Math.min(K.W*kw,h*kr))}}
  /* a row of things to pick up along the bottom */
  function tray(K,n){const top=K.th||0,h=K.H-top,s=Math.min((K.W-12)/n*.82,h*.2,96),lab=(K.fs||13)*2.6,y=K.H-lab-s*.5,gap=K.W/n;return Array.from({length:n},(_,i)=>({x:gap*(i+.5),y,s}))}
  /* a word label drawn on the counter, wrapped onto two lines if needed */
  function label(c,K,text,x,y,maxW){
    const fs=K.fs||13;c.save();c.font=`600 ${fs}px Outfit,system-ui,sans-serif`;c.textAlign='center';c.textBaseline='top';
    let lines=[text];if(c.measureText(text).width>maxW){const w=text.split(' ');let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' ');const m=Math.max(c.measureText(a).width,c.measureText(b).width);if(!best||m<best[0])best=[m,a,b]}if(best)lines=[best[1],best[2]]}
    const lw=Math.min(maxW+8,Math.max(...lines.map(l=>c.measureText(l).width))+12),lh=fs*1.2,h=lh*lines.length+4;
    c.fillStyle='rgba(30,18,8,.55)';rrect(c,x-lw/2,y,lw,h,Math.min(10,h/2));c.fill();c.fillStyle='#fff';
    lines.forEach((l,i)=>{let f=fs;c.font=`600 ${f}px Outfit,system-ui,sans-serif`;while(c.measureText(l).width>maxW&&f>9){f--;c.font=`600 ${f}px Outfit,system-ui,sans-serif`}c.fillText(l,x,y+2+i*lh)});c.restore();
  }
  const wordOf=k=>WORDS[k]?WORDS[k].es:k;
  /* a soft glowing ring: "this one is ready" */
  function glow(c,x,y,r,t,col='#ffd36b'){c.save();c.globalAlpha=.35+.25*Math.sin(t*5);c.strokeStyle=col;c.lineWidth=Math.max(2,r*.08);E(c,x,y,r,r*.75);c.stroke();c.restore()}
  function sparkle(c,x,y,r,t){c.save();c.fillStyle='#fff6c8';for(let i=0;i<5;i++){const a=i/5*TAU+t*2,d=r*(.8+.2*Math.sin(t*6+i));c.globalAlpha=.8;c.beginPath();const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,s=r*.12;c.moveTo(px,py-s);c.lineTo(px+s*.3,py-s*.3);c.lineTo(px+s,py);c.lineTo(px+s*.3,py+s*.3);c.lineTo(px,py+s);c.lineTo(px-s*.3,py+s*.3);c.lineTo(px-s,py);c.lineTo(px-s*.3,py-s*.3);c.closePath();c.fill()}c.restore()}

  /* ---------- what an ingredient puts into a pot ---------- */
  const FLESH={jitomate:['#d93a2b','#e8574a'],cebolla:['#f6f1e2','#efe6cc'],chile:['#3c8a35','#58a64a'],tomateverde:['#8fb440','#a9c95a'],nuez:['#8a5530','#a86a3c'],chocolate:['#5a321e','#6a3c24'],ajo:['#f3ede0'],aguacate:['#c9df84','#b5d06a'],limon:['#d8e78a'],bolillo:['#f4e6c6'],platano:['#f7d877'],cilantro:['#4f9a3c']};
  const LIQ={agua:['#a9d6f0',.3,.42],leche:['#f7f3ea',.32,1],aceite:['#e2b53b',.1,.7],vainilla:['#5a2e14',.02,.9],crema:['#fbf8ef',.1,1],salsaverde:['#6f9a36',.3,1]};
  const SOL={azucar:['grain',['#ffffff','#f4efe2'],10,.7],sal:['grain',['#f8f8f4'],6,.5],levadura:['pile',['#c9a46a'],1,.6],harina:['pile',['#fbf9f2'],1,1.1],masaharina:['pile',['#f1e2a6'],1,1.1],azucarglass:['pile',['#ffffff'],1,.8],
    arroz:['grain',['#f5f1e6','#e9e2cf'],22,1],frijoles:['bean',['#5a2e2a','#7a4038'],16,1],jamaica:['flower',['#7a1030','#9a1a3e'],9,1],pasas:['raisin',['#4a2a3a'],8,1],hielo:['ice',['#fff'],4,1],canela:['stick',['#8a5432'],1,1.2],
    epazote:['leaf',['#5b7f37','#4c6e2c'],6,1.4],cilantro:['leaf',['#4f9a3c','#3d8030'],8,1],mantequilla:['dice',['#fbe48a'],1,2.2],huevo:['yolk',['#fff'],1,1],pollo:['dice',['#e7c995'],6,1]};
  function addTo(C,it){
    const w=it.w,f=it.f,R=()=>{const a=rnd()*TAU,d=Math.sqrt(rnd())*.95;return[Math.cos(a)*d,Math.sin(a)*d]};
    const push=(k,cols,n,s,extra)=>{for(let i=0;i<n;i++){const[u,v]=R();C.ch.push(Object.assign({k,c:cols[i%cols.length],u,v,r:rnd(),s:s*(.85+rnd()*.3)},extra||{}))}};
    if(LIQ[w]){const[c,a,o]=LIQ[w];C.mix.push({c,a,o});return}
    if(f==='picado'){if(w==='cilantro')push('leaf',FLESH.cilantro.concat(['#3d8030']),9,1);else push('dice',FLESH[w]||['#ccc'],w==='chocolate'?6:10,w==='chocolate'?1.3:1);return}
    if(w==='aguacate'&&f==='mitad'){push('dice',FLESH.aguacate,4,2.4);return}
    if(SOL[w]&&!f){const[k,cols,n,s]=SOL[w];push(k,cols,n,s);return}
    push('whole',['#000'],1,w==='ajo'?.6:w==='cebolla'?1:.9,{w,f});
  }

  const KINDS={};

  /* ====================== add: drag things into a pot ====================== */
  KINDS.add={
    init(step,K,sv){return{items:step.items.map(itemOf).map((it,i)=>({...it,done:!!(sv&&sv.d&&sv.d[i])})),drag:-1,fly:[],pours:[]}},
    geo(st,K,step){return{g:stage(K,.34,.25,.34),slots:tray(K,st.items.length)}},
    down(st,K,p,step){const{slots}=this.geo(st,K,step);st.items.forEach((it,i)=>{if(it.done||it.fly||st.drag>=0)return;const s=slots[i];if(D(p.x,p.y,s.x,s.y)<s.s*.62){st.drag=i;st.px=p.x;st.py=p.y;st.ox=p.x-s.x;st.oy=p.y-s.y;st.mv=0;K.fx('pick')}})},
    move(st,K,p){if(st.drag<0)return;st.mv+=D(p.x,p.y,st.px,st.py);st.px=p.x;st.py=p.y},
    up(st,K,p,step){if(st.drag<0)return;const i=st.drag;st.drag=-1;const{g,slots}=this.geo(st,K,step),it=st.items[i];
      const x=p.x-st.ox,y=p.y-st.oy;
      if(st.mv<14||VES.hit(step.into,g,x,y,1.45)||VES.hit(step.into,g,p.x,p.y,1.45)){it.fly=true;st.fly.push({i,x:st.mv<14?slots[i].x:x,y:st.mv<14?slots[i].y:y,t:0})}
      else{it.back={x,y,t:0}}},
    tick(st,K,dt,step){
      for(const it of st.items)if(it.back){it.back.t+=dt/.3;if(it.back.t>=1)it.back=null}
      for(const f of st.fly){f.t+=dt/.42;if(f.t>=1&&!f.landed){f.landed=true;const it=st.items[f.i];it.done=true;it.fly=false;
        addTo(pot(K,step.into),it);st.pours.push({i:f.i,t:0});const w=it.w;
        K.fx(LIQ[w]?'pour':it.crack?'crack':SOL[w]&&(SOL[w][0]==='grain'||SOL[w][0]==='pile')?'sprinkle':w==='hielo'?'ice':'plop');K.buzz(8);K.say(w);K.changed()}}
      st.fly=st.fly.filter(f=>!f.landed);
      for(const q of st.pours)q.t+=dt/.7;st.pours=st.pours.filter(q=>q.t<1);
    },
    draw(st,K,c,step){
      const{g,slots}=this.geo(st,K,step),m=VES.mouth(step.into,g),sf=VES.surface(m,POT.level(pot(K,step.into)));
      VES.draw(c,step.into,g,pot(K,step.into),{t:K.t});
      // pouring: the thing tips over the pot for a moment
      for(const q of st.pours){const it=st.items[q.i],a=Math.sin(q.t*Math.PI),x=g.cx+g.R*.35,y=(m.top?m.y:m.yt)-g.R*.55;
        c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(-a*1.3);ART.ing(c,it.w,0,0,g.R*.75,{f:it.f});c.restore();
        const sy=m.top?sf.y:sf.y,lq=LIQ[it.w];c.save();c.globalAlpha=a*.9;
        if(lq){line(c,[[x-g.R*.25,y-g.R*.05],[x-g.R*.3,y+g.R*.2],[g.cx+g.R*.05,sy]],lq[0],Math.max(3,g.R*.08))}
        else{const R=rng(q.i+5);for(let k=0;k<10;k++){const ph=(q.t*2+R())%1;fillE(c,lerp(x-g.R*.2,g.cx+(R()-.5)*g.R*.4,ph),lerp(y,sy,ph),g.R*.03,g.R*.03,SOL[it.w]?SOL[it.w][1][0]:'#ccc')}}
        c.restore()}
      st.items.forEach((it,i)=>{if(it.done||it.fly||i===st.drag)return;const s=slots[i];let x=s.x,y=s.y;if(it.back){const e=ease(it.back.t);x=lerp(it.back.x,s.x,e);y=lerp(it.back.y,s.y,e)}
        ART.ing(c,it.w,x,y,s.s,{f:it.f,seed:i,pit:false});label(c,K,wordOf(it.w),s.x,s.y+s.s*.52,K.W/st.items.length-6)});
      for(const f of st.fly){const it=st.items[f.i],e=ease(f.t),tx=g.cx+g.R*.3,ty=(m.top?m.y:m.yt)-g.R*.5;c.save();c.globalAlpha=1-f.t*.3;ART.ing(c,it.w,lerp(f.x,tx,e),lerp(f.y,ty,e)-Math.sin(f.t*Math.PI)*g.R*.4,slots[f.i].s*(1-e*.25),{f:it.f});c.restore()}
      if(st.drag>=0){const it=st.items[st.drag];ART.ing(c,it.w,st.px-st.ox,st.py-st.oy,slots[st.drag].s*1.1,{f:it.f})}
    },
    prog:st=>st.items.filter(i=>i.done).length/st.items.length,
    done:st=>st.items.every(i=>i.done)&&!st.fly.length&&!st.pours.length,
    demo(st,K,step){const i=st.items.findIndex(it=>!it.done&&!it.fly);if(i<0)return null;const{g,slots}=this.geo(st,K,step),m=VES.mouth(step.into,g);return{k:'drag',a:[slots[i].x,slots[i].y],b:[g.cx,m.top?m.y:(m.yt+m.yb)/2]}},
    save:st=>({d:st.items.map(i=>i.done)}),
    words:step=>[...step.items.map(i=>itemOf(i).w),step.into]
  };

  /* ====================== chop: swipe down across the ingredient ====================== */
  const cache=new Map();
  function artCanvas(K,w,f,S,flesh){const key=w+f+S+(flesh||'');if(cache.has(key))return cache.get(key);if(cache.size>40)cache.clear();
    const cv=K.canvas(Math.ceil(S*1.4),Math.ceil(S*1.4)),c=cv.getContext('2d'),d=K.dpr||1;cv._s=S*1.4;
    if(cv.width!==Math.ceil(S*1.4*d)){cv.width=Math.ceil(S*1.4*d);cv.height=Math.ceil(S*1.4*d)}
    c.setTransform(d,0,0,d,0,0);ART.ing(c,w,S*.7,S*.7,S,{f,seed:3});if(flesh){c.globalCompositeOperation='source-in';c.fillStyle=flesh;c.fillRect(0,0,S*1.4,S*1.4)}cache.set(key,cv);return cv}
  KINDS.chop={
    init(step,K,sv){const items=step.items.map(itemOf),i=sv?sv.i:0,cuts=sv?sv.c.slice():[];return{items,i,cuts,knife:null,gather:items[i]&&cuts.length>=(items[i].cuts||1)?{t:0}:null,slide:0,sw:null,open:{}}},
    geo(st,K){const g=stage(K,.47,.32,.4);return{g,S:g.R*1.3}},
    guides(st,K){const{g,S}=this.geo(st,K),it=st.items[st.i];if(!it)return[];const n=it.cuts||1,w=S*(it.w==='platano'||it.w==='chile'?.8:.6);return Array.from({length:n},(_,k)=>g.cx-w/2+(k+1)/(n+1)*w)},
    down(st,K,p){if(st.gather||st.i>=st.items.length)return;const{g}=this.geo(st,K);if(Math.abs(p.x-g.cx)<g.R*1.15&&Math.abs(p.y-g.cy)<g.R*.85)st.sw={xs:[p.x],y0:p.y,y1:p.y,x0:p.x}},
    move(st,K,p){if(!st.sw)return;st.sw.xs.push(p.x);st.sw.y0=Math.min(st.sw.y0,p.y);st.sw.y1=Math.max(st.sw.y1,p.y)},
    up(st,K,p){const sw=st.sw;st.sw=null;if(!sw||st.gather)return;const{S}=this.geo(st,K);const dy=sw.y1-sw.y0,dx=Math.max(...sw.xs)-Math.min(...sw.xs);
      if(dy<S*.22&&(dy>12||dx>24))return; // a sideways drag: not a cut
      const x=sw.xs.reduce((a,b)=>a+b,0)/sw.xs.length,G=this.guides(st,K);let best=-1;G.forEach((gx,k)=>{if(st.cuts.includes(k))return;if(best<0||Math.abs(gx-x)<Math.abs(G[best]-x))best=k});
      if(best<0)return;st.cuts.push(best);st.knife={x:G[best],t:0};st.open[best]=0;K.fx('chop');K.buzz(12);if(st.cuts.length===1)K.say(st.items[st.i].w);K.changed();
      if(st.cuts.length>=(st.items[st.i].cuts||1))st.gather={t:-.35}},
    tick(st,K,dt){if(st.knife){st.knife.t+=dt/.28;if(st.knife.t>=1)st.knife=null}for(const k in st.open)st.open[k]=Math.min(1,st.open[k]+dt/.25);
      if(st.slide>0)st.slide=Math.max(0,st.slide-dt/.4);
      if(st.gather){st.gather.t+=dt/.7;if(st.gather.t>=1){st.gather=null;st.i++;st.cuts=[];st.open={};st.slide=1;K.changed()}}},
    resultOf(it){return it.res||((it.cuts||1)===1?'mitad':'picado')},
    drawResult(c,it,x,y,s,seed){const r=this.resultOf(it);
      if(r==='mitad'){ART.ing(c,it.w,x-s*.24,y,s*.6,{f:'mitad',pit:it.w==='aguacate',seed});ART.ing(c,it.w,x+s*.24,y,s*.6,{f:'mitad',seed:seed+1})}
      else if(r==='rebanada'){for(let k=0;k<(it.cuts||1)+1;k++)ART.ing(c,it.w,x-s*.3+(k%3)*s*.3,y-s*.1+Math.floor(k/3)*s*.22,s*.42,{f:'rebanada',seed:k})}
      else ART.ing(c,it.w,x,y,s*.8,{f:'picado',seed})},
    draw(st,K,c){
      const{g,S}=this.geo(st,K);VES.surfaceDraw(c,'tabla',g,K.t);
      // what's been cut so far waits at the top of the board
      st.items.slice(0,st.i).forEach((it,k)=>this.drawResult(c,it,g.cx+g.R*.78-k*g.R*.42,g.cy-g.R*.48,g.R*.42,k));
      const it=st.items[st.i];
      if(it){
        const ox=-st.slide*K.W*.6;
        if(st.gather&&st.gather.t>0){const e=ease(clamp(st.gather.t));const tx=g.cx+g.R*.78-st.i*g.R*.42,ty=g.cy-g.R*.48;this.drawResult(c,it,lerp(g.cx,tx,e*e),lerp(g.cy+S*.05,ty,e*e),lerp(S*.9,g.R*.42,e),st.i)}
        else{
          const cv=artCanvas(K,it.w,it.f,S),half=cv._s/2,G=this.guides(st,K),cut=st.cuts.map(k=>G[k]).sort((a,b)=>a-b);
          const bounds=[g.cx-half,...cut,g.cx+half],n=cut.length,gap=S*.045,d=cv.width/cv._s,fl=n?artCanvas(K,it.w,it.f,S,(FLESH[it.w]||['#eee'])[0]):null;
          for(let j=0;j<bounds.length-1;j++){const x0=bounds[j],x1=bounds[j+1],off=(j-n/2)*gap*(n?Math.min(1,...st.cuts.map(k=>st.open[k]==null?1:st.open[k])):0);
            const sx=(x0-(g.cx-half))*d,sw=Math.max(1,(x1-x0)*d);c.drawImage(cv,sx,0,sw,cv.height,x0+off+ox,g.cy-half,x1-x0,cv._s);
            if(j>0){const ew=Math.min(S*.035,x1-x0);c.drawImage(fl,sx,0,ew*d,cv.height,x0+off+ox,g.cy-half,ew,cv._s)}}
          if(!st.gather){c.save();c.setLineDash([5,6]);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;G.forEach((gx,k)=>{if(st.cuts.includes(k))return;c.beginPath();c.moveTo(gx+ox,g.cy-S*.48);c.lineTo(gx+ox,g.cy+S*.48);c.stroke()});c.restore()}
        }
        // the knife
        if(st.knife){const e=st.knife.t,y=g.cy-S*.75+Math.sin(Math.min(1,e*1.6)*Math.PI/2)*S*.65;VES.tool(c,'cuchillo',st.knife.x,y,S*.8,-Math.PI/2)}
        else VES.tool(c,'cuchillo',g.cx+g.R*.98,g.cy+g.R*.05,g.R*.85,-Math.PI/2);
      }
    },
    prog(st){const n=st.items.length,it=st.items[st.i];return Math.min(1,(st.i+(it?st.cuts.length/(it.cuts||1):0))/n)},
    done:st=>st.i>=st.items.length,
    demo(st,K){if(st.gather||st.i>=st.items.length)return null;const G=this.guides(st,K),k=G.findIndex((_,j)=>!st.cuts.includes(j)),{g,S}=this.geo(st,K);if(k<0)return null;return{k:'drag',a:[G[k],g.cy-S*.42],b:[G[k],g.cy+S*.42],fast:1}},
    save:st=>({i:st.i,c:st.cuts}),
    words:step=>[...new Set(step.items.map(i=>itemOf(i).w)),'cuchillo','tabla']
  };

  /* ====================== squeeze: press and hold the lime ====================== */
  KINDS.squeeze={
    init(step,K,sv){return{k:sv?sv.k:0,hold:0,on:false,t0:0,drops:[],toss:[],dt:0}},
    geo(st,K,step){const g=stage(K,.62,.24,.34),m=VES.mouth(step.into,g);const ly=(m.top?m.y-m.ry:m.yt)-g.R*.62;return{g,m,lx:g.cx,ly,S:g.R*.95}},
    down(st,K,p,step){const{lx,ly,S,g}=this.geo(st,K,step);if(st.k>=step.n)return;if(D(p.x,p.y,lx,ly)<S*1.1||p.y<g.cy){st.on=true;st.t0=K.t;K.fx('squeeze')}},
    up(st,K,p){if(st.on&&K.t-st.t0<.22)st.hold+=.3;st.on=false},
    move(){},
    tick(st,K,dt,step){
      const{g,m,lx,ly,S}=this.geo(st,K,step),sy=VES.surface(m,POT.level(pot(K,step.into))).y;
      if(st.on&&st.k<step.n){st.hold+=dt;st.dt+=dt;if(st.dt>.07){st.dt=0;st.drops.push({x:lx+(rnd()-.5)*S*.25,y:ly+S*.2,v:0})}}
      if(st.hold>=1&&st.k<step.n){st.k++;st.hold=0;st.toss.push({t:0,s:st.k%2?1:-1});const C=pot(K,step.into);C.mix.push({c:'#e2ec9e',a:.035,o:.55});K.fx('drip');K.buzz(10);if(st.k===1)K.say('limon');K.changed()}
      for(const d of st.drops){d.v+=dt*g.R*5;d.y+=d.v*dt}st.drops=st.drops.filter(d=>d.y<sy);
      for(const q of st.toss)q.t+=dt/.5;st.toss=st.toss.filter(q=>q.t<1);
    },
    draw(st,K,c,step){
      const{g,lx,ly,S}=this.geo(st,K,step);VES.draw(c,step.into,g,pot(K,step.into),{t:K.t});
      for(let k=st.k+1;k<step.n;k++)ART.ing(c,'limon',g.R*.32+(k-st.k-1)*g.R*.42,(K.th||0)+g.R*.45,g.R*.4,{f:'mitad'});
      for(const d of st.drops)fillE(c,d.x,d.y,S*.025,S*.04,'rgba(220,235,150,.9)');
      for(const q of st.toss){c.save();c.globalAlpha=1-q.t;ART.ing(c,'limon',lx+q.s*q.t*K.W*.4,ly-Math.sin(q.t*Math.PI)*S*.5+q.t*S,S*.6,{f:'exprimido'});c.restore()}
      if(st.k<step.n){const sq=st.on?.72+.06*Math.sin(K.t*20):1;c.save();c.translate(lx,ly);c.scale(1/Math.sqrt(sq),sq);ART.ing(c,'limon',0,0,S,{f:'mitad'});c.restore();
        // a ring that fills as you squeeze
        c.save();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(lx,ly,S*.62,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,st.hold));c.stroke();c.restore()}
    },
    prog:(st,step)=>Math.min(1,(st.k+Math.min(1,st.hold))/(step.n||1)),
    done:(st,step)=>st.k>=step.n&&!st.toss.length,
    demo(st,K,step){if(st.k>=step.n)return null;const{lx,ly}=this.geo(st,K,step);return{k:'hold',a:[lx,ly],ms:1200}},
    save:st=>({k:st.k}),
    words:step=>['limon',step.into]
  };

  /* ====================== stir: circle the spoon round the pot (or whisk side to side) ====================== */
  KINDS.stir={
    init(step,K,sv){const C=pot(K,step.in),base=POT.color(C);return{acc:sv?sv.a:0,rev:sv?sv.r:0,rot:0,on:false,last:null,p:null,q:0,base,lx:0,dir:0,trav:0,spin:0,tapT:-9}},
    geo(st,K,step){const g=stage(K,.48,.31,.36),m=VES.mouth(step.in,g);const c=m.top?{x:m.x,y:m.y+(m.flat?0:m.d*.3),k:m.ry/m.rx}:{x:g.cx,y:(m.yt+m.yb)/2+g.R*.2,k:.45};return{g,m,c}},
    ang(c,p){return Math.atan2((p.y-c.y)/c.k,p.x-c.x)},
    down(st,K,p,step){const{g,c}=this.geo(st,K,step);if(D(p.x,(p.y-c.y)/c.k+c.y,c.x,c.y)>g.R*1.9)return;st.on=true;st.p=p;st.last=this.ang(c,p);st.mv=0;st.lx=p.x;st.t0=K.t},
    move(st,K,p,step){if(!st.on)return;const{g,c}=this.geo(st,K,step);st.mv+=D(p.x,p.y,st.p.x,st.p.y);st.p=p;
      if(step.motion==='rub'){const dx=p.x-st.lx,s=Math.sign(dx);if(s&&s!==st.dir){if(st.trav>g.R*.18){st.rev++;K.fx('whisk');K.changed();if(st.rev===1)K.say('molinillo')}st.dir=s;st.trav=0}st.trav+=Math.abs(dx);st.spin+=dx*.08;st.lx=p.x;return}
      const r=D(p.x,(p.y-c.y)/c.k+c.y,c.x,c.y);const a=this.ang(c,p),d=wrap(a-st.last);st.last=a;
      if(r>g.R*.12&&Math.abs(d)<1.3){st.acc+=Math.abs(d);st.rot+=d;st.q+=Math.abs(d);if(st.q>Math.PI/2){st.q=0;K.fx(step.tool==='tejolote'?'grind':'stir');K.changed()}}},
    up(st,K,p,step){if(st.on&&st.mv<10){if(step.motion==='rub')st.rev+=.5;else{st.acc+=TAU*.15;st.tapT=K.t}K.fx(step.tool==='tejolote'?'grind':'stir')}st.on=false},
    tick(st,K,dt){if(K.t-st.tapT<.5)st.rot+=dt*4},
    display(st,K,step){const C=pot(K,step.in),pr=this.prog(st,step),D2={...C,mix:C.mix,ch:C.ch};
      if(step.to){const liq=POT.liquid(C);const from=st.base||{c:step.to,o:0};D2.mix=[{c:mix(from.c,step.to,pr),a:Math.max(liq,.25+.35*pr),o:lerp(from.o,step.o==null?.95:step.o,pr)}]}
      if(!step.keep)D2.ch=C.ch.map(k=>k.k==='ice'?k:{...k,s:(k.s||1)*(1-.85*pr),al:1-pr*.9});
      else D2.ch=C.ch.map(k=>k.k==='grain'||k.k==='pile'?{...k,al:1-pr}:k);
      if(step.motion==='rub')D2.foam=pr;return D2},
    draw(st,K,c,step){const{g,m,c:cc}=this.geo(st,K,step);const tool=step.tool||'cuchara';
      VES.draw(c,step.in,g,this.display(st,K,step),{rot:st.rot,t:K.t,steam:step.in==='olla'&&step.motion==='rub'?1:0});
      if(step.motion==='rub'){const x=st.on?clamp(st.p.x,g.cx-g.R*.6,g.cx+g.R*.6):g.cx;const top=m.top?m.y:m.yt;c.save();VES.tool(c,'molinillo',x,top+g.R*.05,g.R*1.15,-Math.PI/2);c.restore();
        c.save();c.globalAlpha=.5;for(let k=0;k<3;k++){const a=st.spin+k*2.1;fillE(c,x+Math.cos(a)*g.R*.12,top+g.R*.05,g.R*.03,g.R*.03,'#fff')}c.restore();return}
      if(st.on){const p=st.p;VES.tool(c,tool,p.x,p.y,g.R*(tool==='tejolote'?.9:1.05),tool==='tejolote'?-Math.PI/2:-1.15)}
      else{const a=st.rot-0.6,px=cc.x+Math.cos(a)*g.R*.45,py=cc.y+Math.sin(a)*g.R*.45*cc.k;VES.tool(c,tool,px,py,g.R*(tool==='tejolote'?.9:1.05),tool==='tejolote'?-Math.PI/2:-1.15)}
    },
    prog:(st,step)=>step.motion==='rub'?Math.min(1,st.rev/(step.n||10)):Math.min(1,st.acc/((step.turns||3)*TAU)),
    done(st,step){return this.prog(st,step)>=1},
    finish(st,K,step){const C=pot(K,step.in);if(step.to)POT.settle(C,step.to,step.o);
      if(!step.keep)C.ch=C.ch.filter(k=>k.k==='ice');else C.ch=C.ch.filter(k=>k.k!=='grain'&&k.k!=='pile');
      if(step.motion==='rub')C.foam=1},
    demo(st,K,step){const{g,c}=this.geo(st,K,step);if(step.motion==='rub')return{k:'rub',a:[g.cx-g.R*.45,c.y],b:[g.cx+g.R*.45,c.y]};const r=g.R*.5;return{k:'circle',c:[c.x,c.y],rx:r,ry:r*c.k}},
    save:st=>({a:+st.acc.toFixed(2),r:st.rev}),
    words:step=>[step.tool||'cuchara',step.in]
  };

  /* ====================== knead: push the dough ====================== */
  KINDS.knead={
    init(step,K,sv){return{k:sv?sv.k:0,d:null,sx:0,sy:0,half:0,dust:[]}},
    geo(st,K){const g=stage(K,.48,.32,.4);return{g,r:g.R*.6}},
    down(st,K,p){const{g,r}=this.geo(st,K);if(D(p.x,p.y,g.cx,g.cy)<r*1.6)st.d={x0:p.x,y0:p.y,mv:0,lx:p.x,ly:p.y}},
    move(st,K,p,step){const d=st.d;if(!d)return;const{r}=this.geo(st,K);d.mv+=D(p.x,p.y,d.lx,d.ly);d.lx=p.x;d.ly=p.y;
      let dx=p.x-d.x0,dy=p.y-d.y0;const L=Math.hypot(dx,dy);if(L>r*.62){dx*=r*.62/L;dy*=r*.62/L}st.sx=dx;st.sy=dy;
      if(Math.hypot(p.x-d.x0,p.y-d.y0)>r*.62&&st.k<step.n){st.k++;d.x0=p.x;d.y0=p.y;K.fx('knead');K.buzz(10);if(st.k===1)K.say('masa');K.changed();for(let i=0;i<5;i++)st.dust.push({x:p.x+(rnd()-.5)*r,y:p.y+(rnd()-.5)*r*.5,t:0})}},
    up(st,K,p,step){if(st.d&&st.d.mv<10&&st.k<step.n){st.half+=.5;K.fx('knead');if(st.half>=1){st.half=0;st.k++;K.changed()}}st.d=null},
    tick(st,K,dt){if(!st.d){st.sx*=Math.pow(.02,dt);st.sy*=Math.pow(.02,dt)}for(const q of st.dust)q.t+=dt;st.dust=st.dust.filter(q=>q.t<1)},
    draw(st,K,c,step){const{g,r}=this.geo(st,K);VES.surfaceDraw(c,'tabla',g,K.t);
      c.save();c.globalAlpha=.5;const R=rng(4);for(let i=0;i<30;i++)fillE(c,g.cx+(R()-.5)*g.R*1.6,g.cy+(R()-.5)*g.R*1,g.R*.04,g.R*.03,'#fbf8ef');c.restore();
      for(const q of st.dust){c.save();c.globalAlpha=1-q.t;fillE(c,q.x,q.y-q.t*10,3,3,'#fff');c.restore()}
      const pr=st.k/step.n,L=Math.hypot(st.sx,st.sy),a=Math.atan2(st.sy,st.sx);
      c.save();c.translate(g.cx+st.sx*.35,g.cy+st.sy*.35);c.rotate(a);c.scale(1+L/r*.55,1-L/r*.28);c.rotate(-a);
      ART.dough(c,0,0,r,mix('#e2d3a8',step.c||'#ecd58e',pr),.55*(1-pr)+.03,7+st.k,1,1);c.restore();
    },
    prog:(st,step)=>Math.min(1,(st.k+st.half*.5)/step.n),
    done:(st,step)=>st.k>=step.n,
    demo(st,K){const{g,r}=this.geo(st,K);return{k:'drag',a:[g.cx-r*.35,g.cy],b:[g.cx+r*.6,g.cy+r*.12]}},
    save:st=>({k:st.k}),
    words:()=>['masa','tabla']
  };

  /* ====================== shape: roll each piece of dough in little circles ====================== */
  const GOAL=TAU*1.4;
  KINDS.shape={
    init(step,K,sv){return{b:Array.from({length:step.n},(_,i)=>({a:sv&&sv.b?sv.b[i]||0:0,rot:0})),on:-1,last:0,q:0}},
    geo(st,K,step){const g=stage(K,.47,.32,.4);const{P,s}=VES.spots(step.on||'tabla',g,step.n);return{g,P,r:Math.min(s*.32,g.R*.36)}},
    down(st,K,p,step){const{P,r}=this.geo(st,K,step);let best=-1,bd=1e9;P.forEach((q,i)=>{if(st.b[i].a>=GOAL)return;const d=D(p.x,p.y,q[0],q[1]);if(d<bd){bd=d;best=i}});if(best>=0&&bd<r*2.4){st.on=best;st.last=Math.atan2(p.y-P[best][1],p.x-P[best][0]);st.mv=0;st.lp=p}},
    move(st,K,p,step){if(st.on<0)return;const{P}=this.geo(st,K,step),q=P[st.on],b=st.b[st.on];st.mv+=D(p.x,p.y,st.lp.x,st.lp.y);st.lp=p;const a=Math.atan2(p.y-q[1],p.x-q[0]),d=wrap(a-st.last);st.last=a;
      if(Math.abs(d)<1.4&&D(p.x,p.y,q[0],q[1])>3){b.a+=Math.abs(d);b.rot+=d;st.q+=Math.abs(d);if(st.q>Math.PI){st.q=0;K.fx('pat')}if(b.a>=GOAL){b.a=GOAL;K.fx('ball');K.buzz(10);K.changed();if(st.b.filter(x=>x.a>=GOAL).length===1)K.say('masa');st.on=-1}}},
    up(st,K,p){if(st.on>=0&&st.mv<10){const b=st.b[st.on];b.a=Math.min(GOAL,b.a+GOAL/3+.01);b.rot+=1;K.fx(b.a>=GOAL?'ball':'pat');K.changed()}st.on=-1},
    tick(){},
    draw(st,K,c,step){const{g,P,r}=this.geo(st,K,step);VES.surfaceDraw(c,step.on||'tabla',g,K.t);
      P.forEach((q,i)=>{const b=st.b[i],pr=b.a/GOAL;c.save();c.translate(q[0],q[1]);c.rotate(b.rot*.3);ART.dough(c,0,0,r*(1.1-pr*.15),step.c||'#ecd58e',.7*(1-pr),11+i*3,1+.25*(1-pr),1-.12*(1-pr));c.restore();if(pr>=1&&K.t%3<.6)sparkle(c,q[0],q[1],r*.9,K.t)})},
    prog:(st,step)=>st.b.reduce((s,b)=>s+Math.min(1,b.a/GOAL),0)/step.n,
    done:st=>st.b.every(b=>b.a>=GOAL),
    demo(st,K,step){const i=st.b.findIndex(b=>b.a<GOAL);if(i<0)return null;const{P,r}=this.geo(st,K,step);return{k:'circle',c:P[i],rx:r*.55,ry:r*.55}},
    save:st=>({b:st.b.map(b=>+b.a.toFixed(2))}),
    words:step=>['masa',step.on||'tabla']
  };

  /* ====================== press: pull the tortilla press closed ====================== */
  KINDS.press={
    init(step,K,sv){return{k:sv?sv.k:0,p:0,ph:'ready',d:null,flat:0,t:0}},
    geo(st,K){const g=stage(K,.52,.27,.33);return{g}},
    down(st,K,p){if(st.ph!=='ready')return;const{g}=this.geo(st,K);if(Math.abs(p.x-g.cx)<g.R*1.6&&p.y>g.cy-g.R*1.9&&p.y<g.cy+g.R*.9)st.d={y0:p.y,mv:0,t0:K.t,lx:p.x,ly:p.y}},
    move(st,K,p){if(!st.d||st.ph!=='ready')return;const{g}=this.geo(st,K);st.d.mv+=D(p.x,p.y,st.d.lx,st.d.ly);st.d.lx=p.x;st.d.ly=p.y;st.p=clamp((p.y-st.d.y0)/(g.R*.75));st.flat=Math.max(st.flat,st.p)},
    up(st,K){if(!st.d)return;const tap=st.d.mv<10;st.d=null;if(st.p>=.65||tap){st.ph='auto'}else st.ph='spring'},
    tick(st,K,dt,step){
      if(st.ph==='spring'){st.p=Math.max(0,st.p-dt*3);if(!st.p)st.ph='ready'}
      if(st.ph==='auto'){st.p=Math.min(1,st.p+dt*4);st.flat=Math.max(st.flat,st.p);if(st.p>=1){st.ph='open';K.fx('press');K.buzz(18);if(st.k===0)K.say('tortillera')}}
      else if(st.ph==='open'){st.p=Math.max(0,st.p-dt*2.6);if(!st.p){st.ph='slide';st.t=0}}
      else if(st.ph==='slide'){st.t+=dt/.5;if(st.t>=1){st.k++;st.flat=0;st.ph=st.k>=step.n?'done':'ready';K.fx('place');K.changed()}}},
    draw(st,K,c,step){const{g}=this.geo(st,K),tp=VES.tortillera(c,g,st.p);
      // the tortillas made so far, stacked on a cloth at the top
      const sx=g.cx+g.R*.95,sy=(K.th||0)+g.R*.42;if(st.k||st.ph==='slide'){fillE(c,sx,sy+4,g.R*.5,g.R*.24,'#e6e1d6')}
      for(let i=0;i<st.k;i++)ART.ing(c,'tortilla',sx,sy-i*3,g.R*.9,{seed:i});
      // balls still to press
      for(let i=st.k+1;i<step.n;i++)ART.dough(c,g.cx-g.R*1.0+(i-st.k-1)*g.R*.38,(K.th||0)+g.R*.42,g.R*.16,'#ecd58e',0,i);
      const lidFirst=st.p<.45;if(lidFirst)tp.lid();
      if(st.ph!=='done'){
        let x=g.cx,y=g.cy,s=lerp(g.R*.55,g.R*1.55,st.flat);if(st.ph==='slide'){const e=ease(st.t);x=lerp(g.cx,sx,e);y=lerp(g.cy,sy-st.k*3,e);s=lerp(s,g.R*.9,e)}
        if(st.flat<.15&&st.ph!=='slide')ART.dough(c,x,y-g.R*.05,g.R*.3,'#ecd58e',0,3);
        else{c.save();c.translate(x,y);c.scale(1,st.ph==='slide'?1:.62/.87);ART.ing(c,'tortilla',0,0,s,{seed:st.k});c.restore()}
      }
      if(!lidFirst)tp.lid();
    },
    prog:(st,step)=>Math.min(1,(st.k+(st.ph==='slide'?.9:st.flat*.6))/step.n),
    done:(st,step)=>st.k>=step.n,
    demo(st,K){if(st.ph!=='ready')return null;const{g}=this.geo(st,K);return{k:'drag',a:[g.cx+g.R*.3,g.cy-g.R*1.0],b:[g.cx+g.R*.3,g.cy+g.R*.1]}},
    save:st=>({k:st.k}),
    words:()=>['tortillera','masa','tortilla']
  };

  /* ====================== cook: flip each thing when it glows ====================== */
  const SIDE=2.4;
  const SIZE={tortilla:1,quesadilla:1.05,jitomate:.72,chile:.95,ajo:.55,platano:.95};
  KINDS.cook={
    init(step,K,sv){return{items:step.items.map(itemOf).map((it,i)=>({...it,c:sv?sv.it[i][0]:0,cur:sv?sv.it[i][1]:0,flip:1,wig:1,puff:0})),press:null,said:false}},
    geo(st,K,step){const g=stage(K,.47,.33,.42);const{P,s}=VES.spots(step.on,g,st.items.length);return{g,P,s}},
    down(st,K,p,step){const{P,s}=this.geo(st,K,step);let best=-1,bd=1e9;P.forEach((q,i)=>{const d=D(p.x,p.y,q[0],q[1]);if(d<bd&&!st.items[i].done){bd=d;best=i}});if(best>=0&&bd<s*.62)st.press=best},
    up(st,K,p,step){const i=st.press;st.press=null;if(i==null)return;const it=st.items[i];if(it.done)return;
      if(it.cur>=1){it.c++;it.cur=0;it.flip=0;K.fx('flip');K.buzz(10);if(!st.said){st.said=true;K.say(it.w==='quesadilla'?'tortilla':it.w)}
        if(it.c>=(it.sides||2)){it.done=true;if(it.puff!=null&&step.items[i]&&itemOf(step.items[i]).puff){it.puff=.001;K.fx('puff')}}K.changed()}
      else{it.wig=0;K.fx('tap')}},
    move(){},
    tick(st,K,dt){for(const it of st.items){if(!it.done&&it.cur<1){it.cur=Math.min(1,it.cur+dt/SIDE);if(it.cur>=1)K.fx('ready')}if(it.flip<1)it.flip=Math.min(1,it.flip+dt/.35);if(it.wig<1)it.wig=Math.min(1,it.wig+dt/.4);if(it.puff>0&&it.puff<1)it.puff=Math.min(1,it.puff+dt/1.2)}},
    draw(st,K,c,step){const{g,P,s}=this.geo(st,K,step);VES.surfaceDraw(c,step.on,g,K.t);
      st.items.forEach((it,i)=>{const[x,y]=P[i],sz=s*(SIZE[it.w]||.9),sides=it.sides||2;
        const ch=it.w==='tortilla'||it.w==='quesadilla'||it.f==='rebanada'?(it.c>0?.85:it.cur*.12):Math.min(1,(it.c+it.cur*.4)/sides);
        if(!it.done&&it.cur>=1)glow(c,x,y,sz*.55,K.t);
        const fl=it.flip<1?Math.abs(Math.cos(it.flip*Math.PI)):1,lift=it.flip<1?Math.sin(it.flip*Math.PI)*sz*.25:0,wg=it.wig<1?Math.sin(it.wig*Math.PI*4)*(1-it.wig)*.12:0;
        c.save();c.translate(x,y-lift);c.rotate(wg);c.scale(1,Math.max(.08,fl));
        const pf=it.puff>0?Math.sin(Math.min(1,it.puff)*Math.PI):0;if(pf)c.scale(1+pf*.06,1+pf*.06);
        ART.ing(c,it.w,0,0,sz,{f:it.f,char:ch,seed:i*7+it.c,puff:pf});c.restore();
        if(!it.done&&it.cur>.2&&it.cur<1)VES.steam(c,x,y-sz*.2,sz*.5,K.t+i,.5*it.cur);
        if(it.done&&it.flip>=1&&(K.t*1.5+i)%4<.5)sparkle(c,x,y,sz*.5,K.t)});
    },
    prog:st=>{const tot=st.items.reduce((s,i)=>s+(i.sides||2),0);return st.items.reduce((s,i)=>s+Math.min(i.sides||2,i.c),0)/tot},
    done:st=>st.items.every(i=>i.done)&&st.items.every(i=>i.flip>=1),
    demo(st,K,step){const i=st.items.findIndex(it=>!it.done&&it.cur>=1);if(i<0)return null;const{P}=this.geo(st,K,step);return{k:'tap',a:P[i]}},
    save:st=>({it:st.items.map(i=>[i.c,+i.cur.toFixed(2)])}),
    words:step=>[...new Set(step.items.map(i=>itemOf(i).w==='quesadilla'?'tortilla':itemOf(i).w)),step.on]
  };

  /* ====================== mash: press the avocado with the pestle ====================== */
  KINDS.mash={
    init(step,K,sv){const C=pot(K,step.in);if(!C.ch.some(k=>k.k==='dice'))for(let i=0;i<8;i++)C.ch.push({k:'dice',c:i%2?'#c9df84':'#b5d06a',u:Math.cos(i)*.6,v:Math.sin(i)*.6,r:rnd(),s:2.4});
      const s0=C.ch.filter(k=>k.k==='dice').reduce((s,k)=>s+k.s,0)/Math.max(1,C.ch.filter(k=>k.k==='dice').length);return{s0:sv?sv.s0:s0,hit:null,lx:0,ly:0,on:false}},
    geo(st,K,step){const g=stage(K,.5,.31,.36);return{g,m:VES.mouth(step.in,g)}},
    press(st,K,p,step){const{m}=this.geo(st,K,step),sf=VES.surface(m,POT.level(pot(K,step.in)));const C=pot(K,step.in);let any=false;
      for(const k of C.ch){if(k.k!=='dice')continue;const x=sf.x+k.u*sf.rx*.78,y=sf.y+k.v*sf.ry*.78;if(D(p.x,(p.y-y)*m.rx/m.ry+y,x,y)<m.rx*.5){k.s=Math.max(.35,k.s*.62);k.u*=1.05;k.v*=1.05;any=true}}
      // a spread of new little bits so it looks mashed
      if(any&&C.ch.length<60){const a=rnd()*TAU,d=Math.sqrt(rnd())*.9;C.ch.push({k:'dice',c:'#bcd672',u:Math.cos(a)*d,v:Math.sin(a)*d,r:rnd(),s:.4})}
      st.hit={x:p.x,y:p.y,t:0};K.fx('mash');K.buzz(8);if(!st.said){st.said=true;K.say('aguacate')}K.changed()},
    down(st,K,p,step){const{m}=this.geo(st,K,step);if(Math.abs(p.x-m.x)>m.rx*1.3||Math.abs(p.y-m.y)>m.ry*2.2+m.d)return;st.on=true;st.lx=p.x;st.ly=p.y;this.press(st,K,p,step)},
    move(st,K,p,step){if(!st.on)return;if(D(p.x,p.y,st.lx,st.ly)>28){st.lx=p.x;st.ly=p.y;this.press(st,K,p,step)}},
    up(st){st.on=false},
    tick(st,K,dt){if(st.hit){st.hit.t+=dt/.3;if(st.hit.t>=1&&!st.on)st.hit=null}},
    level(st,K,step){const C=pot(K,step.in),d=C.ch.filter(k=>k.k==='dice'&&k.s>.5);if(!d.length)return 1;const avg=d.reduce((s,k)=>s+k.s,0)/d.length;return clamp(1-(avg-.6)/(st.s0-.6))*Math.min(1,1.6-d.length/12)},
    draw(st,K,c,step){const{g,m}=this.geo(st,K,step),C=pot(K,step.in),pr=this.prog(st,step,K);
      VES.draw(c,step.in,g,{...C,mix:[{c:step.to||'#a7c35a',a:.25+.35*pr,o:Math.min(1,pr*1.4)}]},{t:K.t});
      const h=st.hit,px=h?h.x:m.x+m.rx*.55,py=h?h.y:m.y-m.ry*.2,lift=h?Math.sin(Math.min(1,h.t)*Math.PI)*g.R*.15:g.R*.2;VES.tool(c,'tejolote',px,py-lift,g.R*.9,-Math.PI/2)},
    prog(st,step,K){return K&&step?this.level(st,K,step):0},
    done(st,step,K){return this.level(st,K,step)>=.999},
    finish(st,K,step){const C=pot(K,step.in);POT.settle(C,step.to||'#a7c35a',1);C.ch=C.ch.filter(k=>k.k==='dice').slice(0,10).map(k=>({...k,s:.6}))},
    demo(st,K,step){const{m}=this.geo(st,K,step),C=pot(K,step.in),sf=VES.surface(m,POT.level(C));let big=null;for(const k of C.ch)if(k.k==='dice'&&(!big||k.s>big.s))big=k;if(!big)return{k:'tap',a:[m.x,m.y]};return{k:'tap',a:[sf.x+big.u*sf.rx*.78,sf.y+big.v*sf.ry*.78]}},
    save:st=>({s0:st.s0}),
    words:step=>['aguacate','tejolote',step.in]
  };

  /* ====================== wait: let it simmer, rise or bake ====================== */
  const MELT={dice:1,grain:1,pile:1};
  KINDS.wait={
    init(step,K,sv){let el=sv?sv.el:0;if(sv&&sv.at)el+=Math.max(0,Math.min(step.secs,(Date.now()-sv.at)/1000));const C=step.in?pot(K,step.in):null;return{el:Math.min(el,step.secs),peek:0,base:C?POT.color(C):null}},
    geo(st,K,step){return{g:stage(K,step.oven?.47:.5,step.oven?.27:.3,step.oven?.33:.36)}},
    down(st,K){st.peek=1;K.fx('peek')},move(){},up(){},
    tick(st,K,dt){st.el+=dt;st.peek=Math.max(0,st.peek-dt/.8)},
    draw(st,K,c,step){const{g}=this.geo(st,K,step),pr=this.prog(st,step);
      if(step.oven){const w=VES.horno(c,g,pr,K.t);const base=step.base;if(base){const{P,s}=VES.spots('charola',{cx:w.x,cy:w.y,R:w.w*.42},base.n);c.save();c.beginPath();c.rect(w.x-w.w/2,w.y-w.h/2,w.w,w.h);c.clip();
          P.forEach((q,i)=>{const o={f:base.f,layers:base.layers,seed:i+1,baked:pr>.5,c:'#efdcb0'};if(base.w==='polvoron')o.raw=pr<.5;if(base.layers&&pr>.5)o.layers=base.layers.map(l=>l==='queso'?'quesoderretido':l);ART.ing(c,base.w,q[0],q[1],s*(base.w==='bolillo'?1.1:1.2),o)});c.restore()}
        c.save();c.globalAlpha=.2+.15*Math.sin(K.t*2);fillE(c,w.x,w.y,w.w*.45,w.h*.4,'#ffb36b');c.restore();if(st.peek)VES.steam(c,g.cx,g.cy-g.R*.95,g.R,K.t,st.peek)}
      else if(step.rise){const C=POT.make();VES.draw(c,'tazon',g,C,{t:K.t});const k=1+.35*ease(pr),m=VES.mouth('tazon',g);
        c.save();c.translate(m.x,m.y);c.scale(k,k);ART.dough(c,0,-g.R*.12,g.R*.7,step.c||'#efdcb0',0,5,1,.7);c.restore();
        if(st.peek<.5){c.save();c.globalAlpha=1-st.peek*2;const top=m.y-g.R*(.5*k);c.beginPath();c.moveTo(m.x-g.R*1.15,m.y+g.R*.15);c.quadraticCurveTo(m.x-g.R*.9,top-g.R*.1,m.x,top);c.quadraticCurveTo(m.x+g.R*.9,top-g.R*.1,m.x+g.R*1.15,m.y+g.R*.15);c.quadraticCurveTo(m.x,m.y+g.R*.35,m.x-g.R*1.15,m.y+g.R*.15);c.fillStyle='#f3efe6';c.fill();
          c.clip();for(let i=-4;i<=4;i++)line(c,[[m.x+i*g.R*.3,top-g.R],[m.x+i*g.R*.3,m.y+g.R*.6]],i%2?'#d63c3c':'#2f7a4a',g.R*.06);c.restore()}}
      else{const C=pot(K,step.in),Dp={...C};if(step.to){const from=st.base||{c:step.to,o:.5};Dp.mix=[{c:mix(from.c,step.to,pr),a:Math.max(.3,POT.liquid(C)),o:lerp(from.o,step.o==null?.95:step.o,pr)}]}
        Dp.ch=C.ch.map(k=>step.cook&&k.k==='whole'&&pr>.5?{...k,f:'cocido'}:MELT[k.k]?{...k,s:(k.s||1)*(1-pr*.85),al:1-pr}:k);
        VES.draw(c,step.in,g,Dp,{t:K.t,bubbles:true,lid:step.lid&&st.peek<.3,steam:1});
        // a soft flame under the pot
        c.save();c.globalAlpha=.55+.15*Math.sin(K.t*7);for(let i=-2;i<=2;i++){const fx=g.cx+i*g.R*.22;c.beginPath();c.moveTo(fx-g.R*.07,g.cy+g.R*1.12);c.quadraticCurveTo(fx,g.cy+g.R*(.95+.04*Math.sin(K.t*9+i)),fx+g.R*.07,g.cy+g.R*1.12);c.fillStyle=i%2?'#ffb347':'#5aa0ff';c.fill()}c.restore()}
      // a ring that fills while you wait
      const rx=K.W-30,ry=(K.th||0)+30;c.save();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=6;c.beginPath();c.arc(rx,ry,16,0,TAU);c.stroke();c.strokeStyle='#fff6d8';c.lineCap='round';c.beginPath();c.arc(rx,ry,16,-Math.PI/2,-Math.PI/2+TAU*pr);c.stroke();c.restore();
    },
    prog:(st,step)=>Math.min(1,st.el/step.secs),
    done:(st,step)=>st.el>=step.secs,
    finish(st,K,step){if(!step.in)return;const C=pot(K,step.in);if(step.to)POT.settle(C,step.to,step.o);C.ch=C.ch.filter(k=>!MELT[k.k]);if(step.cook)for(const k of C.ch)if(k.k==='whole')k.f='cocido';C.lid=false},
    demo:()=>null,
    save:st=>({el:+st.el.toFixed(1),at:Date.now()}),
    words:step=>step.oven?['horno','charola']:step.rise?['masa','servilleta','tazon']:[step.in]
  };

  /* ====================== blend: hold the blender button ====================== */
  KINDS.blend={
    init(step,K,sv){return{el:sv?sv.el:0,on:false,t0:0,rot:0,base:POT.color(pot(K,step.in))}},
    geo(st,K){const g=stage(K,.4,.27,.33),m=VES.mouth('licuadora',g);return{g,m,bx:g.cx,by:m.yb+g.R*.33}},
    down(st,K,p){const{g}=this.geo(st,K);if(VES.hit('licuadora',g,p.x,p.y,1.6)||D(p.x,p.y,g.cx,g.cy+g.R)<g.R){st.on=true;st.t0=K.t;K.fx('blendOn');if(!st.said){st.said=true;K.say('licuadora')}}},
    up(st,K){if(st.on){if(K.t-st.t0<.25)st.el+=.4;K.fx('blendOff')}st.on=false},move(){},
    tick(st,K,dt){if(st.on){st.el+=dt;st.rot+=dt*22}},
    draw(st,K,c,step){const{g}=this.geo(st,K),C=pot(K,step.in),pr=this.prog(st,step);const from=st.base||{c:step.to,o:.4};
      const Dp={...C,mix:[{c:mix(from.c,step.to,pr),a:Math.max(.35,POT.liquid(C)),o:lerp(from.o,1,pr)}],ch:C.ch.map(k=>({...k,s:(k.s||1)*(1-pr*.92),al:1-pr*.8}))};
      const j=st.on?Math.sin(K.t*70)*1.2:0;c.save();c.translate(j,0);VES.draw(c,'licuadora',g,Dp,{rot:st.rot,t:K.t});c.restore();
      if(st.on){c.save();c.globalAlpha=.6;const m=VES.mouth('licuadora',g);for(let i=0;i<3;i++){c.beginPath();c.ellipse(g.cx,lerp(m.yb,m.yt,.3+i*.2),g.R*.35,g.R*.08,0,st.rot+i,st.rot+i+2);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.stroke()}c.restore()}
      const pr2=Math.min(1,st.el/step.secs),rx=K.W-30,ry=(K.th||0)+30;c.save();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=6;c.beginPath();c.arc(rx,ry,16,0,TAU);c.stroke();c.strokeStyle='#fff6d8';c.lineCap='round';c.beginPath();c.arc(rx,ry,16,-Math.PI/2,-Math.PI/2+TAU*pr2);c.stroke();c.restore()},
    prog:(st,step)=>Math.min(1,st.el/step.secs),
    done:(st,step)=>st.el>=step.secs,
    finish(st,K,step){const C=pot(K,step.in);POT.settle(C,step.to,1);C.ch=[];if(st.on)K.fx('blendOff')},
    demo(st,K){const{bx,by}=this.geo(st,K);return{k:'hold',a:[bx,by],ms:1500}},
    save:st=>({el:+st.el.toFixed(2)}),
    words:()=>['licuadora']
  };

  /* ====================== pour: tip the pot over the glass ====================== */
  KINDS.pour={
    init(step,K,sv){const S=step.src?(()=>{const C=POT.make();C.mix=[{c:step.src.liq,a:.8,o:step.src.o}];return C})():pot(K,step.from);
      return{f:sv?sv.f:0,tilt:0,d:null,ox:0,oy:0,flow:false,src:S,amt:Math.max(.2,POT.liquid(S))}},
    geo(st,K,step){const top=K.th||0,h=K.H-top;const Rs=Math.max(28,Math.min(K.W*.22,h*.18)),Rt=step.to==='plato'?Math.max(40,Math.min(K.W*.4,h*.3)):Math.max(28,Math.min(K.W*.21,h*.17));
      const sx=K.W*.33,sy=top+h*.3,tx=step.to==='plato'?K.W*.55:K.W*.64,ty=top+h*(step.to==='plato'?.68:.68);return{s:{cx:sx+st.ox,cy:sy+st.oy,R:Rs},sx,sy,t:{cx:tx,cy:ty,R:Rt}}},
    down(st,K,p,step){const{s}=this.geo(st,K,step);if(D(p.x,p.y,s.cx,s.cy)<s.R*1.5)st.d={x0:p.x,y0:p.y,t0:K.t,mv:0,lx:p.x,ly:p.y}},
    move(st,K,p,step){if(!st.d)return;const{s}=this.geo(st,K,step);st.d.mv+=D(p.x,p.y,st.d.lx,st.d.ly);st.d.lx=p.x;st.d.ly=p.y;const dx=p.x-st.d.x0,dy=p.y-st.d.y0;
      st.tilt=clamp(Math.max(dx,dy*.8)/(s.R*1.1));st.ox=clamp(dx*.45,-s.R*.3,s.R*.6);st.oy=clamp(dy*.35,-s.R*.3,s.R*.5)},
    up(st){st.d=null},
    tick(st,K,dt,step){
      if(st.d&&st.d.mv<10&&K.t-st.d.t0>.3)st.tilt=Math.min(.9,st.tilt+dt*2.5);
      if(!st.d){st.tilt=Math.max(0,st.tilt-dt*2.5);st.ox*=Math.pow(.05,dt);st.oy*=Math.pow(.05,dt)}
      const flowing=st.tilt>.5&&st.f<1;if(flowing){st.f=Math.min(1,st.f+(st.tilt-.5)/.5*dt/1.8);if(!st.flow){K.fx('pourOn');if(!st.said){st.said=true;K.say(step.to)}}}
      if(flowing!==st.flow){st.flow=flowing;if(!flowing)K.fx('pourOff');K.changed()}},
    srcView(st){const S=st.src;return{...S,mix:S.mix.map(m=>({...m,a:m.a*(1-st.f)})),ch:st.f>.9?S.ch.filter(k=>k.k!=='ice'):S.ch,foam:S.foam*(1-st.f)}},
    tgtView(st,K,step){const T=pot(K,step.to),S=st.src;const col=POT.color(S)||{c:'#888',o:1};const V={...T,mix:[...T.mix,{c:col.c,a:st.amt*.9*st.f,o:col.o}],ch:[...T.ch],foam:Math.max(T.foam,S.foam*st.f)};
      if(st.f>.5)V.ch=V.ch.concat(S.ch.filter(k=>k.k==='ice'||(!step.strain&&k.k!=='flower'&&k.k!=='stick'&&k.k!=='raisin')));return V},
    draw(st,K,c,step){const{s,t}=this.geo(st,K,step);
      if(step.to==='plato'){VES.surfaceDraw(c,'plato',t,K.t);const b=step.base,{P,s:ss}=VES.spots('plato',t,b.n);P.forEach((q,i)=>ART.ing(c,b.w,q[0],q[1],ss,{seed:i+2,layers:st.f>.02?[]:[]}));
        c.save();c.globalAlpha=Math.min(1,st.f*1.2);P.forEach((q,i)=>{ART.blob(c,q[0],q[1],ss*.5,i+5,.15,10,.45);c.fillStyle='#6f9a36';c.fill();ART.speck(c,q[0],q[1],ss*.45,ss*.2,'#577d2a',12,i)});c.restore()}
      else{VES.draw(c,step.to,t,this.tgtView(st,K,step),{t:K.t});if(step.strain){const m=VES.mouth(step.to,t),y=m.top?m.y:m.yt;c.save();E(c,t.cx,y-t.R*.05,t.R*.55,t.R*.18);c.fillStyle='rgba(200,205,210,.55)';c.fill();c.strokeStyle='#9aa0a6';c.lineWidth=2;c.stroke();line(c,[[t.cx+t.R*.55,y-t.R*.05],[t.cx+t.R*1.0,y-t.R*.2]],'#6a5a4a',t.R*.07);c.restore()}}
      const a=st.tilt*1.75,m=VES.mouth(step.from,s);
      // the spout, turned with the pot
      const lx=m.top?m.rx:m.x1-s.cx,ly=m.top?0:m.yt-s.cy,sp=[s.cx+lx*Math.cos(a)-ly*Math.sin(a),s.cy+lx*Math.sin(a)+ly*Math.cos(a)];
      if(st.flow){const tm=step.to==='plato'?{x:t.cx,y:t.cy}:(()=>{const mm=VES.mouth(step.to,t);return mm.top?{x:mm.x,y:mm.y}:{x:t.cx,y:VES.surface(mm,POT.level(this.tgtView(st,K,step))).y}})();
        const col=POT.color(st.src)||{c:'#ccc',o:1};c.save();c.globalAlpha=Math.min(1,col.o+.25);const w=Math.max(3,s.R*.1*(st.tilt-.4));c.beginPath();c.moveTo(sp[0],sp[1]);c.bezierCurveTo(sp[0]+s.R*.25,sp[1],tm.x+Math.sin(K.t*20)*1.5,(sp[1]+tm.y)/2,tm.x,tm.y);c.strokeStyle=col.c;c.lineWidth=w;c.lineCap='round';c.stroke();c.restore()}
      c.save();c.translate(s.cx,s.cy);c.rotate(a);c.translate(-s.cx,-s.cy);
      if(step.from==='jarra'){c.translate(s.cx*2,0);c.scale(-1,1)}
      VES.draw(c,step.from,s,this.srcView(st),{t:K.t,noBase:true});c.restore();
    },
    prog:st=>st.f,
    done:st=>st.f>=1&&st.tilt<.5,
    finish(st,K,step){if(step.to==='plato')return;const T=pot(K,step.to),S=st.src,col=POT.color(S);if(col)T.mix.push({c:col.c,a:st.amt*.9,o:col.o});
      T.ch=T.ch.concat(S.ch.filter(k=>k.k==='ice'||(!step.strain&&k.k!=='flower'&&k.k!=='stick'&&k.k!=='raisin')));T.foam=Math.max(T.foam,S.foam);if(!step.src){S.mix=[];S.ch=S.ch.filter(k=>step.strain&&(k.k==='flower'||k.k==='grain'));S.foam=0}if(st.flow)K.fx('pourOff')},
    demo(st,K,step){if(st.f>=1)return null;const{s}=this.geo(st,K,step);return{k:'drag',a:[s.cx,s.cy],b:[s.cx+s.R*1.25,s.cy+s.R*.25],hold:2200}},
    save:st=>({f:+st.f.toFixed(3)}),
    words:step=>[step.from,step.to,...(step.strain?['colador']:[])]
  };

  /* ====================== sprinkle / spread / drizzle: rub your finger over it ====================== */
  const PCOL={sal:['#ffffff','#eeeeea'],queso:['#f6edc9','#efe2b0'],quesofresco:['#fbf9f1','#f1ece0'],azucarglass:['#ffffff','#f7f5ef'],frijoles:['#5a3028'],crema:['#fbf8ef']};
  KINDS.sprinkle={
    targets(st,K,step){
      if(step.pot){const g=stage(K,.5,.31,.36),m=VES.mouth(step.pot,g),sf=VES.surface(m,POT.level(pot(K,step.pot)));return{g,T:[{x:sf.x,y:sf.y,rx:sf.rx*.82,ry:sf.ry*.82}]}}
      const g=stage(K,.45,.33,.42),b=step.base,{P,s}=VES.spots(step.on,g,b.n);
      const k=b.w==='bolillo'?[.88*.44,.8*.25]:b.w==='enchilada'?[.45,.17]:b.w==='polvoron'?[.36,.3]:[.42,.36];
      const sz=b.w==='bolillo'?s*1.1:b.w==='polvoron'?s*1.2:s;
      return{g,P,s:sz,T:P.map(q=>({x:q[0],y:q[1],rx:sz*k[0],ry:sz*k[1]}))};
    },
    init(step,K,sv){const st={pts:[],parts:[],strokes:[],on:false,lp:null,snd:0};const{T}=this.targets(st,K,step);
      T.forEach((t,ti)=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++){const u=-.7+i*.467,v=-.6+j*.6;if(u*u+v*v<=1)st.pts.push({ti,u,v,c:false})}});
      if(sv&&sv.cv)sv.cv.split('').forEach((ch,i)=>{if(st.pts[i])st.pts[i].c=ch==='1'});
      st.pts.forEach(p=>{if(p.c)this.spawnAt(st,K,step,p)});return st},
    brush(st,K,step){const{T}=this.targets(st,K,step);return Math.max(14,T[0].rx*(step.pot?.42:.62))},
    spawnAt(st,K,step,pt){const{T}=this.targets(st,K,step),t=T[pt.ti];const x=t.x+pt.u*t.rx,y=t.y+pt.v*t.ry;
      if((step.mode||'sprinkle')==='sprinkle')for(let i=0;i<5;i++)st.parts.push({ti:pt.ti,u:pt.u+(rnd()-.5)*.5,v:pt.v+(rnd()-.5)*.5,r:rnd(),y0:0});
      else st.strokes.push({ti:pt.ti,u:pt.u,v:pt.v});void x;void y},
    rub(st,K,p,step){const{T}=this.targets(st,K,step),br=this.brush(st,K,step),mode=step.mode||'sprinkle';
      for(const pt of st.pts){const t=T[pt.ti],x=t.x+pt.u*t.rx,y=t.y+pt.v*t.ry;if(!pt.c&&D(p.x,p.y,x,y)<br){pt.c=true;if(!st.said){st.said=true;K.say(step.p)}}}
      if(mode==='sprinkle'){for(let i=0;i<3;i++){const ti=T.reduce((b,t,k)=>D(p.x,p.y,t.x,t.y)<D(p.x,p.y,T[b].x,T[b].y)?k:b,0),t=T[ti];st.parts.push({ti,u:(p.x-t.x)/t.rx+(rnd()-.5)*br/t.rx,v:(p.y-t.y)/t.ry+(rnd()-.5)*br/t.ry,r:rnd(),y0:1})}if(st.parts.length>500)st.parts.splice(0,st.parts.length-500)}
      else{const ti=T.reduce((b,t,k)=>D(p.x,p.y,t.x,t.y)<D(p.x,p.y,T[b].x,T[b].y)?k:b,0),t=T[ti];st.strokes.push({ti,u:(p.x-t.x)/t.rx,v:(p.y-t.y)/t.ry,join:st.on&&st.lti===ti});st.lti=ti;if(st.strokes.length>600)st.strokes.shift()}
      if(K.t-st.snd>.12){st.snd=K.t;K.fx(mode==='sprinkle'?'sprinkle':mode==='spread'?'spread':'drizzle')}K.changed()},
    down(st,K,p,step){st.on=false;st.lp=p;this.rub(st,K,p,step);st.on=true},
    move(st,K,p,step){if(!st.on)return;if(D(p.x,p.y,st.lp.x,st.lp.y)<5)return;st.lp=p;this.rub(st,K,p,step)},
    up(st){st.on=false},
    tick(st,K,dt){for(const q of st.parts)if(q.y0>0)q.y0=Math.max(0,q.y0-dt*5)},
    draw(st,K,c,step){const tg=this.targets(st,K,step),{g,T}=tg,mode=step.mode||'sprinkle';
      if(step.pot)VES.draw(c,step.pot,g,pot(K,step.pot),{t:K.t});
      else{VES.surfaceDraw(c,step.on,g,K.t);const b=step.base;tg.P.forEach((q,i)=>ART.ing(c,b.w,q[0],q[1],tg.s,{f:b.f,layers:b.layers,seed:i+1}))}
      const cols=PCOL[step.p]||['#fff'];
      if(mode==='sprinkle'){for(const q of st.parts){const t=T[q.ti];if(!t)continue;if(q.u*q.u+q.v*q.v>1.15&&!step.pot)continue;const x=t.x+q.u*t.rx,y=t.y+q.v*t.ry-q.y0*12;
          if(step.p==='queso'){line(c,[[x-t.rx*.12,y],[x+t.rx*.12,y+(q.r-.5)*t.ry*.3]],cols[(q.r*2)|0],Math.max(1.5,t.rx*.06))}
          else if(step.p==='quesofresco'){ART.blob(c,x,y,Math.max(1.5,t.rx*.07),(q.r*100)|0,.5,6);c.fillStyle=cols[0];c.fill()}
          else fillE(c,x,y,Math.max(1,t.rx*(step.pot?.025:.04)),Math.max(1,t.rx*(step.pot?.025:.04)),cols[(q.r*2)|0])}}
      else{c.save();c.lineCap='round';c.lineJoin='round';const sp=mode==='spread';
        for(let ti=0;ti<T.length;ti++){const t=T[ti];c.save();if(sp){E(c,t.x,t.y,t.rx*1.02,t.ry*1.02);c.clip()}
          c.beginPath();let started=false;for(const s of st.strokes){if(s.ti!==ti)continue;const x=t.x+s.u*t.rx,y=t.y+s.v*t.ry;if(!started||!s.join){c.moveTo(x,y);c.lineTo(x+.1,y);started=true}else c.lineTo(x,y)}
          c.strokeStyle=cols[0];c.lineWidth=sp?t.ry*.9:Math.max(2.5,t.ry*.22);c.stroke();c.restore()}c.restore()}
      // the bowl the pinch comes from
      const bx=K.W-Math.min(56,K.W*.15),by=K.H-Math.min(56,K.W*.15)-(K.fs||13)*1.5;ART.ing(c,step.p==='queso'?'queso':step.p,bx,by,Math.min(70,K.W*.2));label(c,K,wordOf(step.p),bx,by+Math.min(36,K.W*.1),K.W*.32);
    },
    prog:st=>Math.min(1,st.pts.filter(p=>p.c).length/st.pts.length/.75),
    done(st){return this.prog(st)>=1},
    demo(st,K,step){const{T}=this.targets(st,K,step),pt=st.pts.find(p=>!p.c);if(!pt)return null;const t=T[pt.ti];return{k:'zig',a:[t.x-t.rx*.75,t.y-t.ry*.45],b:[t.x+t.rx*.75,t.y+t.ry*.45]}},
    save:st=>({cv:st.pts.map(p=>p.c?1:0).join('')}),
    words:step=>[step.p,...(step.pot?[step.pot]:[step.base.w==='enchilada'?'tortilla':step.base.w,step.on])]
  };

  /* ====================== place: drag each piece to its spot ====================== */
  KINDS.place={
    init(step,K,sv){return{f:Array.from({length:step.n},(_,i)=>!!(sv&&sv.f&&sv.f[i])),drag:null,fly:[]}},
    geo(st,K,step){const g=stage(K,.4,.3,.42),{P,s}=VES.spots(step.on,g,step.n),top=K.th||0,h=K.H-top,ss=Math.min(K.W*.26,h*.18,90);return{g,P,s,src:{x:K.W/2,y:K.H-(K.fs||13)*2.4-ss*.5,s:ss}}},
    item:step=>itemOf(step.item),
    placed(step,i){const it=this.item(step),b=step.base;
      if(b&&b.w==='tortilla'&&it.w==='pollo')return['tortilla',{fill:'pollo',seed:i}];
      if(b&&b.w==='bun')return['concha',{seed:i}];
      return[it.w,{f:it.f,seed:i}]},
    flatK:step=>step.on==='plato'&&step.base&&step.base.w==='tortilla'?.74:1,
    sizeK(step){const it=this.item(step);return it.f==='rebanada'?1:it.w==='cubierta'?1.1:this.flatK(step)},
    free(st){return st.f.map((f,i)=>!f&&!st.fly.some(q=>q.j===i)?i:-1).filter(i=>i>=0)},
    down(st,K,p,step){const{P,s,src}=this.geo(st,K,step);if(D(p.x,p.y,src.x,src.y)<src.s*.7){st.drag={x:p.x,y:p.y,mv:0};K.fx('pick');return}
      const fr=this.free(st);for(const j of fr)if(D(p.x,p.y,P[j][0],P[j][1])<s*.45){st.fly.push({j,x:src.x,y:src.y,t:0});return}},
    move(st,K,p){if(!st.drag)return;st.drag.mv+=D(p.x,p.y,st.drag.x,st.drag.y);st.drag.x=p.x;st.drag.y=p.y},
    up(st,K,p,step){const d=st.drag;st.drag=null;if(!d)return;const{P,s}=this.geo(st,K,step),fr=this.free(st);if(!fr.length)return;
      if(d.mv<12){st.fly.push({j:fr[0],x:p.x,y:p.y,t:0});return}
      let best=-1,bd=1e9;for(const j of fr){const dd=D(p.x,p.y,P[j][0],P[j][1]);if(dd<bd){bd=dd;best=j}}if(best>=0&&bd<s*.9)st.fly.push({j:best,x:p.x,y:p.y,t:0})},
    tick(st,K,dt,step){for(const q of st.fly){q.t+=dt/.35;if(q.t>=1&&!q.done){q.done=true;st.f[q.j]=true;K.fx('place');K.buzz(8);if(st.f.filter(Boolean).length===1)K.say(this.item(step).w);K.changed()}}st.fly=st.fly.filter(q=>!q.done)},
    draw(st,K,c,step){const{g,P,s,src}=this.geo(st,K,step),b=step.base,it=this.item(step);VES.surfaceDraw(c,step.on,g,K.t);
      P.forEach((q,i)=>{if(st.f[i]){const[w,o]=this.placed(step,i);ART.ing(c,w,q[0],q[1],s*this.sizeK(step),o)}
        else{if(b)ART.ing(c,b.w,q[0],q[1],s*this.flatK(step),{seed:i,c:'#efdcb0'});c.save();c.setLineDash([4,5]);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;E(c,q[0],q[1],s*.3,s*.22);c.stroke();c.restore()}});
      for(const q of st.fly){const e=ease(q.t),[w,o]=this.placed(step,q.j);const x=lerp(q.x,P[q.j][0],e),y=lerp(q.y,P[q.j][1],e)-Math.sin(q.t*Math.PI)*s*.3;if(b&&w!==it.w)ART.ing(c,it.w,x,y,s*.6,{f:it.f});else ART.ing(c,w,x,y,s*this.sizeK(step),o)}
      const left=this.free(st).length;if(left){ART.ing(c,it.w,src.x,src.y,src.s,{f:it.f,seed:9});label(c,K,wordOf(it.w),src.x,src.y+src.s*.5,K.W*.6)}
      if(st.drag)ART.ing(c,it.w,st.drag.x,st.drag.y,s*.7,{f:it.f})},
    prog:st=>st.f.filter(Boolean).length/st.f.length,
    done:st=>st.f.every(Boolean)&&!st.fly.length,
    demo(st,K,step){const fr=this.free(st);if(!fr.length)return null;const{P,src}=this.geo(st,K,step);return{k:'drag',a:[src.x,src.y],b:P[fr[0]]}},
    save:st=>({f:st.f}),
    words:step=>[itemOf(step.item).w,...(step.base&&step.base.w==='tortilla'?['tortilla']:[]),step.on]
  };

  /* ====================== fold / roll: swipe across each tortilla ====================== */
  KINDS.fold={
    init(step,K,sv){return{f:Array.from({length:step.n},(_,i)=>sv&&sv.f&&sv.f[i]?1:0),a:Array(step.n).fill(1),sw:null}},
    geo(st,K,step){const g=stage(K,.47,.33,.42),{P,s}=VES.spots(step.on,g,step.n);return{g,P,s}},
    down(st,K,p,step){const{P,s}=this.geo(st,K,step);P.forEach((q,i)=>{if(!st.f[i]&&D(p.x,p.y,q[0],q[1])<s*.55&&!st.sw)st.sw={i}})},
    move(){},
    up(st,K,p,step){const sw=st.sw;st.sw=null;if(!sw)return;st.f[sw.i]=1;st.a[sw.i]=0;K.fx('fold');K.buzz(8);if(st.f.filter(Boolean).length===1)K.say('tortilla');K.changed()},
    tick(st,K,dt){st.a=st.a.map(a=>Math.min(1,a+dt/.45))},
    draw(st,K,c,step){const{g,P,s}=this.geo(st,K,step),roll=step.mode==='roll';VES.surfaceDraw(c,step.on,g,K.t);
      P.forEach((q,i)=>{const[x,y]=q,a=st.a[i];
        const fk=step.on==='plato'&&!roll?.74:step.on==='plato'?.74+.26*(st.f[i]?ease(a):0):1;if(!st.f[i]){ART.ing(c,'tortilla',x,y,s*fk,{fill:step.fill,seed:i,char:step.on==='comal'?.2:.6});
          c.save();c.globalAlpha=.55+.3*Math.sin(K.t*4+i);c.strokeStyle='#fff';c.lineWidth=3;c.lineCap='round';c.lineJoin='round';
          if(roll){for(const k of[0,1]){const yy=y+s*.12-k*s*.12;c.beginPath();c.moveTo(x-s*.1,yy);c.lineTo(x,yy-s*.08);c.lineTo(x+s*.1,yy);c.stroke()}}
          else{for(const k of[0,1]){const xx=x+s*.06-k*s*.12;c.beginPath();c.moveTo(xx,y-s*.09);c.lineTo(xx-s*.08,y);c.lineTo(xx,y+s*.09);c.stroke()}}c.restore();return}
        if(a<1){const e=ease(a);c.save();
          if(roll){c.translate(x,y);c.scale(1,1-e*.62);ART.ing(c,'tortilla',0,0,s*fk,{fill:step.fill,seed:i,char:.6});c.restore();c.save();c.globalAlpha=e;ART.ing(c,'tortilla',x,y,s,{roll:1,fill:step.fill,seed:i});c.restore()}
          else{c.beginPath();c.rect(x-s,y-s,s,s*2);c.clip();ART.ing(c,'tortilla',x,y,s,{fill:step.fill,seed:i,char:.2});c.restore();c.save();c.translate(x,y);c.scale(Math.cos(e*Math.PI),1);c.beginPath();c.rect(0,-s,s,s*2);c.clip();ART.ing(c,'tortilla',0,0,s,{fill:Math.cos(e*Math.PI)>0?step.fill:'none',seed:i,char:.3});c.restore()}
          return}
        c.save();if(!roll){c.translate(x,y);c.rotate(-Math.PI/2);c.translate(-x,-y)}ART.ing(c,'tortilla',roll?x:x-s*.0,roll?y:y,s,roll?{roll:1,fill:step.fill,seed:i}:{fold:1,fill:step.fill,seed:i,char:.2});c.restore()})},
    prog:st=>st.f.filter(Boolean).length/st.f.length,
    done:st=>st.f.every(Boolean)&&st.a.every(a=>a>=1),
    demo(st,K,step){const i=st.f.findIndex(f=>!f);if(i<0)return null;const{P,s}=this.geo(st,K,step),[x,y]=P[i];return step.mode==='roll'?{k:'drag',a:[x,y+s*.25],b:[x,y-s*.25],fast:1}:{k:'drag',a:[x+s*.3,y],b:[x-s*.3,y],fast:1}},
    save:st=>({f:st.f}),
    words:step=>['tortilla',step.fill,step.on]
  };

  /* ====================== score: draw the shell lines on each concha ====================== */
  KINDS.score={
    init(step,K,sv){return{s:Array.from({length:step.n},(_,i)=>sv&&sv.s&&sv.s[i]?sv.s[i]:[]),cur:null}},
    geo(st,K,step){const g=stage(K,.47,.33,.42),{P,s}=VES.spots(step.on,g,step.n);const sz=s*1.15;return{g,P,s:sz,rx:sz*.4*.84,ry:sz*.36*.8}},
    down(st,K,p,step){const{P,rx,ry}=this.geo(st,K,step);P.forEach((q,i)=>{if(st.cur||st.s[i].length>=step.strokes)return;const u=(p.x-q[0])/rx,v=(p.y-q[1]+ry*.1)/ry;if(u*u+v*v<1.6)st.cur={i,pts:[[u,v]],x:p.x,y:p.y,mv:0}})},
    move(st,K,p,step){const c=st.cur;if(!c)return;const{P,rx,ry}=this.geo(st,K,step),q=P[c.i];c.mv+=D(p.x,p.y,c.x,c.y);if(D(p.x,p.y,c.x,c.y)<4)return;c.x=p.x;c.y=p.y;c.pts.push([(p.x-q[0])/rx,(p.y-q[1]+ry*.1)/ry])},
    up(st,K,p,step){const c=st.cur;st.cur=null;if(!c)return;let L=0;for(let k=1;k<c.pts.length;k++){const[a,b]=c.pts[k-1],[x,y]=c.pts[k];if(a*a+b*b<1.1&&x*x+y*y<1.1)L+=Math.hypot(x-a,y-b)}
      let pts=null;if(L>=.8)pts=c.pts;else if(c.mv<10){const k=st.s[c.i].length;const off=(k-1)*.45;pts=[];for(let j=0;j<=8;j++){const u=-.9+j*.225;pts.push([u,off-.35*(1-u*u)])}}
      if(!pts)return;const step2=Math.max(1,Math.floor(pts.length/12));st.s[c.i].push(pts.filter((_,j)=>j%step2===0||j===pts.length-1).map(([u,v])=>[+u.toFixed(2),+v.toFixed(2)]));
      K.fx('score');K.buzz(6);if(st.s.flat().length===1)K.say('concha');K.changed()},
    tick(){},
    draw(st,K,c,step){const{g,P,s,rx,ry}=this.geo(st,K,step);VES.surfaceDraw(c,step.on,g,K.t);
      P.forEach((q,i)=>{const strokes=st.s[i].concat(st.cur&&st.cur.i===i?[st.cur.pts]:[]);ART.ing(c,'concha',q[0],q[1],s,{seed:i,strokes:strokes.map(p=>p.map(([u,v])=>[u*.84,v*.8-.08]))});
        if(st.s[i].length>=step.strokes&&(K.t*1.3+i)%4<.5)sparkle(c,q[0],q[1],rx,K.t)});void ry},
    prog:(st,step)=>st.s.reduce((a,x)=>a+Math.min(step.strokes,x.length),0)/(step.n*step.strokes),
    done:(st,step)=>st.s.every(x=>x.length>=step.strokes),
    demo(st,K,step){const i=st.s.findIndex(x=>x.length<step.strokes);if(i<0)return null;const{P,rx,ry}=this.geo(st,K,step),[x,y]=P[i];const off=(st.s[i].length-1)*.4;return{k:'drag',a:[x-rx*.8,y+ry*off-ry*.1],b:[x+rx*.8,y+ry*off-ry*.1],fast:1}},
    save:st=>({s:st.s}),
    words:()=>['concha','charola']
  };

  /* ====================== serve: bring it to the plate, then garnish ====================== */
  const SRC_VES={olla:1,sarten:1,tazon:1,molcajete:1};
  KINDS.serve={
    init(step,K,sv){return{ph:sv?sv.ph:step.drag?'drag':'garnish',g:sv&&sv.g?sv.g.map(x=>x.slice()):[],drag:null,pt:0,fin:false,moving:-1,gdrag:null}},
    geo(st,K,step){const top=K.th||0,h=K.H-top,gar=(st.garn||[]).length;const lab=(K.fs||13)*2.6;
      const s=Math.min(K.W*.8,(h-(gar?Math.min(84,K.W*.2)+lab:0))*.82);const dy=gar?top+(h-Math.min(84,K.W*.2)-lab)*.5:top+h*.5;
      return{x:K.W/2,y:dy+(st.ph==='drag'?h*.14:0),s:st.ph==='drag'?Math.min(s*.8,h*.42):s,src:{cx:K.W/2,cy:top+h*.2,R:Math.max(26,Math.min(K.W*.2,h*.14))}}},
    area(st,K,step){const{x,y,s}=this.geo(st,K,step);return VES.garnishArea(step.dish,x,y,s)},
    down(st,K,p,step){
      if(st.ph==='drag'){const{src}=this.geo(st,K,step);if(D(p.x,p.y,src.cx,src.cy)<src.R*1.5)st.drag={x:p.x,y:p.y,mv:0,x0:p.x,y0:p.y};return}
      if(st.ph!=='garnish')return;const A=this.area(st,K,step),tr=tray(K,st.garn.length);
      st.garn.forEach((k,i)=>{if(!st.gdrag&&D(p.x,p.y,tr[i].x,tr[i].y)<tr[i].s*.6){st.gdrag={k,x:p.x,y:p.y,mv:0};K.fx('pick')}});if(st.gdrag)return;
      for(let i=st.g.length-1;i>=0;i--){const[k,u,v]=st.g[i],gx=A.x+u*A.rx,gy=A.y+v*A.ry;if(D(p.x,p.y,gx,gy)<Math.max(22,A.rx*.18)){st.gdrag={k,x:p.x,y:p.y,mv:0,from:i};return}}},
    move(st,K,p){const d=st.drag||st.gdrag;if(!d)return;d.mv+=D(p.x,p.y,d.x,d.y);d.x=p.x;d.y=p.y},
    up(st,K,p,step){
      if(st.drag){const d=st.drag;st.drag=null;const{x,y,s}=this.geo(st,K,step);if(d.mv<12||D(p.x,p.y,x,y)<s*.55){st.ph='plating';st.pt=0;K.fx('serve');K.say(VES.DISH_TYPE[step.dish]==='olla'||VES.DISH_TYPE[step.dish]==='tazon'?'tazon':step.dish==='tortillas'?'tortillero':'plato')}return}
      const d=st.gdrag;st.gdrag=null;if(!d)return;const A=this.area(st,K,step);
      const inside=(x,y)=>{const u=(x-A.x)/A.rx,v=(y-A.y)/A.ry;return u*u+v*v<=1.25};
      if(d.from!=null){if(d.mv<10)return;if(inside(p.x,p.y)){st.g[d.from]=[d.k,+((p.x-A.x)/A.rx).toFixed(2),+((p.y-A.y)/A.ry).toFixed(2)]}else st.g.splice(d.from,1);K.fx('place');K.changed();return}
      if(st.g.length>=12)return;
      let u,v;if(d.mv<12||!inside(p.x,p.y)){if(d.mv>=12)return;const a=rnd()*TAU,r=Math.sqrt(rnd())*.75;u=Math.cos(a)*r;v=Math.sin(a)*r}else{u=(p.x-A.x)/A.rx;v=(p.y-A.y)/A.ry}
      st.g.push([d.k,+u.toFixed(2),+v.toFixed(2)]);K.fx('garnish');K.buzz(6);if(!st.g.slice(0,-1).some(x=>x[0]===d.k))K.say(d.k);K.changed()},
    tick(st,K,dt,step){if(st.ph==='plating'){st.pt+=dt/.7;if(st.pt>=1){st.ph=(st.garn||[]).length?'garnish':'done';K.changed()}}},
    drawSrc(c,K,step,g){const f=step.from;
      if(SRC_VES[f]){VES.draw(c,f,g,K.pots[f]||POT.make(),{t:K.t,steam:f==='olla'?1:0});return}
      VES.surfaceDraw(c,f,g,K.t);const b=step.base;
      if(b){const{P,s}=VES.spots(f,g,b.n);P.forEach((q,i)=>ART.ing(c,b.w,q[0],q[1],s*(b.w==='bolillo'?1.1:1.2),{f:b.f,layers:b.layers,baked:b.baked,seed:i+1}));return}
      const it=itemOf(step.src||'tortilla'),n=it.w==='platano'?5:it.w==='quesadilla'?2:3,{P,s}=VES.spots(f,g,n);P.forEach((q,i)=>ART.ing(c,it.w,q[0],q[1],s*(it.f==='rebanada'?1:1),{f:it.f,char:1,seed:i}))},
    drawEmpty(c,K,step,x,y,s){const t=VES.DISH_TYPE[step.dish];
      if(step.dish==='tortillas'){const r=s*.5;fillE(c,x,y+r*.25,r,r*.5,'#9a6a32');fillE(c,x,y,r*.95,r*.45,'#b8834a');c.beginPath();c.moveTo(x-r*.9,y-r*.1);c.quadraticCurveTo(x-r*.2,y-r*.5,x+r*.1,y+r*.05);c.quadraticCurveTo(x-r*.4,y+r*.4,x-r*.9,y-r*.1);c.fillStyle='#e6e1d6';c.fill();return}
      if(t)VES.draw(c,t==='olla'?'olla':t,{cx:x,cy:y,R:s*.42},POT.make(),{t:K.t});else VES.surfaceDraw(c,'plato',{cx:x,cy:y,R:s*.5},K.t)},
    draw(st,K,c,step){st.garn=K.recipe?K.recipe.garnish:[];const{x,y,s,src}=this.geo(st,K,step);
      if(st.ph==='drag'||st.ph==='plating'){
        const e=st.ph==='plating'?ease(st.pt):0;this.drawEmpty(c,K,step,x,y,s);
        if(st.ph==='plating'){c.save();c.globalAlpha=e;VES.dish(c,step.dish,x,y,s,K.t);c.restore()}
        if(e<1){c.save();c.globalAlpha=1-e;let gx=src.cx,gy=src.cy;if(st.drag&&st.drag.mv>8){gx+=st.drag.x-st.drag.x0;gy+=st.drag.y-st.drag.y0}this.drawSrc(c,K,step,{cx:gx,cy:gy,R:src.R});c.restore()}
        return}
      VES.dish(c,step.dish,x,y,s,K.t);
      const A=this.area(st,K,step),gs=Math.max(26,Math.min(A.rx*.4,64));
      st.g.forEach(([k,u,v],i)=>{if(st.gdrag&&st.gdrag.from===i)return;ART.garnish(c,k,A.x+u*A.rx,A.y+v*A.ry,gs)});
      if(st.ph==='garnish'){const tr=tray(K,st.garn.length);st.garn.forEach((k,i)=>{ART.garnish(c,k,tr[i].x,tr[i].y,tr[i].s*.8);label(c,K,wordOf(k),tr[i].x,tr[i].y+tr[i].s*.5,K.W/st.garn.length-6)})}
      if(st.gdrag)ART.garnish(c,st.gdrag.k,st.gdrag.x,st.gdrag.y,gs*1.1)},
    canFinish:st=>st.ph==='garnish',
    prog:st=>st.ph==='drag'?0:st.ph==='plating'?st.pt*.9:1,
    done:st=>st.fin||st.ph==='done',
    demo(st,K,step){if(st.ph==='drag'){const{x,y,src}=this.geo(st,K,step);return{k:'drag',a:[src.cx,src.cy],b:[x,y]}}
      if(st.ph==='garnish'&&!st.g.length&&(st.garn||[]).length){const tr=tray(K,st.garn.length),A=this.area(st,K,step);return{k:'drag',a:[tr[0].x,tr[0].y],b:[A.x,A.y]}}return null},
    save:st=>({ph:st.ph==='plating'?'garnish':st.ph,g:st.g}),
    words:(step,rec)=>[VES.DISH_TYPE[step.dish]==='olla'||VES.DISH_TYPE[step.dish]==='tazon'?'tazon':step.dish==='tortillas'?'tortillero':VES.DISH_TYPE[step.dish]||'plato',...((rec&&rec.garnish)||[])]
  };

  /* what each step's chips show: the verb first, then the things in it (no repeats) */
  function wordsOf(step,rec){const k=KINDS[step.k];const w=(k&&k.words?k.words(step,rec):[]).filter(x=>x&&WORDS[x]);return[...new Set(w)]}
  const AMBIENT={cook:'sizzle',wait:'bubble'};
  return{KINDS,wordsOf,itemOf,addTo,stage,tray,label,AMBIENT,clamp};
})();
if(typeof module!=='undefined')module.exports={STEPS};
