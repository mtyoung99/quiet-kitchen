/* Small helpers and saved settings shared by every screen. */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>Number(x).toLocaleString('en-US');
const plural=(n,w,ws)=>num(n)+' '+(n===1?w:(ws||w+'s'));
const gid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function shiftDay(d,k){const[y,m,dd]=d.split('-').map(Number);return today(new Date(y,m-1,dd+k))}
const dur=s=>{s=Math.max(0,Math.round(s));if(s<60)return s+'s';const m=Math.floor(s/60);if(m<60)return m+' min';return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'};

/* ---------- options ---------- */
// look: kitchen style, show English under the Spanish
let OPT=Object.assign({style:'talavera',english:true,bg:'',bgmove:true},store.get('qk-style-v1',{}));
// sound: effects, music, kitchen sounds, volume; Spanish voice: say ingredient names as you cook, read each step, speed, chosen voice
let SO=Object.assign({sfx:true,music:true,amb:true,vol:.6,mute:false,words:true,steps:false,rate:.9,voiceName:''},store.get('qk-sound-v1',{}));
// play: vibration, the pointing hand, first-time tips seen
let PLAY=Object.assign({vib:true,hints:true,seen:{}},store.get('qk-play-v1',{}));
const saveOPT=()=>store.set('qk-style-v1',OPT),saveSO=()=>store.set('qk-sound-v1',SO),savePLAY=()=>store.set('qk-play-v1',PLAY);

/* How big the phone's text setting makes text (1 = normal). */
function textScale(){
  const s=document.createElement('span');s.textContent='0';s.style.cssText='position:absolute;visibility:hidden;font:100px/1 Outfit,system-ui,sans-serif;white-space:nowrap';
  document.body.appendChild(s);const h=s.getBoundingClientRect().height;s.remove();
  return Math.max(1,Math.min(2.5,h/100||1));
}
function buzz(ms){if(!PLAY.vib)return;try{if(window.QuietApp&&window.QuietApp.vibrate)window.QuietApp.vibrate(ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
