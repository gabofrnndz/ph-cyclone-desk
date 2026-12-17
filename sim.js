const DEF={sst:0,shear:0,rh:70,enso:0,var:1};
function init(){S.env||={...DEF};S.seed??=2026;S.rng??=S.seed;S.mode||='normal';S.retired||=[];S.prefix||='SIM-';S.basin||='pacific';S.year??=new Date(S.time+288e5).getUTCFullYear();S.archive||=[];S.names||=''}
const rnd=()=>{S.rng=(S.rng+0x6D2B79F5)|0;let t=Math.imul(S.rng^S.rng>>>15,1|S.rng);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
const month=()=>new Date(S.time+288e5).getUTCMonth();
const RATE=[.3,.15,.3,.6,1,1.7,3.6,5.5,5,3.6,2.3,1.2];
function env(lat,lng){const m=month(),warm=Math.cos((m-7.5)/12*2*Math.PI);
 const sst=29+warm*.9-Math.max(0,lat-18)*(.35-warm*.12)+S.env.sst;
 const shear=Math.max(0,12-warm*4+Math.max(0,lat-20)*1.2+S.env.shear+S.env.enso*(lng<135?1.5:-1.5));
 return{sst,shear,rh:S.env.rh,pi:Math.min(290,Math.max(20,(sst-25.5)*55))}}
function spawn(lat,lng){create(lat,lng);const s=S.storms.at(-1);s.wind=30;s.hist=[30];s.sid=S.prefix+String(s.id).padStart(2,'0')}
advance=()=>{init();
 if(S.mode==='normal'&&new Date(S.time+288e5+108e5).getUTCFullYear()>S.year){stop();$('hint').textContent='Season complete. Save it or start a new one.';return}
 S.time+=108e5;
 for(const s of S.storms){const e=env(s.lat,s.lng);
  if(S.mode!=='overlord'){const ridge=20+5*Math.cos((month()-7.5)/12*2*Math.PI),target=s.lat<ridge?290:45;
   s.dir=Math.round((s.dir+((target-s.dir+540)%360-180)*.07+(rnd()-.5)*10*S.env.var+360)%360);
   s.spd=Math.round(Math.max(8,Math.min(45,s.spd+(s.lat<ridge?0:1)+(rnd()-.5)*3)))}
  const[a,b]=ahead(s,3);s.lat=a;s.lng=b;
  const land=!custom&&b>120&&b<126.5&&a>6&&a<18.6;
  const d=land?-s.wind*.09-2:(e.pi-s.wind)*.035-Math.max(0,e.shear-10)*.4+(e.rh-68)*.08+(rnd()-.45)*7*S.env.var;
  s.wind=Math.max(0,Math.min(315,Math.round(s.wind+d)));
  s.track.push([a,b]);s.hist.push(s.wind)}
 S.storms=S.storms.filter(s=>s.wind>=22&&s.lat<45&&s.lng>95&&s.lng<170);
 if(S.storms.length<4&&rnd()<RATE[month()]/240){const west=S.basin==='wps';spawn(7+rnd()*12,west?112+rnd()*7:133+rnd()*12-S.env.enso*-3)}
 render()};
let playing;
function stop(){clearInterval(playing);playing=null;$('endless').textContent='Play'}
function toggle(){if(playing)return stop();playing=setInterval(advance,+$('speed').value);$('endless').textContent='Pause'}
clearInterval(timer);$('endless').textContent='Play';$('endless').onclick=toggle;$('step').onclick=()=>advance();
const num=(k,label,min,max,step)=>`<label>${label} <output id="o_${k}"></output><input type="range" id="e_${k}" min="${min}" max="${max}" step="${step}"></label>`;
panel('Simulation','<label>Mode<select id="mode"><option value="normal">Normal season</option><option value="endless">Endless</option><option value="overlord">Overlord (your headings hold)</option></select></label><label>Speed<select id="speed"><option value="1500">Slow</option><option value="600">Normal</option><option value="150">Fast</option></select></label><label>Genesis area<select id="basin"><option value="pacific">Western Pacific</option><option value="wps">West Philippine Sea</option></select></label><button id="spawn">Spawn disturbance</button> <label><input type="checkbox" id="follow" style="width:auto"> Follow selected storm</label><label><input type="checkbox" id="overlay" style="width:auto"> Show wind shear</label><p id="diag">Click the map to analyze a point.</p>');
panel('Climate',num('enso','ENSO (negative La Niña, positive El Niño)',-2.5,2.5,.1)+num('sst','Ocean temperature anomaly °C',-2,2,.1)+num('shear','Extra wind shear (knots)',-8,20,1)+num('rh','Mid-level humidity %',40,90,1)+num('var','Variability',0,2,.1)+'<label>Seed<input id="seed" type="number"></label><button id="rand">Randomize season</button>');
panel('Seasons','<label>Year<input id="year" type="number" min="1900" max="2200"></label><button id="start">Start season</button><label>ID prefix<input id="prefix"></label><button id="save">Save season</button><select id="slots"></select><button id="load">Load</button><table id="compare" style="width:100%"></table><button id="wiki">Download wiki summary</button> <button id="retire">Retire selected name</button><p id="retired"></p>');
panel('Storm structure','<div id="structure"></div><p>Keys: Space play or pause, N step, A add, S spawn, F follow.</p>');
const slots=()=>{try{return JSON.parse(localStorage.getItem('phcd-slots'))||{}}catch{return{}}};
const all=x=>[...(x.archive||[]),...Object.values(x.seen||{})];
const shade=L.layerGroup().addTo(map);
const prev=render;
render=()=>{init();prev();
 $('mode').value=S.mode;$('basin').value=S.basin;$('seed').value=S.seed;$('year').value=S.year;$('prefix').value=S.prefix;
 for(const k in DEF){$('e_'+k).value=S.env[k];$('o_'+k).value=S.env[k]}
 shade.clearLayers();if($('overlay').checked&&!custom)for(let a=0;a<35;a+=5)for(let b=105;b<155;b+=5){const v=env(a+2.5,b+2.5).shear;L.rectangle([[a,b],[a+5,b+5]],{stroke:false,fillOpacity:.25,fillColor:v<10?'#2a9d8f':v<20?'#e9c46a':'#d1495b',interactive:false}).addTo(shade)}
 const s=cur();if(s&&$('follow').checked)map.panTo([s.lat,s.lng]);
 if(s){const e=env(s.lat,s.lng);$('info').textContent+=` Sea ${e.sst.toFixed(1)}°C, shear ${e.shear.toFixed(0)} kt, potential ${Math.round(e.pi)} km/h. ${e.pi>s.wind&&e.shear<15?'Favorable for strengthening.':'Weakening pressures present.'}`}
 const sl=slots();$('slots').replaceChildren(...Object.keys(sl).map(k=>new Option(k)));
 $('compare').replaceChildren(...[['Season','Storms','Typhoons','Peak'],...[['Current',S],...Object.entries(sl)].map(([k,x])=>{const l=all(x);return[k,l.length,l.filter(t=>t.peak>=118).length,Math.max(0,...l.map(t=>t.peak))]})].map(r=>{const tr=el('tr');r.forEach(v=>tr.append(el('td',{textContent:v})));return tr}));
 $('retired').textContent='Retired names: '+(S.retired.join(', ')||'none')};
const named=create;
create=(a,b)=>{init();named(a,b);const s=S.storms.at(-1),list=S.names.split('\n').map(x=>x.trim()).filter(x=>x&&!S.retired.includes(x));if(list.length)s.local=list[(s.id-1)%list.length];s.sid=S.prefix+String(s.id).padStart(2,'0')};
for(const k in DEF)$('e_'+k).onchange=e=>{S.env[k]=+e.target.value;render()};
for(const k of ['mode','basin','prefix'])$(k).onchange=()=>{S[k]=$(k).value;render()};
$('seed').onchange=()=>{S.seed=S.rng=+$('seed').value|0;render()};
$('speed').onchange=()=>{if(playing){stop();toggle()}};
$('follow').onchange=$('overlay').onchange=()=>render();
const disturb=()=>{init();spawn(8+rnd()*10,132+rnd()*10);render()};
$('spawn').onclick=disturb;
$('rand').onclick=()=>{S.seed=S.rng=Math.floor(Math.random()*1e6);const r=(a,b)=>+(a+rnd()*(b-a)).toFixed(1);S.env={enso:r(-2,2),sst:r(-.8,1),shear:Math.round(r(-4,8)),rh:Math.round(r(58,80)),var:r(.7,1.5)};render()};
function newSeason(){if(!confirm('Start a new season? Unsaved records will be cleared.'))return;stop();const k={env:S.env,seed:S.seed,mode:S.mode,prefix:S.prefix,basin:S.basin,names:S.names,retired:S.retired},y=+$('year').value||S.year;S={...fresh(),...k,rng:S.seed,year:y,time:Date.UTC(y,0,1)-288e5};render()}
$('start').onclick=$('season').onclick=newSeason;
$('save').onclick=()=>{const sl=slots();sl[`${S.year} seed ${S.seed}`]=S;try{localStorage.setItem('phcd-slots',JSON.stringify(sl));$('hint').textContent='Season saved.'}catch{$('hint').textContent='Browser storage is full. Export JSON instead.'}render()};
$('load').onclick=()=>{const x=slots()[$('slots').value];if(x){stop();S=x;render()}};
$('retire').onclick=()=>{const s=cur();if(s&&!S.retired.includes(s.local))S.retired.push(s.local);render()};
$('wiki').onclick=()=>{const a=el('a',{download:`season-${S.year}.txt`,href:URL.createObjectURL(new Blob([`== ${S.year} simulated Philippine cyclone season ==\n''Fictional data.''\n{| class="wikitable"\n! ID !! Name !! Peak (km/h) !! Category\n`+all(S).map(t=>`|-\n| ${t.sid} || ${t.local} || ${t.peak} || ${cls(t.peak)[0]}\n`).join('')+'|}\n']))});a.click()};
map.on('click',e=>{const{lat,lng}=e.latlng,v=env(lat,lng);$('diag').textContent=`${lat.toFixed(1)}°N ${lng.toFixed(1)}°E: sea ${v.sst.toFixed(1)}°C, shear ${v.shear.toFixed(0)} kt, humidity ${v.rh}%.`});
document.onkeydown=e=>{if(/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k===' '){e.preventDefault();toggle()}else if(k==='n')advance();else if(k==='a')$('add').click();else if(k==='s')disturb();else if(k==='f'){$('follow').checked=!$('follow').checked;render()}};
const base=render;
render=()=>{base();const s=cur();if(!s)return;let w=s.wind,t=0;
 [...$('fc').children].forEach((row,i)=>{for(;t<(i+1)*24;t+=3){const[a,b]=ahead(s,t+3),e=env(a,b),land=!custom&&b>120&&b<126.5&&a>6&&a<18.6;
   w=Math.max(0,w+(land?-w*.09-2:(e.pi-w)*.035-Math.max(0,e.shear-10)*.4+(e.rh-68)*.08))}
  row.append(el('td',{textContent:w<22?'Dissipated':Math.round(w)+' km/h'}))})};
if(window.p5)new p5(p=>{p.setup=()=>p.createCanvas(280,200);p.draw=()=>{p.background(16,42,56);const s=cur();if(!s)return;p.translate(140,100);p.rotate(-p.frameCount*(.005+s.wind/6000));p.noStroke();
 for(let arm=0;arm<4;arm++)for(let i=0;i<60;i++){const r=10+i*(.6+s.wind/400),t=arm*p.HALF_PI+i*.11;p.fill(230,240,245,Math.max(20,s.wind-i*2.5));p.circle(r*Math.cos(t),r*Math.sin(t),14-i*.15)}
 p.fill(235,242,246,Math.min(255,60+s.wind));p.circle(0,0,28);if(s.wind>=118){p.fill(16,42,56);p.circle(0,0,9)}}},$('structure'));
render();
