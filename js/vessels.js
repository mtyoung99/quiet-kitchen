/* Pots, pans, bowls, glasses, tools, the counter and the finished dishes. Uses ART from art.js.
   A vessel is placed by g = {cx, cy, R}: its centre and half-width. Its contents C are kept in a "pot":
   {mix: [{c colour, a amount, o opacity}], ch: [chunks], foam, lid}. */
const POT=(()=>{
  const make=()=>({mix:[],ch:[],foam:0,lid:false});
  const liquid=C=>C.mix.reduce((s,m)=>s+m.a,0);
  const level=C=>Math.min(1,liquid(C)+C.ch.reduce((s,k)=>s+(k.k==='pile'||k.k==='lump'?.07:k.k==='whole'?.025:.004),0));
  function color(C){const tot=liquid(C);if(!tot)return null;let r=0,g=0,b=0,o=0;
    for(const m of C.mix){const n=parseInt(m.c.slice(1),16),w=m.a/tot;r+=((n>>16)&255)*w;g+=((n>>8)&255)*w;b+=(n&255)*w;o+=(m.o==null?1:m.o)*w}
    return{c:'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),o}}
  /* replace whatever liquid there is with one colour (after stirring, boiling or blending) */
  function settle(C,c,o){const a=Math.max(.15,liquid(C)+C.ch.filter(k=>k.k==='pile'||k.k==='lump').length*.06);C.mix=[{c,a:Math.min(1,a),o:o==null?.95:o}]}
  return{make,level,color,settle,liquid};
})();

const VES=(()=>{
  const{TAU,mix,shade,rgba,rng,E,fillE,ball,ballFill,blob,line,rrect,ice,pile}=ART;
  const TOP={tazon:{ry:.36,d:.32},olla:{ry:.34,d:.4},molcajete:{ry:.36,d:.3},jarrito:{ry:.36,d:.3},sarten:{ry:.55,d:.04,flat:1},comal:{ry:.55,d:0,flat:1},plato:{ry:.58,d:.02,flat:1}};
  const SIDE={jarra:[.6,.9,.95],vaso:[.42,.75,.8],licuadora:[.5,1,.45]};
  /* where the contents sit */
  function mouth(type,g){
    const{cx,cy,R}=g;
    if(TOP[type]){const t=TOP[type];return{top:1,x:cx,y:cy,rx:R,ry:R*t.ry,d:R*t.d,flat:t.flat}}
    const s=SIDE[type]||SIDE.jarra;return{side:1,x:cx,x0:cx-R*s[0],x1:cx+R*s[0],yt:cy-R*s[1],yb:cy+R*s[2]};
  }
  /* the liquid's surface for a level 0..1 */
  function surface(m,lvl){
    if(m.top){if(m.flat)return{x:m.x,y:m.y,rx:m.rx*.86,ry:m.ry*.86};const k=.8+.2*lvl;return{x:m.x,y:m.y+m.d*(1-lvl)*.9,rx:m.rx*.9*k,ry:m.ry*.9*k}}
    return{y:m.yb-(m.yb-m.yt)*.92*lvl};
  }
  /* is (x,y) over the vessel? (with some slack for fingers) */
  function hit(type,g,x,y,slack=1.25){const m=mouth(type,g);if(m.top){const dx=(x-m.x)/(m.rx*slack),dy=(y-m.y-m.d*.5)/((m.ry+m.d)*slack);return dx*dx+dy*dy<=1}
    return x>m.x0-g.R*.3*slack&&x<m.x1+g.R*.3*slack&&y>m.yt-g.R*.4*slack&&y<m.yb+g.R*.2}

  /* ---------- drawing the vessels ---------- */
  function bodyTop(c,type,g){
    const{cx,cy,R}=g,m=mouth(type,g);
    if(type==='tazon'){ // talavera bowl
      c.beginPath();c.ellipse(cx,cy,R,m.ry,0,Math.PI,0,true);c.bezierCurveTo(cx+R,cy+R*.62,cx+R*.45,cy+R*.86,cx,cy+R*.86);c.bezierCurveTo(cx-R*.45,cy+R*.86,cx-R,cy+R*.62,cx-R,cy);
      const gr=c.createLinearGradient(cx-R,0,cx+R,0);gr.addColorStop(0,'#dcd3c0');gr.addColorStop(.35,'#fbf7ee');gr.addColorStop(1,'#cfc4ad');c.fillStyle=gr;c.fill();
      c.save();c.clip();for(let i=-4;i<=4;i++){const px=cx+i*R*.26,py=cy+R*.42;flower(c,px,py,R*.09,i%2?'#2c5ca8':'#e2a23a')}line(c,[[cx-R,cy+R*.15],[cx+R,cy+R*.15]],'#2c5ca8',R*.035);line(c,[[cx-R,cy+R*.68],[cx+R,cy+R*.68]],'#2c5ca8',R*.03);c.restore();
      fillE(c,cx,cy+R*.86,R*.3,R*.06,'#c9bea6');
    }else if(type==='olla'){ // clay pot
      c.beginPath();c.moveTo(cx-R*.95,cy);c.bezierCurveTo(cx-R*1.35,cy+R*.5,cx-R*.9,cy+R*1.1,cx,cy+R*1.1);c.bezierCurveTo(cx+R*.9,cy+R*1.1,cx+R*1.35,cy+R*.5,cx+R*.95,cy);c.closePath();
      const gr=c.createLinearGradient(cx-R*1.2,0,cx+R*1.2,0);gr.addColorStop(0,'#8a3f1e');gr.addColorStop(.38,'#cf7445');gr.addColorStop(1,'#7a3418');c.fillStyle=gr;c.fill();
      c.save();c.clip();line(c,[[cx-R*1.3,cy+R*.38],[cx+R*1.3,cy+R*.38]],'#f1d9b0',R*.04);for(let i=-5;i<=5;i++)fillE(c,cx+i*R*.22,cy+R*.5,R*.03,R*.03,'#f1d9b0');c.restore();
      for(const s of[-1,1]){c.beginPath();c.arc(cx+s*R*1.08,cy+R*.25,R*.13,s>0?-1.4:1.7,s>0?1.4:4.6);c.strokeStyle='#9a4a24';c.lineWidth=R*.07;c.stroke()}
      fillE(c,cx,cy,R*1.03,m.ry*1.12,'#b45c32');
    }else if(type==='molcajete'){ // volcanic stone mortar on three legs
      for(const s of[-.55,0,.55])c.fillStyle='#4a4644',rrect(c,cx+s*R-R*.11,cy+R*.62,R*.22,R*.32,R*.08),c.fill();
      c.beginPath();c.ellipse(cx,cy,R,m.ry,0,Math.PI,0,true);c.bezierCurveTo(cx+R*1.02,cy+R*.6,cx+R*.5,cy+R*.82,cx,cy+R*.82);c.bezierCurveTo(cx-R*.5,cy+R*.82,cx-R*1.02,cy+R*.6,cx-R,cy);
      const gr=c.createLinearGradient(cx-R,0,cx+R,0);gr.addColorStop(0,'#3a3634');gr.addColorStop(.4,'#6b6562');gr.addColorStop(1,'#2e2a28');c.fillStyle=gr;c.fill();
      c.save();c.clip();const Rn=rng(5);for(let i=0;i<60;i++)fillE(c,cx+(Rn()-.5)*R*2,cy+Rn()*R*.8,R*.018,R*.014,'rgba(20,18,16,.6)');c.restore();
      fillE(c,cx,cy,R*1.04,m.ry*1.12,'#5a5552');
    }else if(type==='jarrito'){ // clay mug
      c.beginPath();c.arc(cx+R*1.05,cy+R*.45,R*.32,-1.5,1.5);c.strokeStyle='#9a4a24';c.lineWidth=R*.14;c.stroke();
      c.beginPath();c.ellipse(cx,cy,R,m.ry,0,Math.PI,0,true);c.bezierCurveTo(cx+R*1.1,cy+R*.6,cx+R*.8,cy+R*1.1,cx,cy+R*1.1);c.bezierCurveTo(cx-R*.8,cy+R*1.1,cx-R*1.1,cy+R*.6,cx-R,cy);
      const gr=c.createLinearGradient(cx-R,0,cx+R,0);gr.addColorStop(0,'#8a3f1e');gr.addColorStop(.38,'#d27a48');gr.addColorStop(1,'#7a3418');c.fillStyle=gr;c.fill();
      c.save();c.clip();for(let i=-3;i<=3;i++)flower(c,cx+i*R*.36,cy+R*.5,R*.11,'#f1d9b0');c.restore();
      fillE(c,cx,cy,R*1.03,m.ry*1.12,'#b45c32');
    }else if(type==='sarten'){
      c.save();c.translate(cx+R*.95,cy);c.rotate(-.12);rrect(c,0,-R*.08,R*.9,R*.16,R*.08);c.fillStyle='#2a2a2c';c.fill();rrect(c,R*.45,-R*.1,R*.5,R*.2,R*.1);c.fillStyle='#6b4a2e';c.fill();c.restore();
      fillE(c,cx,cy+R*.06,R*1.02,m.ry*1.1,'#1c1c1e');fillE(c,cx,cy,R*1.02,m.ry*1.05,'#3a3a3e');
    }else if(type==='comal'){
      fillE(c,cx,cy+R*.08,R*1.02,m.ry*1.08,'#151515');fillE(c,cx,cy,R*1.02,m.ry*1.02,'#2c2b2a');
      for(const s of[-1,1]){fillE(c,cx+s*R*1.02,cy,R*.08,R*.05,'#2c2b2a')}
    }else if(type==='plato'){
      fillE(c,cx,cy+R*.05,R*1.02,m.ry*1.06,'rgba(0,0,0,.15)');fillE(c,cx,cy,R,m.ry,'#fbf7ee');
      c.strokeStyle='#2c5ca8';c.lineWidth=R*.045;E(c,cx,cy,R*.93,m.ry*.92);c.stroke();
      for(let i=0;i<14;i++){const a=i/14*TAU;fillE(c,cx+Math.cos(a)*R*.86,cy+Math.sin(a)*m.ry*.85,R*.025,R*.025,i%2?'#e2a23a':'#2c5ca8')}
      E(c,cx,cy,R*.78,m.ry*.76);c.strokeStyle='rgba(44,92,168,.35)';c.lineWidth=R*.015;c.stroke();
    }
  }
  function flower(c,x,y,r,col){for(let i=0;i<5;i++){const a=i/5*TAU;fillE(c,x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.42,r*.42,col)}fillE(c,x,y,r*.35,r*.35,'#fff6dc')}
  function inside(c,type,g){const m=mouth(type,g);if(m.flat)return;
    E(c,m.x,m.y,m.rx,m.ry);const col=type==='tazon'?'#efe7d6':type==='molcajete'?'#4a4644':type==='olla'||type==='jarrito'?'#6a2c14':'#333';
    const gr=c.createLinearGradient(0,m.y-m.ry,0,m.y+m.ry);gr.addColorStop(0,shade(col,-.35));gr.addColorStop(1,col);c.fillStyle=gr;c.fill()}
  function lip(c,type,g){const m=mouth(type,g);if(m.flat)return;c.save();E(c,m.x,m.y,m.rx,m.ry);c.strokeStyle=type==='tazon'?'#2c5ca8':type==='molcajete'?'#6b6562':'#c46a3a';c.lineWidth=g.R*.05;c.stroke();c.restore()}

  /* ---------- the contents ---------- */
  function chunk(c,k,x,y,s,a){
    const sz=s*(k.s||1);if(sz<.4)return;
    c.save();c.globalAlpha*=k.al==null?1:k.al;
    switch(k.k){
      case'dice':c.translate(x,y);c.rotate(k.r||a);rrect(c,-sz/2,-sz/2,sz,sz*.8,sz*.25);c.fillStyle=k.c;c.fill();c.fillStyle='rgba(255,255,255,.25)';rrect(c,-sz/2,-sz/2,sz,sz*.28,sz*.12);c.fill();break;
      case'leaf':ART.cleaf(c,x,y,sz*.5,k.c,(k.r*100)|0);break;
      case'bean':fillE(c,x,y,sz*.55,sz*.36,k.c,k.r||0);fillE(c,x-sz*.12,y-sz*.1,sz*.18,sz*.08,'rgba(255,255,255,.3)');break;
      case'grain':fillE(c,x,y,sz*.32,sz*.14,k.c,k.r||0);break;
      case'flower':blob(c,x,y,sz*.6,(k.r*100)|0,.6,6,.7);c.fillStyle=k.c;c.fill();break;
      case'ice':ice(c,x,y,sz*1.1,k.r||0);break;
      case'pile':ART.mound(c,x,y,sz*1.5,sz*.9,k.c,(k.r*100)|0);break;
      case'lump':ART.dough(c,x,y,sz*1.6,k.c,.5,(k.r*100)|0);break;
      case'yolk':blob(c,x,y,sz*1.1,(k.r*100)|0,.25,8,.8);c.fillStyle='rgba(255,255,255,.92)';c.fill();ball(c,x+sz*.1,y,sz*.42,sz*.4,'#f6b21f',.4);break;
      case'stick':c.translate(x,y);c.rotate(k.r||0);rrect(c,-sz*1.3,-sz*.18,sz*2.6,sz*.36,sz*.15);c.fillStyle='#8a5432';c.fill();break;
      case'whole':ART.ing(c,k.w,x,y,sz*2.2,{f:k.f,seed:(k.r*100)|0});break;
      case'drop':fillE(c,x,y,sz*.3,sz*.3,k.c);break;
      case'raisin':blob(c,x,y,sz*.45,(k.r*100)|0,.5,6,.7);c.fillStyle='#4a2a3a';c.fill();break;
    }
    c.restore();
  }
  const FLOAT={ice:1,leaf:1,stick:1,raisin:0};
  function contents(c,type,g,C,rot=0,t=0){
    const m=mouth(type,g),lv=POT.level(C),col=POT.color(C),s=g.R*.16;
    if(m.top){
      const sf=surface(m,lv);c.save();if(!m.flat){E(c,m.x,m.y,m.rx*.97,m.ry*.95);c.clip()}
      if(col&&lv>0){E(c,sf.x,sf.y,sf.rx,sf.ry);c.globalAlpha=col.o;const gr=c.createRadialGradient(sf.x-sf.rx*.3,sf.y-sf.ry*.4,sf.rx*.05,sf.x,sf.y,sf.rx);gr.addColorStop(0,shade(col.c,.18));gr.addColorStop(1,shade(col.c,-.12));c.fillStyle=gr;c.fill();c.globalAlpha=1;
        if(m.flat&&type==='sarten'){c.globalAlpha=.35;E(c,sf.x-sf.rx*.3,sf.y-sf.ry*.35,sf.rx*.3,sf.ry*.12);c.fillStyle='#fff';c.fill();c.globalAlpha=1}}
      const cs=Math.cos(rot),sn=Math.sin(rot);
      const order=C.ch.map((k,i)=>[k,i]).sort((A,B)=>A[0].v-B[0].v);
      for(const[k]of order){const u=k.u*cs-k.v*sn,v=k.u*sn+k.v*cs;chunk(c,k,sf.x+u*sf.rx*.78,sf.y+v*sf.ry*.78,s,rot)}
      if(C.foam>0){c.globalAlpha=Math.min(1,C.foam)*.9;ART.blob(c,sf.x,sf.y,sf.rx*.86,7,.08,12,sf.ry/sf.rx);const fg=c.createRadialGradient(sf.x-sf.rx*.2,sf.y-sf.ry*.3,2,sf.x,sf.y,sf.rx);fg.addColorStop(0,'#e9cfae');fg.addColorStop(1,'#b98a62');c.fillStyle=fg;c.fill();const R=rng(9);c.strokeStyle='rgba(255,245,230,.6)';c.lineWidth=1;for(let i=0;i<22;i++){const a=R()*TAU,d=Math.sqrt(R())*.75;E(c,sf.x+Math.cos(a+rot*.3)*sf.rx*d,sf.y+Math.sin(a+rot*.3)*sf.ry*d,s*(.08+R()*.12),s*(.06+R()*.08));c.stroke()}c.globalAlpha=1}
      c.restore();
    }else{
      const sf=surface(m,lv);c.save();sidePath(c,type,g);c.clip();
      if(col&&lv>0){c.globalAlpha=col.o;const gr=c.createLinearGradient(m.x0,0,m.x1,0);gr.addColorStop(0,shade(col.c,-.15));gr.addColorStop(.4,shade(col.c,.12));gr.addColorStop(1,shade(col.c,-.2));c.fillStyle=gr;c.fillRect(m.x0-g.R,sf.y,(m.x1-m.x0)+g.R*2,m.yb-sf.y+g.R);c.globalAlpha=Math.min(1,col.o+.1);fillE(c,m.x,sf.y,(m.x1-m.x0)/2,g.R*.06,shade(col.c,.2));c.globalAlpha=1}
      const w=(m.x1-m.x0)/2;
      for(const k of C.ch){const fl=FLOAT[k.k]&&lv>.05,px=m.x+(k.u*Math.cos(rot*.6)+k.v*Math.sin(rot*.6)*.3)*w*.7;const py=fl?sf.y+s*.3+(k.v+1)*s*.4:m.yb-s*.5-(k.v+1)*.5*Math.min(m.yb-sf.y,(m.yb-m.yt)*.3)*.6;chunk(c,k,px,py,s,rot)}
      if(C.foam>0){c.globalAlpha=C.foam;c.fillStyle='#f3e6d0';c.fillRect(m.x0-g.R,sf.y-s*.6*C.foam,(m.x1-m.x0)+g.R*2,s*.8*C.foam);c.globalAlpha=1}
      c.restore();
    }
  }
  function sidePath(c,type,g){const{cx,cy,R}=g,m=mouth(type,g);
    c.beginPath();
    if(type==='jarra'){c.moveTo(m.x0-R*.08,m.yt);c.lineTo(m.x1,m.yt);c.lineTo(m.x1+R*.04,m.yb-R*.1);c.quadraticCurveTo(m.x1+R*.04,m.yb,m.x1-R*.1,m.yb);c.lineTo(m.x0+R*.1,m.yb);c.quadraticCurveTo(m.x0-R*.04,m.yb,m.x0-R*.04,m.yb-R*.1);c.closePath()}
    else if(type==='vaso'){c.moveTo(m.x0-R*.05,m.yt);c.lineTo(m.x1+R*.05,m.yt);c.lineTo(m.x1-R*.04,m.yb);c.lineTo(m.x0+R*.04,m.yb);c.closePath()}
    else{c.moveTo(m.x0-R*.06,m.yt);c.lineTo(m.x1+R*.06,m.yt);c.lineTo(m.x1-R*.05,m.yb);c.lineTo(m.x0+R*.05,m.yb);c.closePath()}
    void cx;void cy;
  }
  function glass(c,type,g,back){
    const{cx,cy,R}=g,m=mouth(type,g);
    if(back){
      if(type==='licuadora'){ // the motor base
        rrect(c,cx-R*.62,m.yb,R*1.24,R*.6,R*.12);const gr=c.createLinearGradient(cx-R*.6,0,cx+R*.6,0);gr.addColorStop(0,'#b9bcc2');gr.addColorStop(.4,'#eef0f3');gr.addColorStop(1,'#9a9da3');c.fillStyle=gr;c.fill();
        fillE(c,cx,m.yb+R*.33,R*.13,R*.11,'#d64545');fillE(c,cx,m.yb+R*.31,R*.09,R*.07,'#ef6a6a');
      }
      sidePath(c,type,g);c.fillStyle='rgba(225,240,250,.22)';c.fill();return;
    }
    sidePath(c,type,g);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=Math.max(1.5,R*.035);c.stroke();
    c.fillStyle='rgba(255,255,255,.35)';c.fillRect(m.x0+R*.06,m.yt+R*.1,R*.07,(m.yb-m.yt)*.75);
    if(type==='vaso'){line(c,[[m.x0-R*.05,m.yt+R*.02],[m.x1+R*.05,m.yt+R*.02]],'#3a7bd5',R*.06)}
    if(type==='jarra'){c.beginPath();c.moveTo(m.x1,m.yt+R*.25);c.bezierCurveTo(m.x1+R*.55,m.yt+R*.25,m.x1+R*.55,m.yb-R*.45,m.x1+R*.02,m.yb-R*.35);c.strokeStyle='rgba(235,245,255,.85)';c.lineWidth=R*.09;c.stroke();
      c.beginPath();c.moveTo(m.x0-R*.08,m.yt);c.lineTo(m.x0-R*.24,m.yt-R*.1);c.lineTo(m.x0+R*.05,m.yt+R*.05);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=R*.035;c.stroke()}
    if(type==='licuadora'){fillE(c,cx,m.yb-R*.05,R*.18,R*.05,'#9a9da3');line(c,[[cx-R*.22,m.yb-R*.12],[cx+R*.22,m.yb-R*.02]],'#c9ccd2',R*.04);rrect(c,m.x0-R*.08,m.yt-R*.12,(m.x1-m.x0)+R*.16,R*.14,R*.05);c.fillStyle='#3a3a3e';c.fill()}
  }
  /* draw a whole vessel with its contents. opt: {rot (stir angle), t, lid, steam, bubbles, noBase} */
  function draw(c,type,g,C,opt={}){
    C=C||POT.make();const rot=opt.rot||0,t=opt.t||0;
    if(TOP[type]){bodyTop(c,type,g);inside(c,type,g);contents(c,type,g,C,rot,t);lip(c,type,g);
      if(opt.bubbles){const m=mouth(type,g),sf=surface(m,POT.level(C));for(let i=0;i<7;i++){const ph=(t*.9+i*.37)%1,a=i*2.4;c.globalAlpha=Math.sin(ph*Math.PI)*.7;E(c,sf.x+Math.cos(a)*sf.rx*.55,sf.y+Math.sin(a)*sf.ry*.5,g.R*.05*(.5+ph),g.R*.03*(.5+ph));c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.5;c.stroke()}c.globalAlpha=1}
      if(opt.lid||C.lid)lidOn(c,type,g);
    }else{if(opt.noBase&&type==='licuadora'){sidePath(c,type,g);c.fillStyle='rgba(225,240,250,.22)';c.fill()}else glass(c,type,g,true);contents(c,type,g,C,rot,t);glass(c,type,g,false)}
    if(opt.steam)steam(c,g.cx,mouth(type,g).top?g.cy-g.R*.1:mouth(type,g).yt,g.R,t,opt.steam);
  }
  function lidOn(c,type,g){const m=mouth(type,g);fillE(c,m.x,m.y-g.R*.04,m.rx*1.02,m.ry*1.05,'#b45c32');fillE(c,m.x,m.y-g.R*.08,m.rx*.9,m.ry*.85,'#c96e40');fillE(c,m.x,m.y-g.R*.16,g.R*.14,g.R*.08,'#8a3f1e')}
  function steam(c,x,y,R,t,amt=1){c.save();c.lineCap='round';for(let i=0;i<3;i++){const ph=(t*.35+i/3)%1;c.globalAlpha=Math.sin(ph*Math.PI)*.45*amt;c.beginPath();const bx=x+(i-1)*R*.35;for(let k=0;k<=10;k++){const yy=y-ph*R*.6-k*R*.06,xx=bx+Math.sin(k*.7+t*1.6+i)*R*.06;k?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.strokeStyle='#fff';c.lineWidth=R*.06;c.stroke()}c.restore()}

  /* ---------- work surfaces ---------- */
  function tabla(c,g){const{cx,cy,R}=g,w=R*2.1,h=R*1.45;
    c.fillStyle='rgba(0,0,0,.18)';rrect(c,cx-w/2+R*.03,cy-h/2+R*.06,w,h,R*.16);c.fill();
    rrect(c,cx-w/2,cy-h/2,w,h,R*.16);const gr=c.createLinearGradient(0,cy-h/2,0,cy+h/2);gr.addColorStop(0,'#e3b679');gr.addColorStop(1,'#c99556');c.fillStyle=gr;c.fill();
    c.save();c.clip();c.strokeStyle='rgba(120,70,30,.18)';c.lineWidth=1.2;for(let i=0;i<9;i++){c.beginPath();const yy=cy-h/2+(i+.5)*h/9;for(let k=0;k<=12;k++){const xx=cx-w/2+k*w/12;const y2=yy+Math.sin(k*.9+i)*R*.02;k?c.lineTo(xx,y2):c.moveTo(xx,y2)}c.stroke()}c.restore();
    fillE(c,cx+w/2-R*.2,cy-h/2+R*.2,R*.07,R*.07,'rgba(80,50,20,.5)');}
  function charola(c,g){const{cx,cy,R}=g,w=R*2.1,h=R*1.45;
    c.fillStyle='rgba(0,0,0,.2)';rrect(c,cx-w/2+R*.03,cy-h/2+R*.06,w,h,R*.08);c.fill();
    rrect(c,cx-w/2,cy-h/2,w,h,R*.08);c.fillStyle='#9ea3aa';c.fill();rrect(c,cx-w/2+R*.06,cy-h/2+R*.06,w-R*.12,h-R*.12,R*.05);const gr=c.createLinearGradient(0,cy-h/2,0,cy+h/2);gr.addColorStop(0,'#c4c8ce');gr.addColorStop(1,'#a9aeb5');c.fillStyle=gr;c.fill();}
  function surfaceDraw(c,type,g,t){if(type==='tabla')tabla(c,g);else if(type==='charola')charola(c,g);else{bodyTop(c,type,g);if(type==='comal'||type==='sarten'){c.save();c.globalAlpha=.12+.05*Math.sin(t*2);E(c,g.cx,g.cy,g.R*.7,g.R*.38);c.fillStyle='#ff8a3a';c.fill();c.restore()}}}
  /* where n items sit on a surface, and how big each is */
  function spots(type,g,n){const{cx,cy,R}=g,P=[];let s;
    if(type==='comal'||type==='sarten'||type==='plato'){
      const ry=R*(TOP[type]?TOP[type].ry:.55);
      if(n===1){P.push([cx,cy]);s=R*1.15}
      else if(n===2){P.push([cx-R*.45,cy],[cx+R*.45,cy]);s=R*.82}
      else if(n===3){if(type==='plato'){P.push([cx,cy-ry*.45],[cx,cy],[cx,cy+ry*.45]);s=R*1.1}else{P.push([cx-R*.5,cy-ry*.3],[cx+R*.5,cy-ry*.3],[cx,cy+ry*.38]);s=R*.72}}
      else if(n===4){P.push([cx-R*.45,cy-ry*.38],[cx+R*.45,cy-ry*.38],[cx-R*.45,cy+ry*.38],[cx+R*.45,cy+ry*.38]);s=R*.62}
      else{for(let i=0;i<n;i++){const a=i/n*TAU-Math.PI/2;P.push([cx+Math.cos(a)*R*.55,cy+Math.sin(a)*ry*.55])}s=R*.5}
    }else{ // tabla, charola: a grid
      const cols=n<=2?n:n<=4?2:3,rows=Math.ceil(n/cols),w=R*1.8,h=R*1.2;
      for(let i=0;i<n;i++){const c2=i%cols,r=Math.floor(i/cols);P.push([cx-w/2+(c2+.5)*w/cols,cy-h/2+(r+.5)*h/rows])}
      s=Math.min(w/cols,h/rows)*.92;
    }
    return{P,s};
  }

  /* ---------- tools ---------- */
  function tool(c,name,x,y,s,ang=-1.1){
    c.save();c.translate(x,y);c.rotate(ang+Math.PI/2);
    if(name==='cuchara'||name==='espatula'){
      const gr=c.createLinearGradient(-s*.05,0,s*.05,0);gr.addColorStop(0,'#b07a42');gr.addColorStop(.5,'#d8a768');gr.addColorStop(1,'#9a6634');
      rrect(c,-s*.035,-s*1.05,s*.07,s*.95,s*.03);c.fillStyle=gr;c.fill();
      if(name==='cuchara'){E(c,0,0,s*.13,s*.18);c.fillStyle=gr;c.fill();E(c,0,s*.01,s*.08,s*.12);c.fillStyle='rgba(120,70,30,.3)';c.fill()}
      else{rrect(c,-s*.12,-s*.12,s*.24,s*.26,s*.05);c.fillStyle=gr;c.fill()}
    }else if(name==='tejolote'){
      c.beginPath();c.moveTo(-s*.1,-s*.65);c.quadraticCurveTo(-s*.14,0,-s*.17,s*.02);c.quadraticCurveTo(0,s*.14,s*.17,s*.02);c.quadraticCurveTo(s*.14,0,s*.1,-s*.65);c.quadraticCurveTo(0,-s*.75,-s*.1,-s*.65);
      const gr=c.createLinearGradient(-s*.17,0,s*.17,0);gr.addColorStop(0,'#3a3634');gr.addColorStop(.4,'#77706c');gr.addColorStop(1,'#2e2a28');c.fillStyle=gr;c.fill();
    }else if(name==='molinillo'){
      const gr=c.createLinearGradient(-s*.05,0,s*.05,0);gr.addColorStop(0,'#9a6634');gr.addColorStop(.5,'#d8a768');gr.addColorStop(1,'#8a5a2c');
      rrect(c,-s*.03,-s*1.1,s*.06,s*1.0,s*.03);c.fillStyle=gr;c.fill();
      for(const[yy,r]of[[-.12,.13],[0,.16],[.1,.12]]){E(c,0,s*yy,s*r,s*.06);c.fillStyle='#c48d52';c.fill();c.strokeStyle='#8a5a2c';c.lineWidth=1;c.stroke()}
      for(const yy of[-.5,-.62]){E(c,0,s*yy,s*.06,s*.025);c.fillStyle='#b07a42';c.fill()}
    }else if(name==='cuchillo'){
      c.beginPath();c.moveTo(-s*.08,-s*.45);c.lineTo(s*.06,-s*.45);c.lineTo(s*.06,s*.32);c.quadraticCurveTo(s*.02,s*.42,-s*.08,s*.45);c.closePath();
      const gr=c.createLinearGradient(-s*.08,0,s*.06,0);gr.addColorStop(0,'#d8dde3');gr.addColorStop(.6,'#f6f8fa');gr.addColorStop(1,'#a9b0b8');c.fillStyle=gr;c.fill();
      rrect(c,-s*.07,-s*.85,s*.13,s*.42,s*.04);c.fillStyle='#5a3a22';c.fill();fillE(c,0,-s*.75,s*.02,s*.02,'#ddd');fillE(c,0,-s*.55,s*.02,s*.02,'#ddd');
    }
    c.restore();
  }

  /* ---------- the counter ---------- */
  const LOOK={
    talavera:{wall:'#f3ead8',tile:'#2c5ca8',tile2:'#e2a23a',wood:'#c98f55',wood2:'#a8723e'},
    terracota:{wall:'#f2d7bd',tile:'#b8532a',tile2:'#2f7a6a',wood:'#a8693a',wood2:'#86502a'},
    jardin:{wall:'#e8efd9',tile:'#3f8a4e',tile2:'#e2a23a',wood:'#c79a62',wood2:'#a5784a'},
    noche:{wall:'#2a2f45',tile:'#5a76c8',tile2:'#e2a23a',wood:'#5e4430',wood2:'#4a3424'},
    bold:{wall:'#111',tile:'#fff',tile2:'#ffd23f',wood:'#2a2a2a',wood2:'#1a1a1a'}
  };
  function counter(c,W,H,style){
    const L=LOOK[style]||LOOK.talavera,th=Math.max(26,Math.min(60,H*.11));
    c.fillStyle=L.wall;c.fillRect(0,0,W,th);
    const ts=th*.5;for(let r=0;r<2;r++)for(let i=0;i<Math.ceil(W/ts)+1;i++){const x=i*ts+(r%2)*0,y=r*ts;c.fillStyle=L.wall;c.fillRect(x+1,y+1,ts-2,ts-2);
      const k=(i+r)%2;c.save();c.translate(x+ts/2,y+ts/2);c.fillStyle=k?L.tile:L.tile2;for(let q=0;q<4;q++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(ts*.35,-ts*.05,ts*.42,ts*.42);c.quadraticCurveTo(ts*.05,ts*.35,0,0);c.fill()}fillE(c,0,0,ts*.1,ts*.1,k?L.tile2:L.tile);c.restore()}
    c.fillStyle='rgba(0,0,0,.12)';c.fillRect(0,th-3,W,3);
    const gr=c.createLinearGradient(0,th,0,H);gr.addColorStop(0,L.wood);gr.addColorStop(1,L.wood2);c.fillStyle=gr;c.fillRect(0,th,W,H-th);
    const pl=Math.max(40,H*.16);c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=1.5;for(let y=th+pl;y<H;y+=pl){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
    const R=rng(3);c.strokeStyle='rgba(60,30,10,.08)';c.lineWidth=1;for(let i=0;i<26;i++){const y=th+R()*(H-th),x=R()*W;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+40,y+3,x+80,y-3,x+130,y+1);c.stroke()}
    const vg=c.createRadialGradient(W/2,H*.55,Math.min(W,H)*.3,W/2,H*.55,Math.max(W,H)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.22)');c.fillStyle=vg;c.fillRect(0,0,W,H);
    return th;
  }

  /* ---------- the tortilla press and the oven ---------- */
  function tortillera(c,g,p){
    const{cx,cy,R}=g,ry=R*.45;
    // base plate and hinge
    fillE(c,cx,cy+R*.1,R*1.02,ry*1.05,'#4a4a4e');fillE(c,cx,cy,R,ry,'#77777c');fillE(c,cx,cy,R*.92,ry*.9,'#8e8e93');
    rrect(c,cx-R*.15,cy-ry-R*.12,R*.3,R*.18,R*.04);c.fillStyle='#3a3a3e';c.fill();
    return{lid:()=>{ // the top plate, hinged at the back, closing as p goes 0..1
      const yc=cy-(1-p)*R*.95,ryp=ry*(.95-(1-p)*.0)+ (1-p)*R*.45;
      fillE(c,cx,yc+R*.06*p,R*1.0,ryp,'#55555a');fillE(c,cx,yc,R*.96,ryp*.94,'#7f7f85');fillE(c,cx-R*.2,yc-ryp*.3,R*.4,ryp*.2,'rgba(255,255,255,.18)');
      // the lever: pivots at the front right, swings from standing up to lying across the top
      const a=.55-p*2.15,lx=cx+R*.92,ly=cy+ry*.55;c.save();c.translate(lx,ly);c.rotate(a);rrect(c,-R*.06,-R*1.3,R*.12,R*1.3,R*.06);c.fillStyle='#3a3a3e';c.fill();rrect(c,-R*.1,-R*1.42,R*.2,R*.34,R*.09);c.fillStyle='#8a5a2c';c.fill();c.restore();fillE(c,lx,ly,R*.09,R*.07,'#2a2a2e');
    }};
  }
  function horno(c,g,glow,t){
    const{cx,cy,R}=g,w=R*2.2,h=R*1.8,x=cx-w/2,y=cy-h/2;
    rrect(c,x,y,w,h,R*.1);const gr=c.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#d9d4cc');gr.addColorStop(.5,'#f1ece4');gr.addColorStop(1,'#c9c3ba');c.fillStyle=gr;c.fill();
    for(let i=0;i<4;i++){fillE(c,x+w*(.2+i*.2),y+h*.1,R*.07,R*.07,'#3a3a3e')}
    rrect(c,x+w*.2,y+h*.2,w*.6,h*.06,R*.03);c.fillStyle='#8a8a90';c.fill();
    rrect(c,x+w*.1,y+h*.32,w*.8,h*.58,R*.08);c.fillStyle='#2a2522';c.fill();
    rrect(c,x+w*.14,y+h*.36,w*.72,h*.5,R*.06);const gw=c.createLinearGradient(0,y+h*.36,0,y+h*.86);gw.addColorStop(0,rgba('#ff9a3c',.25+glow*.55+.05*Math.sin(t*3)));gw.addColorStop(1,rgba('#c8501e',.4+glow*.4));c.fillStyle=gw;c.fill();
    return{x:cx,y:y+h*.62,w:w*.6,h:h*.4};
  }

  /* ---------- the finished dishes ---------- */
  function dish(c,id,x,y,s,t=0){
    const g={cx:x,cy:y,R:s*.5};c.save();
    const bowlOf=(type,col,o,ch,foam)=>{const C=POT.make();C.mix=[{c:col,a:.85,o:o==null?1:o}];C.ch=ch||[];C.foam=foam||0;draw(c,type,g,C,{t})};
    const R=rng(ART.hash(id));const chs=(k,cols,n,s2)=>{const a=[];for(let i=0;i<n;i++){const an=R()*TAU,d=Math.sqrt(R());a.push({k,c:cols[i%cols.length],u:Math.cos(an)*d,v:Math.sin(an)*d,r:R(),s:s2||1})}return a};
    const plate=()=>bodyTop(c,'plato',{cx:x,cy:y,R:s*.5});
    switch(id){
      case'limon':case'jamaica':case'horchata':{
        const col={limon:['#dcebb0',.78],jamaica:['#a81c45',.92],horchata:['#f3ead6',1]}[id];
        const C=POT.make();C.mix=[{c:col[0],a:.82,o:col[1]}];C.ch=chs('ice',['#fff'],3);if(id==='horchata')C.ch.push(...chs('grain',['#9a6034'],6,.5));
        draw(c,'vaso',{cx:x,cy:y,R:s*.5},C,{t});break}
      case'chocolate':{const C=POT.make();C.mix=[{c:'#7a4a30',a:.9,o:1}];C.foam=1;draw(c,'jarrito',{cx:x,cy:y-s*.1,R:s*.42},C,{t,steam:1});break}
      case'tortillas':{ // the basket with a cloth
        const r=s*.5;fillE(c,x,y+r*.25,r*1.0,r*.5,'#9a6a32');c.save();E(c,x,y+r*.2,r,r*.48);c.clip();c.strokeStyle='rgba(60,35,10,.35)';c.lineWidth=2;for(let i=-10;i<=10;i++){c.beginPath();c.moveTo(x+i*r*.12,y-r*.4);c.lineTo(x+i*r*.12+r*.2,y+r*.8);c.stroke()}c.restore();
        fillE(c,x,y,r*.95,r*.45,'#b8834a');for(let i=0;i<3;i++)ART.ing(c,'tortilla',x+(i-1)*r*.05,y-i*r*.04,r*1.6,{char:1,seed:i});
        c.beginPath();c.moveTo(x-r*.9,y-r*.1);c.quadraticCurveTo(x-r*.2,y-r*.5,x+r*.1,y+r*.05);c.quadraticCurveTo(x-r*.4,y+r*.4,x-r*.9,y-r*.1);c.fillStyle='#e6e1d6';c.fill();
        c.save();c.clip();for(let i=0;i<6;i++)line(c,[[x-r*.9+i*r*.18,y-r*.6],[x-r*.9+i*r*.18,y+r*.5]],i%2?'#d63c3c':'#2f7a4a',r*.05);c.restore();break}
      case'salsaroja':bowlOf('molcajete','#b3352a',1,chs('dice',['#d64a3a','#8e2318'],8,.6));break;
      case'guacamole':bowlOf('molcajete','#a3c158',1,[...chs('dice',['#c9e08a','#8fb046'],10,.8),...chs('dice',['#f6f1e2','#d93a2b'],8,.5),...chs('leaf',['#3d8030'],6,.8)]);break;
      case'salsaverde':bowlOf('tazon','#7c9f3a',1,chs('leaf',['#3d8030','#5aa040'],6,.6));break;
      case'pico':bowlOf('tazon','#e8d6c0',.0,[...chs('dice',['#d93a2b','#e8574a'],14),...chs('dice',['#f6f1e2'],8,.8),...chs('dice',['#3c8a35'],5,.7),...chs('leaf',['#4f9a3c'],6)]);break;
      case'frijoles':bowlOf('olla','#4b2b26',.95,[...chs('bean',['#5a2e2a','#6e3a32'],18),...chs('leaf',['#5b7f37'],2,1.3)]);break;
      case'arroz':bowlOf('tazon','#f2e8cf',1,[...chs('grain',['#fffaf0','#efe4cc'],26,.9),...chs('raisin',['#4a2a3a'],4),{k:'stick',u:.3,v:-.2,r:.5,s:1.2}]);break;
      case'quesadillas':plate();for(let i=0;i<2;i++)ART.ing(c,'quesadilla',x+(i?s*.18:-s*.18),y+(i?s*.02:-s*.06),s*.5,{char:1,seed:i+3});break;
      case'huevos':{plate();const C=POT.make();C.mix=[{c:'#f2c94e',a:.6,o:1}];const gg={cx:x-s*.06,cy:y,R:s*.32};c.save();blob(c,gg.cx,gg.cy,s*.28,4,.3,10,.6);c.fillStyle='#f2c94e';c.fill();c.clip();for(const k of[...chs('dice',['#d93a2b','#e8574a'],10,.5),...chs('dice',['#3c8a35'],5,.45),...chs('dice',['#f6f1e2'],5,.45)])chunk(c,k,gg.cx+k.u*s*.25,gg.cy+k.v*s*.15,s*.06,0);c.restore();
        for(let i=0;i<2;i++){c.save();c.translate(x+s*.3,y-s*.04+i*s*.06);c.rotate(.3);c.beginPath();c.moveTo(0,0);c.arc(0,0,s*.2,Math.PI*1.05,Math.PI*1.95);c.closePath();c.fillStyle=i?'#e8cf86':'#efd99a';c.fill();ART.char(c,0,-s*.08,s*.1,s*.05,.6,i,'#8a5a2a',4);c.restore()}break}
      case'molletes':{plate();const sp=spots('plato',{cx:x,cy:y,R:s*.5},4);sp.P.forEach((p,i)=>ART.ing(c,'bolillo',p[0],p[1],sp.s*1.1,{f:'mitad',layers:['frijoles','quesoderretido'],seed:i+1}));break}
      case'enchiladas':{plate();const sp=spots('plato',{cx:x,cy:y,R:s*.5},3);sp.P.forEach((p,i)=>ART.ing(c,'enchilada',p[0],p[1],sp.s,{layers:['salsaverde','crema','quesofresco'],seed:i+2}));break}
      case'platanos':{plate();const sp=spots('plato',{cx:x,cy:y,R:s*.5},5);sp.P.forEach((p,i)=>ART.ing(c,'platano',p[0],p[1],sp.s*1.3,{f:'rebanada',char:1,seed:i}));break}
      case'conchas':{plate();const sp=spots('plato',{cx:x,cy:y,R:s*.5},4);sp.P.forEach((p,i)=>ART.ing(c,'concha',p[0],p[1],sp.s*1.35,{baked:true,seed:i}));break}
      case'polvorones':{plate();const sp=spots('plato',{cx:x,cy:y,R:s*.5},6);sp.P.forEach((p,i)=>ART.ing(c,'polvoron',p[0],p[1],sp.s*1.5,{layers:['azucarglass'],seed:i}));break}
    }
    c.restore();
  }
  /* the vessel each dish comes to the table in, and where its garnishes may go */
  const DISH_TYPE={limon:'vaso',jamaica:'vaso',horchata:'vaso',chocolate:'jarrito',salsaroja:'molcajete',guacamole:'molcajete',salsaverde:'tazon',pico:'tazon',frijoles:'olla',arroz:'tazon'};
  function garnishArea(id,x,y,s){const t=DISH_TYPE[id];
    if(t==='vaso')return{x,y:y-s*.38,rx:s*.3,ry:s*.08,glass:true};
    if(t==='jarrito')return{x:x+s*.05,y:y-s*.1,rx:s*.55,ry:s*.42,around:true};
    if(t)return{x,y,rx:s*.42,ry:s*.16};
    return{x,y,rx:s*.46,ry:s*.27};}
  return{mouth,surface,hit,draw,contents,chunk,steam,lidOn,surfaceDraw,spots,tool,counter,tortillera,horno,dish,DISH_TYPE,garnishArea,sidePath,LOOK,TOP,SIDE,flower};
})();
if(typeof module!=='undefined')module.exports={POT,VES};
