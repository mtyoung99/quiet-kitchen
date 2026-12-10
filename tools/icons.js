/* Draws the app icons (web app, Android launcher and long-press shortcuts) with the game's own drawing code.
   Run: node tools/icons.js   (needs Playwright)   PREVIEW=1 also writes /tmp/qk-icons.png */
const {chromium}=require(process.env.PW||'playwright');
const path=require('path'),fs=require('fs');
const root=path.join(__dirname,'..'),res=path.join(root,'android/app/src/main/res');
const js=f=>fs.readFileSync(path.join(root,'js',f),'utf8');
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({deviceScaleFactor:1});
  await pg.setContent('<html><body style="margin:0;background:#888"></body></html>');
  for(const f of['settings.js','words.js','recipes.js','art.js','vessels.js'])await pg.addScriptTag({content:js(f)});
  await pg.evaluate(()=>{
    const BG={app:['#fbf4e6','#e8d3ad'],cont:['#f8e6d3','#e3b98f'],daily:['#fff1c9','#f0c463'],book:['#eef4e2','#cddcb2']};
    window.draw=(name,S,{bg=true,pad=0,round=false}={})=>{
      const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
      if(round){x.beginPath();x.arc(S/2,S/2,S/2,0,7);x.clip()}
      if(bg){const [a,b2]=BG[name];const g=x.createRadialGradient(S/2,S*.35,S*.05,S/2,S*.5,S*.75);g.addColorStop(0,a);g.addColorStop(1,b2);x.fillStyle=g;x.fillRect(0,0,S,S);
        // a few talavera dots round the edge
        if(name==='app'){x.fillStyle='rgba(44,92,168,.4)';for(let i=0;i<12;i++){const an=i/12*Math.PI*2;x.beginPath();x.arc(S/2+Math.cos(an)*S*.44,S/2+Math.sin(an)*S*.44,S*.018,0,7);x.fill()}}}
      const u=S*(1-2*pad),o=S*pad,cx=S/2;
      const shadow=(y,w)=>{x.save();x.fillStyle='rgba(60,35,10,.18)';x.beginPath();x.ellipse(cx,y,w,w*.22,0,0,7);x.fill();x.restore()};
      if(name==='app'){shadow(o+u*.74,u*.4);VES.dish(x,'tortillas',cx,o+u*.55,u*.86)}
      else if(name==='cont'){shadow(o+u*.76,u*.36);VES.dish(x,'chocolate',cx,o+u*.58,u*.78)}
      else if(name==='daily'){shadow(o+u*.74,u*.4);VES.dish(x,'conchas',cx,o+u*.55,u*.86)}
      else if(name==='book'){shadow(o+u*.74,u*.4);VES.dish(x,'guacamole',cx,o+u*.55,u*.86)}
      return c.toDataURL('image/png');
    };
  });
  const save=async(file,name,S,opt)=>{const d=await pg.evaluate(([n,s,o])=>draw(n,s,o),[name,S,opt||{}]);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.from(d.split(',')[1],'base64'));return d};
  await save(path.join(root,'icon-192.png'),'app',192);
  await save(path.join(root,'icon-512.png'),'app',512);
  await save(path.join(root,'icon-maskable-512.png'),'app',512,{pad:.1});
  await save(path.join(root,'apple-touch-icon.png'),'app',180);
  // Android launcher: adaptive foreground (the dish only, on the cream background colour) and old-style round icons
  await save(path.join(res,'drawable-nodpi/ic_fg.png'),'app',432,{bg:false,pad:.16});
  for(const[d,s]of[['mdpi',48],['hdpi',72],['xhdpi',96],['xxhdpi',144],['xxxhdpi',192]])await save(path.join(res,`mipmap-${d}/ic_launcher.png`),'app',s,{round:true});
  for(const m of['cont','daily','book'])await save(path.join(res,`drawable-nodpi/sc_${m}.png`),m,192,{round:true});
  if(process.env.PREVIEW){
    const imgs=[];for(const[n,o]of[['app',{}],['app',{round:true}],['app',{bg:false,pad:.2}],['cont',{round:true}],['daily',{round:true}],['book',{round:true}]])imgs.push(await pg.evaluate(([n,o])=>draw(n,256,o),[n,o]));
    await pg.setContent('<body style="margin:0;background:#556;display:flex;gap:10px;padding:10px">'+imgs.map(s=>`<img src="${s}" width=256>`).join('')+'</body>');
    await pg.setViewportSize({width:1630,height:280});await pg.screenshot({path:'/tmp/qk-icons.png'});
  }
  await b.close();console.log('icons drawn');
})();
