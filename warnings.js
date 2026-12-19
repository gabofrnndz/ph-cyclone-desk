const Y='#f2cc00',O='#ff8c1a',R='#d0103a';
const PRODUCTS={
 tcws:{t:'TC wind signal',l:['Signal 1','Signal 2','Signal 3','Signal 4','Signal 5'],c:['#1e9fd8',Y,O,R,'#c018c0'],h:[5,11,17,23],v:'3 or 6 hours; lead time up to 36 hours'},
 hrws:{t:'Heavy rainfall warning',l:['Advisory','Yellow','Orange','Red'],c:['#1a2ee0',Y,O,R],h:[2,5,8,11,14,17,20,23],v:'3 hours'},
 wa:{t:'Weather advisory (24-hour rain)',l:['Yellow 50–100 mm','Orange 100–200 mm','Red over 200 mm'],c:[Y,O,R],h:[5,11,17,23],v:'6 hours; 3-day outlook',days:3},
 surge:{t:'Storm surge',l:['Yellow under 2 m: prepare to evacuate','Orange 2–3 m: evacuation enforced','Red over 3 m: mandatory evacuation'],c:[Y,O,R],h:[2,8,14,20],v:'6 hours; up to 48-hour lead time'},
 ibf:{t:'Impact-based warning (Metro Manila)',l:['No. 1: minor impacts','No. 2: significant impacts','No. 3: severe impacts'],c:[Y,O,R],h:[15],v:'24 hours; 4-day outlook',days:4},
 gfa:{t:'General flood advisory',l:['Flood monitoring','Flood alert','Flood warning'],c:[Y,O,R],h:[6,18],v:'12 or 24 hours'}};
const IMPACT=['A few light or makeshift structures may be damaged. Stay updated and avoid floodwater.','Several buildings may sustain moderate to extensive damage. Prepare to evacuate.','Widespread extensive or complete damage is possible. Follow evacuation orders.'];
const BASINS=[['Cagayan',17.6,121.7],['Agno',16,120.5],['Pampanga',15.1,120.8],['Pasig–Marikina',14.65,121.1],['Bicol',13.6,123.3],['Jalaur',10.9,122.6],['Cagayan de Oro',8.4,124.7],['Mindanao',7.2,124.5]];
panel('Warnings','<select id="product"></select><label id="dayl">Forecast day<select id="day"></select></label><p id="issue"></p><p id="picked">Click a city or municipality to override its level.</p><select id="ovl"></select><div id="wlist" style="max-height:260px;overflow:auto"></div><button id="wcsv">Export warnings CSV</button>');
panel('River basins','<table id="rivers" style="width:100%"></table>');
for(const k in PRODUCTS)$('product').add(new Option(PRODUCTS[k].t,k));
map.createPane('warn').style.zIndex=350;
const mgeo=L.geoJSON({type:'FeatureCollection',features:MUNIS.map((m,i)=>({type:'Feature',properties:{i},geometry:{type:'MultiPolygon',coordinates:m[5].map(r=>[r])}}))},{pane:'warn',renderer:L.canvas({pane:'warn'}),style:{stroke:false,fill:false}}).addTo(map);
let picked=null,cache=[],lastKey='';const surgeLayer=L.layerGroup().addTo(map);
const rate=(s,a,b,h)=>{const[x,y]=ahead(s,h),d=km(a,b,x,y),m=month();
 return(8+s.wind*.14)*Math.exp(-((d/(80+s.wind*.35))**2))+(m>=5&&m<=8&&x>15&&b<121.5&&a>10&&d<1200?4:0)};
const total=(a,b,day)=>{let sum=0;for(let h=day*24;h<day*24+24;h+=3){let r=0;for(const s of S.storms)r=Math.max(r,rate(s,a,b,h));sum+=r*3}return sum};
const wsig=(a,b,from=0,to)=>{let sig=0;[36,24,18,12,12].forEach((lead,i)=>{for(const s of S.storms)for(let h=from;h<=(to??lead);h+=6){const w=windAt(s,h,a,b);if(cls(w)[2]>i)sig=i+1}});return sig};
const over=(v,t)=>t.filter(x=>v>x).length;
function level(k,[,prov,coast,a,b],day){
 if(k==='tcws')return wsig(a,b);
 if(k==='hrws'){let r=0;for(const s of S.storms)r=Math.max(r,rate(s,a,b,0));return over(r,[2.5,7.5,15,30])}
 if(k==='wa')return over(total(a,b,day),[50,100,200]);
 if(k==='gfa')return over(total(a,b,0),[30,80,150]);
 if(k==='ibf'){if(prov!=='Metro Manila')return 0;const w=wsig(a,b,day*24,day*24+24);return Math.max(over(total(a,b,day),[50,100,200]),w>=4?3:w>=3?2:w?1:0)}
 if(!coast)return 0;let m=0;for(const s of S.storms)for(let h=0;h<=48;h+=6){const[x,y]=ahead(s,h);m=Math.max(m,(fw(s,h)/185)**2*3.5*Math.max(0,1-km(a,b,x,y)/250))}
 return m>3?3:m>=2?2:m>.5?1:0}
