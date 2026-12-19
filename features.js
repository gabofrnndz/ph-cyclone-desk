const el=(tag,p={})=>Object.assign(document.createElement(tag),p);
const panel=(title,html)=>{const s=el('section',{innerHTML:`<h2>${title}</h2>${html}`});document.querySelector('aside').append(s);return s};
panel('Map layers','<label><input type="checkbox" id="cone" checked style="width:auto"> Show forecast cones</label>');
panel('Forecast for selected system','<table id="fc" style="width:100%"></table>');
panel('Season archive','<p id="stats"></p><ul id="arch"></ul><button id="archcsv">Export season CSV</button> <button id="season">New season</button>');
panel('Name list','<label>One local name per line<textarea id="names" rows="4" style="width:100%"></textarea></label>');
const km=(a,b,c,d)=>Math.hypot((a-c)*111,(b-d)*111*Math.cos(a*Math.PI/180));
const ahead=(s,h)=>{let a=s.lat,b=s.lng,d=s.dir;const m=new Date(S.time+288e5).getUTCMonth(),ridge=20+5*Math.cos((m-7.5)/12*2*Math.PI);
 for(let t=0;t<h;t+=3){if(t&&S.mode!=='overlord')d=(d+(((a<ridge?290:45)-d+540)%360-180)*.07+360)%360;
  const r=d*Math.PI/180,k=s.spd*3/111;b+=k*Math.sin(r)/Math.cos(a*Math.PI/180);a+=k*Math.cos(r)}
 return[a,b]};
const HOURS=[0,24,48,72,96,120], ERR=[0,100,180,270,370,480];
const csv=(name,rows)=>{const a=el('a',{download:name,href:URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`).join()).join('\n')],{type:'text/csv'}))});a.click()};
const baseCreate=create;
create=(lat,lng)=>{baseCreate(lat,lng);const list=S.names.split('\n').map(x=>x.trim()).filter(Boolean);if(list.length){const s=S.storms.at(-1);s.local=list[(s.id-1)%list.length]}};
const baseRender=render;
render=()=>{S.archive||=[];S.seen||={};S.manual||={};S.names||='';
 const live=new Set(S.storms.map(s=>String(s.id)));
 for(const id in S.seen)if(!live.has(id)){S.archive.push(S.seen[id]);delete S.seen[id]}
 for(const s of S.storms){const o=S.seen[s.id];S.seen[s.id]={local:s.local,intl:s.intl,sid:s.sid,track:s.track,hist:s.hist,peak:Math.max(o?.peak||0,...s.hist),first:o?.first||S.time,last:S.time}}
 baseRender();
 if($('cone').checked&&!custom)for(const s of S.storms.filter(x=>x.id===window.coneId)){const L1=[],R=[];
  let r=s.dir*Math.PI/180;
  HOURS.forEach((h,i)=>{const[a,b]=ahead(s,h),c=Math.cos(a*Math.PI/180),e=ERR[i]/111;
   if(h){const[x,y]=ahead(s,h-3);r=Math.atan2((b-y)*c,a-x)}
   L1.push([a+e*Math.sin(r),b-e*Math.cos(r)/c]);R.unshift([a-e*Math.sin(r),b+e*Math.cos(r)/c])});
  const[a,b]=ahead(s,120),tip=[];for(let t=-90;t<=90;t+=15){const x=r+t*Math.PI/180,e=ERR[5]/111;tip.push([a+e*Math.cos(x),b+e*Math.sin(x)/Math.cos(a*Math.PI/180)])}
  L.polyline(HOURS.map(h=>ahead(s,h)),{color:'#555',weight:2,dashArray:'2 6'}).addTo(layer);
  for(const h of[12,24,36,48,72,96,120]){const[a,b]=ahead(s,h),w=fw(s,h),c=cls(w),t=document.createElement('div');t.textContent=h%24===0?`${h}h ${SHORT[c[2]]} ${w}`:`${h}h ${pht(S.time+h*36e5).replace(' PHT','')}: ${SHORT[c[2]]} ${w} km/h, ${press(w)} hPa`;L.circleMarker([a,b],{radius:6,color:'#fff',weight:1.5,fillColor:c[1],fillOpacity:1}).bindTooltip(t,{permanent:h%24===0,direction:'top',offset:[0,-4]}).addTo(layer)}
  L.polygon([...L1,...tip,...R],{color:'#888',weight:1,fillOpacity:.15,interactive:false}).addTo(layer)}
 const fill=(id,data)=>$(id).replaceChildren(...data.map(r=>{const tr=el('tr');r.forEach(v=>tr.append(el('td',{textContent:v})));return tr}));
 const s=cur();fill('fc',s?HOURS.slice(1).map((h,i)=>{const[a,b]=ahead(s,h);return[`+${h} h`,`${a.toFixed(1)}°N ${b.toFixed(1)}°E`,`±${ERR[i+1]} km`]}):[]);
 const all=S.archive, top=all.reduce((m,x)=>x.peak>m.peak?x:m,{peak:0,local:'none'});
 $('stats').textContent=`Ended: ${all.length}. Typhoon strength or higher: ${all.filter(x=>x.peak>=118).length}. Strongest: ${top.local}${top.peak?` (${top.peak} km/h)`:''}.`;
 $('arch').replaceChildren(...all.map(x=>{const b=el('button',{textContent:`${x.local}: ${cls(x.peak)[0]}, ${x.peak} km/h`});b.onclick=()=>{const line=L.polyline(x.track,{color:cls(x.peak)[1],weight:5}).addTo(layer);map.fitBounds(line.getBounds())};const li=el('li');li.append(b);return li}));
 $('names').value=S.names;
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
$('cone').onchange=()=>render();
$('names').onchange=()=>{S.names=$('names').value;render()};
$('archcsv').onclick=()=>csv('season.csv',[['ID','Local','International','Peak km/h','First seen','Last seen'],...S.archive.map(x=>[x.sid,x.local,x.intl,x.peak,pht(x.first),pht(x.last)])]);
$('season').onclick=()=>{if(confirm('Clear the archive, active systems and bulletins? Export first if you need them.')){const names=S.names;S=fresh();S.names=names;render()}};
try{render()}catch(e){}
