/* Quiet Kitchen drawings: every ingredient, garnish and small helper, drawn with canvas paths (no images).
   ART.ing(ctx, key, x, y, size, opts) draws an ingredient centred on x,y; size is about its width.
   opts: f (form: mitad, picado, asado, cocido, rebanada), char (0..1 toasted), seed, and per-item extras. */
const ART=(()=>{
  const TAU=Math.PI*2;
  const h2r=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]};
  const mix=(a,b,t)=>{const A=h2r(a),B=h2r(b);t=Math.max(0,Math.min(1,t));return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const shade=(c,k)=>k>=0?mix(c,'#ffffff',k):mix(c,'#000000',-k);
  const rgba=(c,a)=>{const[r,g,b]=h2r(c);return`rgba(${r},${g},${b},${a})`};
  function rng(seed){let a=(seed>>>0)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const hash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};

  /* ---------- path helpers ---------- */
  const E=(g,x,y,rx,ry,rot=0)=>{g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,TAU)};
  function fillE(g,x,y,rx,ry,col,rot=0){E(g,x,y,rx,ry,rot);g.fillStyle=col;g.fill()}
  /* a soft round shape with light from the top left */
  function ballFill(g,x,y,rx,ry,col,k=.35){const r=Math.max(rx,ry);const gr=g.createRadialGradient(x-rx*.35,y-ry*.42,r*.08,x,y,r*1.05);gr.addColorStop(0,shade(col,k));gr.addColorStop(.55,col);gr.addColorStop(1,shade(col,-.28));g.fillStyle=gr}
  function ball(g,x,y,rx,ry,col,k,rot=0){E(g,x,y,rx,ry,rot);ballFill(g,x,y,rx,ry,col,k);g.fill()}
  /* a closed wobbly outline through n points */
  function blob(g,x,y,r,seed,w=.14,n=9,sy=1){const R=rng(seed),p=[];for(let i=0;i<n;i++){const a=i/n*TAU,rr=r*(1-w/2+R()*w);p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*sy])}
    g.beginPath();const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[n-1],p[0]);g.moveTo(s[0],s[1]);for(let i=0;i<n;i++){const q=p[i],e=m(p[i],p[(i+1)%n]);g.quadraticCurveTo(q[0],q[1],e[0],e[1])}g.closePath()}
  function shine(g,x,y,rx,ry,a=.45){g.save();E(g,x-rx*.32,y-ry*.42,rx*.32,ry*.18,-.5);g.fillStyle=`rgba(255,255,255,${a})`;g.fill();g.restore()}
  function line(g,pts,col,w){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
  function rrect(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  /* dark toasted spots */
  function char(g,x,y,rx,ry,amt,seed,col='#3b2014',n=9){if(!(amt>0))return;const R=rng(seed);g.save();g.globalAlpha*=Math.min(1,amt);
    for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*.78;const px=x+Math.cos(a)*rx*d,py=y+Math.sin(a)*ry*d,r=(rx+ry)*.5*(.06+R()*.1);g.globalAlpha=Math.min(1,amt)*(.35+R()*.5);blob(g,px,py,r,seed+i*7,.5,6,.8);g.fillStyle=col;g.fill()}g.restore()}
  /* a small heap of chopped pieces */
  function pile(g,x,y,s,cols,seed,n=16,piece=.2){const R=rng(seed);const pc=[];for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R());pc.push([x+Math.cos(a)*s*.34*d,y+Math.sin(a)*s*.2*d-s*.06*(1-d),cols[i%cols.length],R()])}
    pc.sort((a,b)=>a[1]-b[1]);for(const[px,py,c,r]of pc){const w=s*piece*(.7+r*.5);g.save();g.translate(px,py);g.rotate(r*3);rrect(g,-w/2,-w/2,w,w*.82,w*.25);g.fillStyle=c;g.fill();g.fillStyle='rgba(255,255,255,.25)';rrect(g,-w/2,-w/2,w,w*.3,w*.15);g.fill();g.restore()}}
  /* a little 3/4-view bowl with something inside, for dry goods */
  function bowl(g,x,y,s,kind,fill){
    const rx=s*.44,ry=rx*.36,top=y-s*.06;
    const body=kind==='clay'?'#c96e40':kind==='blue'?'#f4efe2':'#eadfca';
    g.beginPath();g.ellipse(x,top,rx,ry,0,Math.PI,0,true);g.bezierCurveTo(x+rx,top+s*.32,x-rx,top+s*.32,x-rx,top);
    const gr=g.createLinearGradient(x-rx,0,x+rx,0);gr.addColorStop(0,shade(body,-.12));gr.addColorStop(.4,shade(body,.12));gr.addColorStop(1,shade(body,-.22));g.fillStyle=gr;g.fill();
    if(kind==='blue'){g.save();g.clip();g.fillStyle='#2f5fa8';for(let i=-3;i<=3;i++){fillE(g,x+i*rx*.3,top+s*.13,rx*.07,rx*.07,'#2f5fa8')}g.restore();line(g,[[x-rx*.92,top+s*.04],[x+rx*.92,top+s*.04]],'#2f5fa8',s*.025)}
    E(g,x,top,rx,ry);g.fillStyle=shade(body,-.3);g.fill();E(g,x,top+ry*.08,rx*.9,ry*.8);g.fillStyle=shade(body,-.12);g.fill();
    if(fill){g.save();E(g,x,top,rx*.9,ry*.85);g.clip();fill(x,top,rx*.9,ry*.85);g.restore();}
  }
  function mound(g,x,y,rx,ry,col,seed,specks){blob(g,x,y,rx,seed,.18,10,ry/rx);ballFill(g,x,y-ry*.2,rx,ry,col,.25);g.fill();if(specks){const R=rng(seed+3);for(let i=0;i<specks.n;i++){const a=R()*TAU,d=Math.sqrt(R());fillE(g,x+Math.cos(a)*rx*.8*d,y+Math.sin(a)*ry*.7*d,specks.r,specks.r*.7,specks.c,R()*3)}}}
  function leaf(g,x,y,len,wid,ang,col){g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(len*.5,-wid,len,0);g.quadraticCurveTo(len*.5,wid,0,0);g.fillStyle=col;g.fill();g.strokeStyle=shade(col,-.25);g.lineWidth=Math.max(.5,wid*.12);g.beginPath();g.moveTo(len*.1,0);g.lineTo(len*.85,0);g.stroke();g.restore()}
  /* a round scalloped cilantro leaf */
  function cleaf(g,x,y,r,col,seed){blob(g,x,y,r,seed,.45,7);g.fillStyle=col;g.fill()}

  /* ---------- the ingredients ---------- */
  const I={};
  I.jitomate=(g,x,y,s,o)=>{
    const f=o.f,rx=s*.42,ry=s*.37;
    if(f==='picado'){pile(g,x,y+s*.08,s,['#d93a2b','#e8574a','#c42f22','#f07a62'],o.seed||5);return}
    if(f==='mitad'){ball(g,x,y,rx,ry,'#d8402f');fillE(g,x,y,rx*.84,ry*.84,'#ef6a55');for(let i=0;i<4;i++){const a=i/4*TAU+.4;fillE(g,x+Math.cos(a)*rx*.42,y+Math.sin(a)*ry*.42,rx*.2,ry*.16,'#f7b18f',a)}return}
    const col=f==='asado'?'#a8301f':'#e0412f';
    ball(g,x,y,rx,ry,col);
    if(f==='asado'||o.char)char(g,x,y,rx,ry,f==='asado'?1:o.char,o.seed||11,'#2c140c',11);
    shine(g,x,y,rx,ry,f==='asado'?.15:.4);
    // the green star on top
    g.save();g.translate(x,y-ry*.78);g.fillStyle=f==='asado'?'#4d5a24':'#3f8a35';g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,r=i%2?s*.05:s*.14;g.lineTo(Math.cos(a)*r,Math.sin(a)*r*.6)}g.closePath();g.fill();g.fillRect(-s*.015,-s*.08,s*.03,s*.07);g.restore();
  };
  I.tomateverde=(g,x,y,s,o)=>{
    const rx=s*.38,ry=s*.34;
    if(o.f==='picado'){pile(g,x,y,s,['#8fb440','#a9c95a'],o.seed||6);return}
    const col=o.f==='cocido'?'#8a9636':'#98bf45';ball(g,x,y,rx,ry,col);shine(g,x,y,rx,ry,.35);
    if(o.f!=='cocido'){g.save();g.globalAlpha=.85;for(const a of[-.9,-.25,.45]){g.save();g.translate(x,y-ry*.6);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.2,-s*.05,s*.04,s*.3);g.quadraticCurveTo(-s*.1,s*.1,0,0);g.fillStyle='#d8c588';g.fill();g.strokeStyle='#b9a467';g.lineWidth=s*.01;g.stroke();g.restore()}g.restore()}
    else char(g,x,y,rx,ry,.4,o.seed||3,'#6a6a2a',5);
  };
  I.cebolla=(g,x,y,s,o)=>{
    const rx=s*.4,ry=s*.37;
    if(o.f==='picado'){pile(g,x,y,s,['#f6f1e2','#efe6cc','#fbf8ee'],o.seed||7,18,.17);return}
    if(o.f==='mitad'){ball(g,x,y,rx,ry,'#efe5c9',.2);for(let i=1;i<=4;i++){E(g,x,y,rx*(1-i*.18),ry*(1-i*.18));g.strokeStyle='rgba(180,165,120,.6)';g.lineWidth=s*.012;g.stroke()}return}
    g.beginPath();g.moveTo(x,y-ry*1.25);g.bezierCurveTo(x+rx*.5,y-ry*.9,x+rx*1.1,y-ry*.4,x+rx,y+ry*.2);g.bezierCurveTo(x+rx*.9,y+ry*.95,x-rx*.9,y+ry*.95,x-rx,y+ry*.2);g.bezierCurveTo(x-rx*1.1,y-ry*.4,x-rx*.5,y-ry*.9,x,y-ry*1.25);
    ballFill(g,x,y,rx,ry,'#efe6cf',.3);g.fill();
    if(o.char)char(g,x,y,rx,ry,o.char,o.seed||2);
    g.strokeStyle='rgba(170,150,105,.45)';g.lineWidth=s*.012;for(const k of[-.5,0,.5]){g.beginPath();g.moveTo(x,y-ry*1.2);g.quadraticCurveTo(x+rx*k*1.5,y,x+rx*k*.5,y+ry*.85);g.stroke()}
    line(g,[[x-s*.04,y+ry*.86],[x-s*.07,y+ry*1.02]],'#b8a98a',s*.012);line(g,[[x+s*.03,y+ry*.86],[x+s*.06,y+ry*1.02]],'#b8a98a',s*.012);
  };
  I.ajo=(g,x,y,s,o)=>{
    const rx=s*.32,ry=s*.3;
    g.beginPath();g.moveTo(x,y-ry*1.35);g.bezierCurveTo(x+rx*.3,y-ry*.8,x+rx*1.2,y-ry*.3,x+rx,y+ry*.4);g.bezierCurveTo(x+rx*.8,y+ry*1,x-rx*.8,y+ry*1,x-rx,y+ry*.4);g.bezierCurveTo(x-rx*1.2,y-ry*.3,x-rx*.3,y-ry*.8,x,y-ry*1.35);
    ballFill(g,x,y,rx,ry,o.f==='asado'?'#d9c39c':'#f3ede0',.25);g.fill();
    g.strokeStyle='rgba(160,130,140,.55)';g.lineWidth=s*.014;for(const k of[-.55,0,.55]){g.beginPath();g.moveTo(x,y-ry*1.2);g.quadraticCurveTo(x+rx*k*1.3,y,x+rx*k*.6,y+ry*.9);g.stroke()}
    if(o.f==='asado'||o.char)char(g,x,y,rx,ry,o.f==='asado'?.9:o.char,o.seed||4,'#4a2a18',7);
  };
  I.chile=(g,x,y,s,o)=>{
    if(o.f==='picado'){pile(g,x,y,s,['#3c8a35','#58a64a','#2f7429'],o.seed||8,16,.15);return}
    const col=o.f==='asado'?'#2f5d27':o.f==='cocido'?'#6f8b3a':'#3b8c36',L=s*.46,W=s*.1;
    g.save();g.translate(x,y);g.rotate(-.35);
    g.beginPath();g.moveTo(-L,0);g.bezierCurveTo(-L*.6,-W*1.4,L*.6,-W*1.2,L,-W*.2);g.quadraticCurveTo(L*1.1,W*.4,L*.8,W*.5);g.bezierCurveTo(L*.4,W*1.2,-L*.6,W*1.3,-L,0);
    const gr=g.createLinearGradient(0,-W*1.2,0,W*1.2);gr.addColorStop(0,shade(col,.3));gr.addColorStop(.5,col);gr.addColorStop(1,shade(col,-.3));g.fillStyle=gr;g.fill();
    if(o.f==='asado'||o.char)char(g,0,0,L*.8,W*.9,o.f==='asado'?1:o.char,o.seed||9,'#1e1a0e',8);
    g.fillStyle='#6b7d2f';rrect(g,-L-s*.08,-W*.35,s*.1,W*.7,W*.3);g.fill();
    line(g,[[-L-s*.06,0],[-L-s*.14,-s*.05]],'#6b7d2f',s*.025);
    g.fillStyle='rgba(255,255,255,.35)';E(g,-L*.1,-W*.55,L*.5,W*.18);g.fill();
    g.restore();
  };
  I.cilantro=(g,x,y,s,o)=>{
    if(o.f==='picado'){const R=rng(o.seed||10);for(let i=0;i<22;i++){const a=R()*TAU,d=Math.sqrt(R());cleaf(g,x+Math.cos(a)*s*.32*d,y+Math.sin(a)*s*.18*d,s*.05,i%3?'#4f9a3c':'#3d8030',i)}return}
    for(let i=0;i<5;i++){const a=-1.5+(i-2)*.28;line(g,[[x,y+s*.42],[x+Math.cos(a)*s*.3,y+s*.42+Math.sin(a)*s*.62]],'#6aa84f',s*.022)}
    const R=rng(o.seed||12);for(let i=0;i<14;i++){const a=-1.5+(R()-.5)*1.6,d=.55+R()*.45;cleaf(g,x+Math.cos(a)*s*.34*d,y+s*.28+Math.sin(a)*s*.56*d,s*.1,i%3?'#4f9a3c':'#3d8030',i+5)}
  };
  I.epazote=(g,x,y,s,o)=>{
    line(g,[[x-s*.05,y+s*.42],[x+s*.04,y-s*.4]],'#5d7a33',s*.025);
    for(let i=0;i<7;i++){const t=i/6,py=y+s*.3-t*s*.66,px=x-s*.05+t*s*.09,side=i%2?1:-1;leaf(g,px,py,s*(.3-t*.12),s*.07,side>0?-.5:Math.PI+.5,i%2?'#5b7f37':'#4c6e2c')}
  };
  I.limon=(g,x,y,s,o)=>{
    const rx=s*.38,ry=s*.33;
    if(o.f==='mitad'||o.f==='exprimido'){
      const sq=o.f==='exprimido'?.6:1;
      fillE(g,x,y,rx,ry*sq,'#4f9a2e');fillE(g,x,y,rx*.9,ry*.9*sq,'#e9f2cf');
      E(g,x,y,rx*.8,ry*.8*sq);const gr=g.createRadialGradient(x,y,0,x,y,rx*.8);gr.addColorStop(0,'#eef5b8');gr.addColorStop(1,sq<1?'#cbd88a':'#b9d65a');g.fillStyle=gr;g.fill();
      g.strokeStyle='rgba(255,255,240,.85)';g.lineWidth=s*.016;for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*rx*.78,y+Math.sin(a)*ry*.78*sq);g.stroke()}
      fillE(g,x,y,rx*.08,ry*.08*sq,'#f6f8e0');return}
    ball(g,x,y,rx,ry,'#5fae33',.38);fillE(g,x+rx*.98,y,s*.03,s*.035,'#4b8a27');shine(g,x,y,rx,ry,.35);
    const R=rng(o.seed||13);g.fillStyle='rgba(30,70,10,.18)';for(let i=0;i<14;i++){const a=R()*TAU,d=R()*.85;g.fillRect(x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,s*.012,s*.012)}
  };
  I.aguacate=(g,x,y,s,o)=>{
    const W=s*.36,H=s*.46;
    const shape=()=>{g.beginPath();g.moveTo(x,y-H);g.bezierCurveTo(x+W*.55,y-H,x+W*.6,y-H*.3,x+W,y+H*.25);g.bezierCurveTo(x+W*1.1,y+H*.9,x-W*1.1,y+H*.9,x-W,y+H*.25);g.bezierCurveTo(x-W*.6,y-H*.3,x-W*.55,y-H,x,y-H)};
    shape();ballFill(g,x,y,W,H,o.f==='mitad'?'#4a5c24':'#3b4920',.25);g.fill();
    if(o.f==='mitad'){g.save();g.translate(x,y+H*.04);g.scale(.86,.88);g.translate(-x,-y);shape();const gr=g.createRadialGradient(x,y+H*.3,s*.03,x,y+H*.1,H);gr.addColorStop(0,'#f1ec9a');gr.addColorStop(.6,'#cfe08a');gr.addColorStop(1,'#9bc25a');g.fillStyle=gr;g.fill();g.restore();
      if(o.pit)ball(g,x,y+H*.28,W*.42,W*.45,'#7a4a2a',.3);return}
    const R=rng(o.seed||14);g.fillStyle='rgba(0,0,0,.15)';for(let i=0;i<20;i++){const a=R()*TAU,d=R()*.8;fillE(g,x+Math.cos(a)*W*d,y+H*.2+Math.sin(a)*H*.6*d,s*.012,s*.012,'rgba(0,0,0,.15)')}
    shine(g,x,y,W,H,.18);line(g,[[x,y-H],[x+s*.02,y-H-s*.05]],'#5a4026',s*.03);
  };
  const dry=(col,specks,kind,flat)=>(g,x,y,s,o)=>bowl(g,x,y,s,kind||'clay',(cx,cy,rx,ry)=>mound(g,cx,cy-(flat?0:ry*.2),rx*.9,ry*(flat?.9:1.3),col,o.seed||hash(col),specks));
  I.sal=dry('#fbfbf8',{n:30,r:.9,c:'#d8d8d0'},'clay');
  I.azucar=dry('#fffdf6',{n:40,r:1,c:'#e9e3d0'},'blue');
  I.azucarglass=dry('#ffffff',null,'blue');
  I.levadura=dry('#c9a46a',{n:40,r:1.1,c:'#9c7a44'},'clay');
  I.arroz=(g,x,y,s,o)=>bowl(g,x,y,s,'blue',(cx,cy,rx,ry)=>{mound(g,cx,cy-ry*.2,rx*.9,ry*1.2,'#f5f1e6',4);const R=rng(21);for(let i=0;i<40;i++){const a=R()*TAU,d=Math.sqrt(R());fillE(g,cx+Math.cos(a)*rx*.8*d,cy-ry*.2+Math.sin(a)*ry*.8*d,s*.025,s*.011,i%2?'#fffdf8':'#e5dfcf',R()*3)}});
  I.frijoles=(g,x,y,s,o)=>bowl(g,x,y,s,'clay',(cx,cy,rx,ry)=>{const R=rng(22);for(let i=0;i<34;i++){const a=R()*TAU,d=Math.sqrt(R());const px=cx+Math.cos(a)*rx*.85*d,py=cy-ry*.25+Math.sin(a)*ry*.9*d;fillE(g,px,py,s*.045,s*.03,i%3?'#5a2e2a':'#7a4038',R()*3);fillE(g,px-s*.01,py-s*.01,s*.015,s*.008,'rgba(255,255,255,.3)')}});
  I.jamaica=(g,x,y,s,o)=>bowl(g,x,y,s,'clay',(cx,cy,rx,ry)=>{const R=rng(23);for(let i=0;i<16;i++){const a=R()*TAU,d=Math.sqrt(R());blob(g,cx+Math.cos(a)*rx*.8*d,cy-ry*.2+Math.sin(a)*ry*.8*d,s*.07,i,.6,6,.7);g.fillStyle=i%2?'#7a1030':'#9a1a3e';g.fill()}});
  I.pasas=(g,x,y,s,o)=>bowl(g,x,y,s,'blue',(cx,cy,rx,ry)=>{const R=rng(24);for(let i=0;i<22;i++){const a=R()*TAU,d=Math.sqrt(R());blob(g,cx+Math.cos(a)*rx*.8*d,cy-ry*.2+Math.sin(a)*ry*.8*d,s*.04,i,.5,6,.7);g.fillStyle=i%2?'#4a2a3a':'#5e3446';g.fill()}});
  I.hielo=(g,x,y,s,o)=>bowl(g,x,y,s,'blue',(cx,cy,rx,ry)=>{const R=rng(25);for(let i=0;i<6;i++){const a=R()*TAU,d=Math.sqrt(R())*.7;ice(g,cx+Math.cos(a)*rx*.7*d,cy-ry*.4+Math.sin(a)*ry*.6*d,s*.14,R()*.6)}});
  I.pollo=(g,x,y,s,o)=>bowl(g,x,y,s,'clay',(cx,cy,rx,ry)=>{mound(g,cx,cy-ry*.2,rx*.9,ry*1.1,'#e9cf9c',5);shreds(g,cx,cy-ry*.25,rx*.8,ry*.9,26)});
  I.crema=(g,x,y,s,o)=>bowl(g,x,y,s,'blue',(cx,cy,rx,ry)=>{fillE(g,cx,cy,rx,ry,'#fbf8ef');shine(g,cx,cy,rx,ry,.6)});
  I.salsaverde=(g,x,y,s,o)=>bowl(g,x,y,s,'blue',(cx,cy,rx,ry)=>{fillE(g,cx,cy,rx,ry,'#6f9a36');speck(g,cx,cy,rx,ry,'#4f7a26',20,1)});
  I.nuez=(g,x,y,s,o)=>{
    if(o.f==='picado'){pile(g,x,y,s,['#8a5530','#a86a3c','#6e4224'],o.seed||15,18,.15);return}
    const R=rng(o.seed||16);for(let i=0;i<5;i++){const px=x+(R()-.5)*s*.5,py=y+(R()-.5)*s*.3,a=R()*3;pecan(g,px,py,s*.22,a)}
  };
  function pecan(g,x,y,s,a){g.save();g.translate(x,y);g.rotate(a);E(g,0,0,s*.55,s*.32);g.fillStyle='#8a5530';g.fill();line(g,[[-s*.45,0],[s*.45,0]],'#5a3418',s*.06);for(const k of[-.25,.05,.3])line(g,[[s*k,-s*.25],[s*k+s*.05,s*.25]],'#6e4224',s*.04);g.restore()}
  function ice(g,x,y,s,a){g.save();g.translate(x,y);g.rotate(a);rrect(g,-s/2,-s/2,s,s,s*.2);g.fillStyle='rgba(225,242,255,.82)';g.fill();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=Math.max(1,s*.06);g.stroke();g.fillStyle='rgba(255,255,255,.75)';rrect(g,-s*.32,-s*.32,s*.3,s*.18,s*.08);g.fill();g.restore()}
  function shreds(g,x,y,rx,ry,n){const R=rng(77);for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R());const px=x+Math.cos(a)*rx*d,py=y+Math.sin(a)*ry*d,an=R()*3,l=rx*.25;line(g,[[px-Math.cos(an)*l/2,py-Math.sin(an)*l/2],[px+Math.cos(an)*l/2,py+Math.sin(an)*l/2]],i%2?'#d9b77e':'#f0d9ab',Math.max(1,rx*.06))}}
  function speck(g,x,y,rx,ry,col,n,seed){const R=rng(seed);for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R());fillE(g,x+Math.cos(a)*rx*.85*d,y+Math.sin(a)*ry*.85*d,rx*.035,ry*.06,col)}}
  /* paper sacks for the flours */
  const sack=(col,band,icon)=>(g,x,y,s,o)=>{
    const w=s*.62,h=s*.72,tx=x-w/2,ty=y-h*.42;
    g.beginPath();g.moveTo(tx,ty+h*.12);g.lineTo(tx+w*.06,ty+h);g.lineTo(tx+w*.94,ty+h);g.lineTo(tx+w,ty+h*.12);g.closePath();
    const gr=g.createLinearGradient(tx,0,tx+w,0);gr.addColorStop(0,shade(col,-.1));gr.addColorStop(.5,shade(col,.1));gr.addColorStop(1,shade(col,-.18));g.fillStyle=gr;g.fill();
    g.fillStyle=band;g.fillRect(tx+w*.04,ty+h*.45,w*.92,h*.2);
    if(icon==='corn'){fillE(g,x,ty+h*.55,w*.09,h*.14,'#f2c230');leaf(g,x-w*.02,ty+h*.66,w*.22,w*.06,-2.3,'#6aa04a');leaf(g,x+w*.02,ty+h*.66,w*.22,w*.06,-.8,'#6aa04a')}
    else{fillE(g,x,ty+h*.55,w*.12,h*.06,'#fff');}
    // flour peeking out of the open top
    E(g,x,ty+h*.12,w*.5,h*.08);g.fillStyle=shade(col,-.25);g.fill();mound(g,x,ty+h*.1,w*.42,h*.07,icon==='corn'?'#f1e2a6':'#fbf9f2',31);
  };
  I.harina=sack('#f2ede2','#3d6fb6','flour');
  I.masaharina=sack('#f4e3a1','#2f8a4a','corn');
  /* bottles and jugs */
  function bottle(g,x,y,s,liq,cap,o={}){
    const w=s*(o.w||.34),h=s*(o.h||.8),tx=x-w/2,ty=y-h/2,neck=w*.38;
    g.beginPath();g.moveTo(x-neck/2,ty);g.lineTo(x+neck/2,ty);g.lineTo(x+neck/2,ty+h*.2);g.quadraticCurveTo(tx+w,ty+h*.24,tx+w,ty+h*.36);g.lineTo(tx+w,ty+h-w*.15);g.quadraticCurveTo(tx+w,ty+h,tx+w-w*.15,ty+h);g.lineTo(tx+w*.15,ty+h);g.quadraticCurveTo(tx,ty+h,tx,ty+h-w*.15);g.lineTo(tx,ty+h*.36);g.quadraticCurveTo(tx,ty+h*.24,x-neck/2,ty+h*.2);g.closePath();
    g.fillStyle='rgba(235,245,250,.45)';g.fill();g.save();g.clip();const lv=ty+h*(o.lv||.3);const gr=g.createLinearGradient(tx,0,tx+w,0);gr.addColorStop(0,shade(liq,-.12));gr.addColorStop(.45,shade(liq,.15));gr.addColorStop(1,shade(liq,-.2));g.fillStyle=gr;g.fillRect(tx,lv,w,h);
    if(o.label){g.fillStyle=o.label;g.fillRect(tx,ty+h*.52,w,h*.22)}g.restore();
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=s*.02;g.stroke();
    g.fillStyle='rgba(255,255,255,.5)';g.fillRect(tx+w*.14,ty+h*.38,w*.1,h*.5);
    g.fillStyle=cap;rrect(g,x-neck*.6,ty-h*.06,neck*1.2,h*.09,s*.015);g.fill();
  }
  I.leche=(g,x,y,s,o)=>bottle(g,x,y,s,'#f8f5ee','#3d6fb6',{w:.4,h:.8,lv:.24});
  I.aceite=(g,x,y,s,o)=>bottle(g,x,y,s,'#e2b43a','#2e7a3e',{w:.3,h:.86,lv:.28});
  I.vainilla=(g,x,y,s,o)=>bottle(g,x,y,s,'#4a2a16','#1c1c1c',{w:.3,h:.6,lv:.3,label:'#efe4c8'});
  I.agua=(g,x,y,s,o)=>{ // a clay jug with water
    const w=s*.5,h=s*.7,ty=y-h*.4;
    g.beginPath();g.moveTo(x-w*.25,ty);g.lineTo(x+w*.25,ty);g.quadraticCurveTo(x+w*.6,ty+h*.35,x+w*.5,ty+h*.8);g.quadraticCurveTo(x+w*.45,ty+h,x,ty+h);g.quadraticCurveTo(x-w*.45,ty+h,x-w*.5,ty+h*.8);g.quadraticCurveTo(x-w*.6,ty+h*.35,x-w*.25,ty);g.closePath();
    g.fillStyle='rgba(225,240,250,.55)';g.fill();g.save();g.clip();g.fillStyle='rgba(120,190,230,.75)';g.fillRect(x-w,ty+h*.3,w*2,h);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-w,ty+h*.3,w*2,h*.04);g.restore();
    g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=s*.02;g.stroke();
    g.beginPath();g.arc(x+w*.5,ty+h*.42,h*.16,-1.3,1.3);g.strokeStyle='rgba(220,235,245,.9)';g.lineWidth=s*.04;g.stroke();
    fillE(g,x,ty,w*.25,h*.04,'rgba(150,200,230,.9)');
  };
  I.huevo=(g,x,y,s,o)=>{const rx=s*.28,ry=s*.36;g.beginPath();g.moveTo(x,y-ry);g.bezierCurveTo(x+rx*1.05,y-ry,x+rx*1.15,y+ry*.9,x,y+ry*.9);g.bezierCurveTo(x-rx*1.15,y+ry*.9,x-rx*1.05,y-ry,x,y-ry);ballFill(g,x,y,rx,ry,'#e2b07a',.3);g.fill();shine(g,x,y,rx,ry,.4)};
  I.mantequilla=(g,x,y,s,o)=>{
    g.save();g.translate(x,y);g.fillStyle='#f4f1ea';g.beginPath();g.moveTo(-s*.42,s*.05);g.lineTo(s*.05,-s*.22);g.lineTo(s*.45,s*.02);g.lineTo(-s*.02,s*.3);g.closePath();g.fill();
    // a pale yellow block in 3/4 view
    const top=[[-s*.3,-s*.02],[s*.04,-s*.18],[s*.32,-s*.04],[-s*.02,s*.12]];
    g.beginPath();g.moveTo(...top[0]);for(const p of top.slice(1))g.lineTo(...p);g.closePath();g.fillStyle='#fbe48a';g.fill();
    g.beginPath();g.moveTo(...top[0]);g.lineTo(...top[3]);g.lineTo(top[3][0],top[3][1]+s*.12);g.lineTo(top[0][0],top[0][1]+s*.12);g.closePath();g.fillStyle='#ecd06a';g.fill();
    g.beginPath();g.moveTo(...top[3]);g.lineTo(...top[2]);g.lineTo(top[2][0],top[2][1]+s*.12);g.lineTo(top[3][0],top[3][1]+s*.12);g.closePath();g.fillStyle='#dcbc55';g.fill();g.restore();
  };
  I.queso=(g,x,y,s,o)=>{ball(g,x,y,s*.36,s*.33,'#f7f2e3',.15);g.strokeStyle='rgba(190,175,140,.6)';g.lineWidth=s*.016;for(let i=0;i<5;i++){g.beginPath();g.ellipse(x,y,s*.33-i*s*.05,s*.12+i*s*.03,-.5+i*.4,0,TAU);g.stroke()}line(g,[[x+s*.3,y+s*.1],[x+s*.42,y+s*.3]],'#efe7d0',s*.06)};
  I.quesofresco=(g,x,y,s,o)=>{
    const rx=s*.4,ry=s*.16,h=s*.22,ty=y-h/2;
    g.beginPath();g.ellipse(x,ty+h,rx,ry,0,0,Math.PI);g.lineTo(x-rx,ty);g.ellipse(x,ty,rx,ry,0,Math.PI,0,true);g.closePath();g.fillStyle='#ece6d6';g.fill();
    fillE(g,x,ty,rx,ry,'#fbf9f1');const R=rng(17);for(let i=0;i<14;i++){const a=R()*TAU,d=R()*.85;fillE(g,x+Math.cos(a)*rx*d,ty+Math.sin(a)*ry*d,s*.012,s*.008,'rgba(180,170,140,.5)')}
  };
  I.canela=(g,x,y,s,o)=>{for(const[dy,a]of[[-s*.08,-.25],[s*.06,-.12],[s*.18,-.3]]){g.save();g.translate(x,y+dy);g.rotate(a);rrect(g,-s*.4,-s*.05,s*.8,s*.1,s*.04);const gr=g.createLinearGradient(0,-s*.05,0,s*.05);gr.addColorStop(0,'#b8794a');gr.addColorStop(.5,'#8a5432');gr.addColorStop(1,'#6a3e22');g.fillStyle=gr;g.fill();fillE(g,s*.4,0,s*.02,s*.05,'#5a3018');g.strokeStyle='rgba(60,30,10,.4)';g.lineWidth=s*.008;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(k*s*.1,-s*.04);g.lineTo(k*s*.1+s*.02,s*.04);g.stroke()}g.restore()}};
  I.chocolate=(g,x,y,s,o)=>{
    if(o.f==='picado'){const R=rng(o.seed||18);for(let i=0;i<6;i++){const a=i/6*TAU+R(),px=x+Math.cos(a)*s*.16,py=y+Math.sin(a)*s*.1;g.save();g.translate(px,py);g.rotate(a+R());g.beginPath();g.moveTo(0,0);g.arc(0,0,s*.2,-.4,.4);g.closePath();g.fillStyle=i%2?'#5a321e':'#6a3c24';g.fill();g.restore()}return}
    const rx=s*.42,ry=s*.38;fillE(g,x,y+s*.04,rx,ry,'#3e2214');fillE(g,x,y,rx,ry,'#5e3520');fillE(g,x,y,rx*.86,ry*.86,'#6b3d25');
    g.strokeStyle='#4a2818';g.lineWidth=s*.02;for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*rx*.86,y+Math.sin(a)*ry*.86);g.stroke()}
    fillE(g,x,y,rx*.25,ry*.25,'#5e3520');shine(g,x,y,rx,ry,.15);
  };
  I.bolillo=(g,x,y,s,o)=>{
    const rx=s*.44,ry=s*.25;
    if(o.f==='mitad'){ball(g,x,y,rx,ry,'#c98a42',.2);fillE(g,x,y,rx*.88,ry*.8,'#f4e6c6');const R=rng(19);for(let i=0;i<16;i++){const a=R()*TAU,d=R()*.8;fillE(g,x+Math.cos(a)*rx*.8*d,y+Math.sin(a)*ry*.7*d,s*.012,s*.008,'rgba(190,160,110,.6)')}
      layers(g,x,y,rx*.88,ry*.8,o.layers,o.seed||1);return}
    g.beginPath();g.moveTo(x-rx,y);g.bezierCurveTo(x-rx,y-ry*1.4,x+rx,y-ry*1.4,x+rx,y);g.bezierCurveTo(x+rx,y+ry*1.1,x-rx,y+ry*1.1,x-rx,y);ballFill(g,x,y,rx,ry,'#d69a4e',.3);g.fill();
    g.beginPath();g.moveTo(x-rx*.6,y-ry*.1);g.quadraticCurveTo(x,y-ry*.55,x+rx*.6,y-ry*.1);g.strokeStyle='#f1d9a8';g.lineWidth=s*.05;g.lineCap='round';g.stroke();
    shine(g,x,y,rx,ry,.25);
  };
  /* toppings drawn over a surface item, in order: beans, cheese, sauces, cream... */
  function layers(g,x,y,rx,ry,ls,seed){
    if(!ls)return;for(const l of ls){
      if(l==='frijoles'){blob(g,x,y,rx*.92,seed+1,.12,10,ry/rx);g.fillStyle='#5a3028';g.fill();speck(g,x,y,rx*.8,ry*.8,'#6e3c32',10,seed)}
      else if(l==='queso'){shredsOn(g,x,y,rx,ry,'#f6edc9',seed+2)}
      else if(l==='quesoderretido'){blob(g,x,y,rx*.88,seed+3,.25,10,ry/rx);g.fillStyle='#f6dc8a';g.fill();char(g,x,y,rx*.8,ry*.8,.6,seed+4,'#c98a3a',6)}
      else if(l==='salsaverde'){blob(g,x,y,rx*1.05,seed+5,.15,10,ry/rx);g.fillStyle='#6f9a36';g.fill();speck(g,x,y,rx*.9,ry*.9,'#577d2a',14,seed)}
      else if(l==='crema'){g.save();g.beginPath();for(let i=0;i<5;i++){const px=x-rx*.8+i*rx*.4;g.lineTo(px,y+(i%2?ry*.5:-ry*.5))}g.strokeStyle='#fbf8ef';g.lineWidth=Math.max(2,rx*.12);g.lineCap='round';g.lineJoin='round';g.stroke();g.restore()}
      else if(l==='quesofresco'){const R=rng(seed+7);for(let i=0;i<14;i++){const a=R()*TAU,d=Math.sqrt(R());blob(g,x+Math.cos(a)*rx*.8*d,y+Math.sin(a)*ry*.7*d,rx*.07,i,.5,6);g.fillStyle='#fbf9f1';g.fill()}}
      else if(l==='azucarglass'){g.save();g.globalAlpha=.9;blob(g,x,y-ry*.1,rx*.95,seed+8,.2,10,ry/rx);g.fillStyle='#fbfaf6';g.fill();speck(g,x,y,rx*.9,ry*.8,'#ffffff',20,seed);g.restore()}
    }
  }
  function shredsOn(g,x,y,rx,ry,col,seed){const R=rng(seed);for(let i=0;i<26;i++){const a=R()*TAU,d=Math.sqrt(R());const px=x+Math.cos(a)*rx*.8*d,py=y+Math.sin(a)*ry*.75*d,an=R()*3,l=rx*.22;line(g,[[px-Math.cos(an)*l/2,py-Math.sin(an)*l/2],[px+Math.cos(an)*l/2,py+Math.sin(an)*l/2]],i%2?col:shade(col,-.08),Math.max(1.2,rx*.07))}}
  I.tortilla=(g,x,y,s,o)=>{
    const rx=s*.46,ry=s*.4,R=rng(o.seed||20);
    if(o.fold){return quesa(g,x,y,s,o)}
    if(o.roll){return enchi(g,x,y,s,o)}
    const p=o.puff||0;
    E(g,x,y,rx,ry);const gr=g.createRadialGradient(x-rx*.2,y-ry*.3-p*ry*.2,s*.05,x,y,rx);gr.addColorStop(0,shade('#f2dea2',.2+p*.25));gr.addColorStop(1,'#e8cf86');g.fillStyle=gr;g.fill();
    g.strokeStyle='rgba(190,160,90,.35)';g.lineWidth=s*.012;g.stroke();
    char(g,x,y,rx,ry,o.char||0,o.seed||20,'#8a5a2a',12);
    if(p>0){g.save();g.globalAlpha=p*.6;E(g,x-rx*.1,y-ry*.2,rx*.5,ry*.3);g.fillStyle='rgba(255,250,230,.6)';g.fill();g.restore()}
    if(o.fill==='queso')shredsOn(g,x,y,rx*.8,ry*.75,'#f7efcf',o.seed||3);
    if(o.fill==='pollo'){blob(g,x,y+ry*.05,rx*.75,9,.2,8,.45);g.fillStyle='#e7c995';g.fill();shreds(g,x,y,rx*.6,ry*.25,16)}
    void R;
  };
  function quesa(g,x,y,s,o){ // a folded tortilla: a half moon, with cheese peeking out
    const rx=s*.46,ry=s*.4;
    g.save();g.beginPath();g.ellipse(x,y-ry*.3,rx,ry*.95,0,0,Math.PI);g.closePath();
    if(o.fill!=='none'){g.save();g.translate(0,-ry*.04);g.beginPath();g.ellipse(x,y-ry*.3,rx*.92,ry*.6,0,0,Math.PI);g.closePath();g.fillStyle=o.fill==='pollo'?'#e7c995':'#f6e7a8';g.fill();g.restore()}
    g.beginPath();g.ellipse(x,y-ry*.28,rx,ry*.95,0,0,Math.PI);g.closePath();
    const gr=g.createLinearGradient(0,y-ry*.3,0,y+ry*.7);gr.addColorStop(0,'#f1dc9e');gr.addColorStop(1,'#e2c477');g.fillStyle=gr;g.fill();
    g.clip();char(g,x,y+ry*.15,rx,ry*.5,o.char||0,o.seed||30,'#8a5a2a',10);g.restore();
  }
  function enchi(g,x,y,s,o){ // a rolled tortilla seen from above
    const w=s*.86,h=s*.3;g.save();
    rrect(g,x-w/2,y-h/2,w,h,h/2);const gr=g.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,'#f3e0a8');gr.addColorStop(.6,'#e6cb82');gr.addColorStop(1,'#cfb066');g.fillStyle=gr;g.fill();
    fillE(g,x+w/2-h*.3,y,h*.22,h*.46,o.fill==='pollo'?'#e2c08a':'#f6e7a8');
    line(g,[[x-w*.42,y+h*.1],[x+w*.3,y+h*.12]],'rgba(170,140,70,.4)',s*.01);
    g.restore();layers(g,x,y,w*.5,h*.62,o.layers,o.seed||4);
  }
  I.quesadilla=(g,x,y,s,o)=>quesa(g,x,y+s*.12,s,{...o,fill:'queso'});
  I.enchilada=(g,x,y,s,o)=>enchi(g,x,y,s,{...o,fill:'pollo'});
  I.platano=(g,x,y,s,o)=>{
    if(o.f==='rebanada'){const rx=s*.3,ry=s*.2,c=o.char||0;ball(g,x,y,rx,ry,mix('#f2c24a','#c9732a',c),.3,-.3);E(g,x,y,rx*.8,ry*.75,-.3);g.fillStyle=mix('#f7d877','#d98a35',c);g.fill();char(g,x,y,rx*.8,ry*.75,c*.8,o.seed||5,'#7a3a12',6);return}
    g.save();g.translate(x,y);g.rotate(-.15);g.beginPath();g.moveTo(-s*.48,-s*.02);g.quadraticCurveTo(0,s*.22,s*.48,-s*.08);g.quadraticCurveTo(s*.46,s*.08,s*.4,s*.08);g.quadraticCurveTo(0,s*.36,-s*.42,s*.1);g.closePath();
    const gr=g.createLinearGradient(0,-s*.05,0,s*.3);gr.addColorStop(0,'#f0cf5a');gr.addColorStop(1,'#b8902a');g.fillStyle=gr;g.fill();
    char(g,0,s*.12,s*.35,s*.08,.7,o.seed||6,'#2e2210',8);fillE(g,-s*.46,s*.04,s*.03,s*.05,'#2e2210');fillE(g,s*.45,0,s*.025,s*.045,'#2e2210');g.restore();
  };
  I.rabano=(g,x,y,s,o)=>{for(let i=0;i<3;i++)leaf(g,x,y-s*.15,s*.4,s*.1,-1.2-i*.35+.35,'#4f9a3c');ball(g,x,y+s*.08,s*.26,s*.24,'#d6304e',.35);fillE(g,x,y+s*.28,s*.08,s*.05,'#f6eef0');line(g,[[x,y+s*.32],[x,y+s*.44]],'#e8d8d8',s*.015)};
  I.hierbabuena=(g,x,y,s,o)=>{line(g,[[x,y+s*.4],[x,y-s*.3]],'#4f8a35',s*.025);for(let i=0;i<6;i++){const t=i/5,py=y+s*.3-t*s*.6;leaf(g,x,py,s*(.32-t*.14),s*.12,i%2?-.6:Math.PI+.6,i%2?'#4fae4a':'#3e9a3c')}};
  I.cubierta=(g,x,y,s,o)=>{const cols=['#fbf3e3','#f4c6cf','#7a4a30'];const R=rng(o.seed||40);for(let i=0;i<3;i++){fillE(g,x-s*.18+i*s*.18,y+s*.08-i*s*.08,s*.2,s*.13,cols[i]);fillE(g,x-s*.18+i*s*.18,y+s*.06-i*s*.08,s*.17,s*.1,shade(cols[i],.12))}void R};
  I.totopos=(g,x,y,s,o)=>{const R=rng(o.seed||41);for(let i=0;i<4;i++){g.save();g.translate(x+(R()-.5)*s*.4,y+(R()-.5)*s*.3);g.rotate(R()*TAU);g.beginPath();g.moveTo(0,-s*.22);g.lineTo(s*.2,s*.14);g.lineTo(-s*.2,s*.14);g.closePath();g.fillStyle=i%2?'#e7b551':'#d9a03e';g.fill();char(g,0,0,s*.12,s*.1,.5,i,'#a8682a',3);g.restore()}};
  /* dough: lumpy at first, smooth when kneaded or rolled */
  I.masa=(g,x,y,s,o)=>dough(g,x,y,s*.42,o.c||'#ecd58e',o.lump==null?.4:o.lump,o.seed||7,o.sx||1,o.sy||1);
  function dough(g,x,y,r,col,lump,seed,sx=1,sy=1){g.save();g.translate(x,y);g.scale(sx,sy);blob(g,0,0,r,seed,.08+lump*.4,11,.86);ballFill(g,0,0,r,r*.86,col,.22);g.fill();
    if(lump>.05){g.save();g.globalAlpha=Math.min(1,lump*1.6);const R=rng(seed+1);for(let i=0;i<9;i++){const a=R()*TAU,d=R()*.7;g.beginPath();g.arc(Math.cos(a)*r*d,Math.sin(a)*r*.8*d,r*(.08+R()*.08),a,a+2);g.strokeStyle=shade(col,-.22);g.lineWidth=Math.max(1,r*.04);g.stroke()}g.restore()}
    shine(g,0,0,r,r*.86,.25);g.restore()}
  I.bun=(g,x,y,s,o)=>dough(g,x,y,s*.36,o.c||'#efdcb0',0,o.seed||3);
  I.concha=(g,x,y,s,o)=>{
    const baked=o.baked,rx=s*.4,ry=s*.36,top=o.top||['#fbf3e3','#f4c6cf','#7a4a30'][(o.seed||0)%3];
    ball(g,x,y,rx,ry,baked?'#d9a25a':'#efdcb0',.25);
    E(g,x,y-ry*.08,rx*.84,ry*.8);g.fillStyle=baked?shade(top,-.05):top;g.fill();
    g.save();E(g,x,y-ry*.08,rx*.84,ry*.8);g.clip();
    const st=o.strokes;
    if(st&&st.length){for(const p of st){const pts=p.map(([u,v])=>[x+u*rx,y+v*ry]);line(g,pts,shade(top,-.3),Math.max(1.5,s*.04));line(g,pts.map(([a,b])=>[a+s*.012,b+s*.012]),baked?'#d9a25a':'#e9cf98',Math.max(1,s*.02))}}
    else if(baked||o.shell){for(let i=-2;i<=2;i++){g.beginPath();g.ellipse(x,y+ry*.9,rx*(.35+Math.abs(i)*.0),ry*1.6,i*.32,Math.PI*1.15,Math.PI*1.85);g.strokeStyle=shade(top,-.3);g.lineWidth=Math.max(1.5,s*.035);g.stroke()}}
    g.restore();
  };
  I.polvoron=(g,x,y,s,o)=>{const rx=s*.36,ry=s*.3;ball(g,x,y,rx,ry,o.raw?'#e6c993':'#dcae6e',.3);if(!o.raw)speck(g,x,y,rx,ry,'#a8743a',10,o.seed||2);layers(g,x,y,rx,ry,o.layers,o.seed||1)};
  I.concha_g=I.concha;

  /* ---------- garnishes: small things to put on a plate ---------- */
  const GAR={
    limon:(g,x,y,s)=>{g.save();g.translate(x,y);g.beginPath();g.arc(0,0,s*.4,Math.PI,0);g.closePath();g.fillStyle='#4f9a2e';g.fill();g.beginPath();g.arc(0,-s*.02,s*.34,Math.PI,0);g.closePath();g.fillStyle='#d8e78a';g.fill();g.strokeStyle='#f6f9e0';g.lineWidth=s*.03;for(let i=1;i<4;i++){const a=Math.PI+i/4*Math.PI;g.beginPath();g.moveTo(0,-s*.02);g.lineTo(Math.cos(a)*s*.32,Math.sin(a)*s*.32-s*.02);g.stroke()}g.restore()},
    hierbabuena:(g,x,y,s)=>{leaf(g,x,y,s*.45,s*.16,-2.2,'#4fae4a');leaf(g,x,y,s*.45,s*.16,-.9,'#3e9a3c');leaf(g,x,y,s*.35,s*.13,-1.55,'#5cbf55')},
    cilantro:(g,x,y,s)=>{for(let i=0;i<5;i++)cleaf(g,x+Math.cos(i*1.3)*s*.18,y+Math.sin(i*1.3)*s*.14,s*.14,i%2?'#4f9a3c':'#3d8030',i+3)},
    cebolla:(g,x,y,s)=>pile(g,x,y,s*.9,['#f6f1e2','#efe6cc','#fbf8ee'],5,10,.18),
    jitomate:(g,x,y,s)=>pile(g,x,y,s*.9,['#d93a2b','#e8574a','#c42f22'],6,10,.2),
    chile:(g,x,y,s)=>{for(let i=0;i<4;i++){const px=x+(i%2-.5)*s*.3,py=y+(i>1?.12:-.12)*s;E(g,px,py,s*.13,s*.13);g.fillStyle='#3b8c36';g.fill();fillE(g,px,py,s*.08,s*.08,'#cfe3a0')}},
    totopos:(g,x,y,s)=>{g.save();g.translate(x,y);g.rotate(.3);g.beginPath();g.moveTo(0,-s*.38);g.lineTo(s*.34,s*.24);g.lineTo(-s*.34,s*.24);g.closePath();g.fillStyle='#e2ad49';g.fill();char(g,0,0,s*.2,s*.18,.5,2,'#a8682a',4);g.restore()},
    aguacate:(g,x,y,s)=>{for(let i=0;i<3;i++){g.save();g.translate(x+(i-1)*s*.16,y);g.rotate(-.4+i*.4);E(g,0,0,s*.12,s*.36);const gr=g.createLinearGradient(-s*.12,0,s*.12,0);gr.addColorStop(0,'#c9df84');gr.addColorStop(.85,'#a6c95c');gr.addColorStop(1,'#3b4a20');g.fillStyle=gr;g.fill();g.restore()}},
    crema:(g,x,y,s)=>{blob(g,x,y,s*.3,8,.25,8,.8);g.fillStyle='#fbf8ef';g.fill();shine(g,x,y,s*.3,s*.24,.7)},
    salsaroja:(g,x,y,s)=>{blob(g,x,y,s*.32,9,.25,8,.8);g.fillStyle='#b8352a';g.fill();speck(g,x,y,s*.28,s*.22,'#8e2318',8,3)},
    salsaverde:(g,x,y,s)=>{blob(g,x,y,s*.32,10,.25,8,.8);g.fillStyle='#6f9a36';g.fill();speck(g,x,y,s*.28,s*.22,'#4f7a26',8,4)},
    frijoles:(g,x,y,s)=>{blob(g,x,y,s*.34,11,.2,8,.75);g.fillStyle='#4e2a24';g.fill();speck(g,x,y,s*.3,s*.22,'#6e3c32',8,5)},
    pico:(g,x,y,s)=>pile(g,x,y,s*.95,['#d93a2b','#f6f1e2','#3c8a35','#e8574a'],7,14,.17),
    quesofresco:(g,x,y,s)=>{const R=rng(12);for(let i=0;i<8;i++){blob(g,x+(R()-.5)*s*.5,y+(R()-.5)*s*.4,s*.08,i,.5,6);g.fillStyle='#fbf9f1';g.fill()}},
    rabano:(g,x,y,s)=>{for(let i=0;i<3;i++){const px=x+(i-1)*s*.2,py=y+(i===1?-.08:.06)*s;fillE(g,px,py,s*.15,s*.15,'#d6304e');fillE(g,px,py,s*.12,s*.12,'#fbeff2')}},
    canela:(g,x,y,s)=>{g.save();g.translate(x,y);g.rotate(-.6);rrect(g,-s*.42,-s*.07,s*.84,s*.14,s*.06);g.fillStyle='#8a5432';g.fill();g.restore()},
    concha:(g,x,y,s)=>I.concha(g,x,y,s*.9,{baked:true,seed:1}),
    pasas:(g,x,y,s)=>{const R=rng(13);for(let i=0;i<5;i++){blob(g,x+(R()-.5)*s*.4,y+(R()-.5)*s*.3,s*.08,i,.5,6,.7);g.fillStyle='#4a2a3a';g.fill()}},
    tortilla:(g,x,y,s)=>{g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.arc(0,0,s*.45,Math.PI*1.1,Math.PI*1.9);g.closePath();g.fillStyle='#ecd38c';g.fill();char(g,0,-s*.2,s*.2,s*.1,.6,3,'#8a5a2a',5);g.restore()},
    azucar:(g,x,y,s)=>{const R=rng(14);for(let i=0;i<16;i++)fillE(g,x+(R()-.5)*s*.6,y+(R()-.5)*s*.4,s*.025,s*.025,'#ffffff')}
  };

  function ing(g,key,x,y,s,o={}){const f=I[key];if(!f)return;g.save();try{f(g,x,y,s,o)}finally{g.restore()}}
  function garnish(g,key,x,y,s){const f=GAR[key]||((g,x,y,s)=>ing(g,key,x,y,s));g.save();try{f(g,x,y,s)}finally{g.restore()}}
  return{TAU,mix,shade,rgba,rng,hash,E,fillE,ball,ballFill,blob,shine,line,rrect,char,pile,bowl,mound,leaf,cleaf,speck,shreds,shredsOn,ice,dough,layers,pecan,ing,garnish,has:k=>!!I[k],I,GAR};
})();
if(typeof module!=='undefined')module.exports={ART};