function draw(){
 S.ov||={};const k=PRODUCTS[$('product').value]?$('product').value:'tcws',P=PRODUCTS[k],day=+$('day').value||0,ov=S.ov[k]||={};
 $('dayl').hidden=!P.days;if($('day').length!==(P.days||1))$('day').replaceChildren(...Array.from({length:P.days||1},(_,i)=>new Option('Day '+(i+1),i)));
 const hr=new Date(S.time+288e5).getUTCHours(),next=P.h.find(h=>h>hr)??P.h[0];
 $('issue').textContent=`Next scheduled issuance: ${(next%12)||12}:00 ${next<12?'AM':'PM'}. Valid: ${P.v}.`;
 const key=JSON.stringify([S.time,k,day,!!custom,ov,S.storms.map(x=>[x.lat,x.lng,x.wind,x.dir,x.spd])]);
 if(key!==lastKey){lastKey=key;
 cache=MUNIS.map((m,i)=>k==='surge'&&!m[2]?0:ov[i]??level(k,m,day));
 mgeo.eachLayer(l=>{const v=cache[l.feature.properties.i];l.setStyle(v&&!custom&&k!=='surge'?{fill:true,fillColor:P.c[v-1],fillOpacity:.65,stroke:true,color:'#333',weight:.5}:{fill:true,fillOpacity:0,stroke:false})});surgeLayer.clearLayers();if(k==='surge'&&!custom)cache.forEach((v,i)=>{if(v)for(const sg of coastSegs(i))L.polyline(sg,{pane:'warn',color:P.c[v-1],weight:5,interactive:false}).addTo(surgeLayer)});
 }
 $('ovl').replaceChildren(new Option('Automatic',''),new Option('No warning',0),...P.l.map((t,i)=>new Option(t,i+1)));$('ovl').value=ov[picked]??'';
 $('wlist').replaceChildren();
 for(let v=P.l.length;v;v--){const g={};cache.forEach((x,i)=>{if(x===v)(g[MUNIS[i][1]]||=[]).push(MUNIS[i][0])});
  if(!Object.keys(g).length)continue;
  $('wlist').append(el('h3',{textContent:P.l[v-1]}));if(k==='ibf')$('wlist').append(el('p',{textContent:IMPACT[v-1]}));
  for(const p in g){const d=el('details');d.append(el('summary',{textContent:`${p} (${g[p].length})`}),el('p',{textContent:g[p].join(', ')}));$('wlist').append(d)}}
 if(!$('wlist').children.length)$('wlist').textContent='No areas under this warning.';
 S.river||={};if(S.riverT!==S.time){const step=S.time>S.riverT;for(const[n,a,b]of BASINS){let r=0;for(const s of S.storms)r=Math.max(r,rate(s,a,b,0));if(step)S.river[n]=Math.min(100,(S.river[n]||10)*.94+r*.5)}S.riverT=S.time}
 $('rivers').replaceChildren(...BASINS.map(([n])=>{const v=Math.round(S.river[n]||10),tr=el('tr');[n,v+'%',['Normal','Alert','Alarm','Critical'][over(v,[39,59,79])]].forEach(t=>tr.append(el('td',{textContent:t})));return tr}));
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
mgeo.on('click',e=>{picked=e.layer.feature.properties.i;$('picked').textContent=`Override: ${MUNIS[picked][0]}, ${MUNIS[picked][1]}`;$('ovl').value=S.ov[$('product').value][picked]??''});
$('ovl').onchange=()=>{if(picked===null)return;const o=S.ov[$('product').value];if($('ovl').value==='')delete o[picked];else o[picked]=+$('ovl').value;draw()};
$('product').onchange=()=>{$('day').value=0;draw()};$('day').onchange=draw;
$('wcsv').onclick=()=>{const k=$('product').value,P=PRODUCTS[k];csv(`${k}.csv`,[['City or municipality','Province','Level','Issued'],...cache.flatMap((v,i)=>v?[[MUNIS[i][0],MUNIS[i][1],P.l[v-1],pht(S.time)]]:[])])};
const beforeWarnings=render;
render=()=>{beforeWarnings();draw()};
try{render()}catch(e){}
