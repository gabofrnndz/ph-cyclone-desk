const $=id=>document.getElementById(id), KEY='phcd-v1';
const fresh=()=>({time:Date.now(),storms:[],log:[],sel:null,n:0});
let S=fresh(); try{S=JSON.parse(localStorage.getItem(KEY))||S}catch{}
const map=L.map('map').setView([15,126],5);
const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);
const par=L.polygon([[5,115],[15,115],[21,120],[25,120],[25,135],[5,135]],{color:'#d1495b',fill:false,dashArray:'6'}).addTo(map);
const layer=L.layerGroup().addTo(map); let custom, adding=false, timer;
const cls=w=>w>=185?['Super Typhoon','#7b2cbf',5]:w>=118?['Typhoon','#d00000',4]:w>=89?['Severe Tropical Storm','#e85d04',3]:w>=62?['Tropical Storm','#e09f00',2]:w>=39?['Tropical Depression','#0077b6',1]:['Low Pressure Area','#6c757d',0];
const pht=t=>new Date(t).toLocaleString('en-PH',{timeZone:'Asia/Manila',dateStyle:'medium',timeStyle:'short',hour12:true})+' PHT';
const cur=()=>S.storms.find(s=>s.id===S.sel);
const press=w=>Math.round(1010-Math.pow(w/3.4,1.45)/4);
function create(lat,lng){const n=++S.n;const s={id:n,local:'Cyclone '+n,intl:'',sid:'SIM-'+String(n).padStart(2,'0'),lat,lng,wind:45,dir:290,spd:18,track:[[lat,lng]],hist:[45]};S.storms.push(s);S.sel=n}
function advance(){
 S.time+=108e5;
 for(const s of S.storms){const r=s.dir*Math.PI/180,d=s.spd*3/111;
  s.lat+=d*Math.cos(r);s.lng+=d*Math.sin(r)/Math.cos(s.lat*Math.PI/180);
  const land=s.lng>120&&s.lng<126.5&&s.lat>6&&s.lat<18.6&&!custom;
  const change=land?-12:s.lat>26?-10:Math.random()*16-5;
  s.wind=Math.max(0,Math.min(315,Math.round(s.wind+change)));
  s.dir=(s.dir+Math.round(Math.random()*10-4)+360)%360;
  s.track.push([s.lat,s.lng]);s.hist.push(s.wind)}
 S.storms=S.storms.filter(s=>s.wind>=25&&s.lat<45&&s.lng>95&&s.lng<170);
 if(timer&&S.storms.length<3&&Math.random()<.12)create(7+Math.random()*10,132+Math.random()*8);
 render()}
let chart;
function render(){
 layer.clearLayers();$('list').replaceChildren();
 if(!cur())S.sel=S.storms[0]?.id??null;
 for(const s of S.storms){const [name,col]=cls(s.wind);
  $('list').add(new Option(`${s.local} (${name})`,s.id,false,s.id===S.sel));
  L.polyline(s.track,{color:'#fff',weight:2}).addTo(layer);s.track.forEach((p,i)=>L.circleMarker(p,{radius:4,color:'#0b1726',weight:1,fillColor:cls(s.hist[i]??s.wind)[1],fillOpacity:1,interactive:false}).addTo(layer));
  const tip=document.createElement('span');tip.textContent=s.local+(s.intl?' ('+s.intl+')':'');
  L.circleMarker([s.lat,s.lng],{radius:8+cls(s.wind)[2]*2,color:col,fillOpacity:.8,bubblingMouseEvents:false}).bindTooltip(tip,{permanent:true,direction:'right'}).on('click',()=>{S.sel=window.coneId=s.id;render()}).addTo(layer);
 }
 const s=cur();$('edit').hidden=!s;
 if(s){for(const k of ['local','intl','sid','wind','dir','spd'])$(k).value=s[k];
  const c=cls(s.wind);$('info').textContent=`${c[0]}. About ${press(s.wind)} hPa. ${s.lat.toFixed(1)}°N, ${s.lng.toFixed(1)}°E. Highest possible wind signal: ${c[2]||'none'}.`;
  chart?.destroy();if(window.Chart)chart=new Chart($('chart'),{type:'line',data:{labels:s.hist.map((_,i)=>i*3+'h'),datasets:[{label:'Winds (km/h)',data:s.hist}]},options:{animation:false}})}
 $('log').replaceChildren(...S.log.map(t=>Object.assign(document.createElement('li'),{textContent:t})));
 $('clock').textContent=pht(S.time);
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
$('add').onclick=()=>{adding=true;$('hint').textContent='Click the map to place the cyclone.'};
map.on('click',e=>{if(!adding)return;adding=false;create(e.latlng.lat,e.latlng.lng);$('hint').textContent='Edit it below, then advance time.';render()});
$('step').onclick=advance;
$('endless').onclick=()=>{if(timer){clearInterval(timer);timer=null}else timer=setInterval(advance,1500);$('endless').textContent=timer?'Stop endless mode':'Start endless mode'};
$('list').onchange=e=>{S.sel=+e.target.value;render()};
for(const k of ['local','intl','sid','wind','dir','spd'])$(k).onchange=e=>{const s=cur();s[k]=e.target.type==='number'?Math.max(0,+e.target.value||0):e.target.value;if(k==='wind')s.hist[s.hist.length-1]=s.wind;render()};
$('del').onclick=()=>{S.storms=S.storms.filter(s=>s.id!==S.sel);render()};
$('pdf').onclick=()=>{const s=cur(),c=cls(s.wind),title=`Bulletin ${S.log.length+1}: ${c[0]} ${s.local}`;
 S.log.unshift(`${title}, ${pht(S.time)}`);
 if(window.jspdf){const d=new jspdf.jsPDF();d.text(d.splitTextToSize(`FICTIONAL SIMULATION - NOT AN OFFICIAL WARNING\n\n${title}\n${s.intl?'International name: '+s.intl+'\n':''}ID: ${s.sid}\nIssued: ${pht(S.time)}\nCenter: ${s.lat.toFixed(1)} N, ${s.lng.toFixed(1)} E\nMaximum winds: ${s.wind} km/h\nPressure: ${press(s.wind)} hPa\nMovement: ${s.dir} degrees at ${s.spd} km/h\nHighest possible wind signal: ${c[2]||'none'}`,180),15,20);d.save(`bulletin-${S.log.length}.pdf`)}
 render()};
$('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='scenario.json';a.click()};
$('import').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.storms)||!Array.isArray(d.log))throw 0;S=d;render()}catch{$('hint').textContent='That file is not a scenario export.'}e.target.value=''};
$('img').onchange=e=>{const f=e.target.files[0];if(!f)return;custom?.remove();tiles.remove();par.remove();custom=L.imageOverlay(URL.createObjectURL(f),[[0,110],[30,140]]).addTo(map).bringToBack();map.fitBounds(custom.getBounds())};
$('ph').onclick=()=>{custom?.remove();custom=null;tiles.addTo(map);par.addTo(map);$('img').value=''};
$('reset').onclick=()=>{if(confirm('Delete all cyclones and bulletins?')){S=fresh();render()}};
render();
