const PROV='Abra,17.6,120.8;Agusan del Norte,8.9,125.5;Agusan del Sur,8.5,125.8;Aklan,11.6,122.2;Albay,13.2,123.7;Antique,11.2,122.1;Apayao,18,121.2;Aurora,15.9,121.6;Basilan,6.6,122;Bataan,14.7,120.4;Batanes,20.45,121.97;Batangas,13.9,121;Benguet,16.5,120.7;Biliran,11.6,124.5;Bohol,9.85,124.2;Bukidnon,8,125;Bulacan,15,121;Cagayan,18,121.8;Camarines Norte,14.1,122.8;Camarines Sur,13.6,123.3;Camiguin,9.2,124.7;Capiz,11.4,122.6;Catanduanes,13.8,124.2;Cavite,14.3,120.9;Cebu,10.3,123.8;Cotabato,7.2,124.9;Davao de Oro,7.6,126;Davao del Norte,7.5,125.7;Davao del Sur,6.8,125.3;Davao Occidental,6.1,125.6;Davao Oriental,7.3,126.3;Dinagat Islands,10.1,125.6;Eastern Samar,11.5,125.5;Guimaras,10.6,122.6;Ifugao,16.8,121.2;Ilocos Norte,18.2,120.7;Ilocos Sur,17.2,120.6;Iloilo,11,122.6;Isabela,17,122;Kalinga,17.5,121.3;La Union,16.6,120.4;Laguna,14.2,121.3;Lanao del Norte,8,124;Lanao del Sur,7.8,124.4;Leyte,10.9,124.8;Maguindanao del Norte,7.2,124.3;Maguindanao del Sur,6.9,124.5;Marinduque,13.4,122;Masbate,12.3,123.6;Metro Manila,14.6,121;Misamis Occidental,8.3,123.7;Misamis Oriental,8.6,124.8;Mountain Province,17.1,121.1;Negros Occidental,10.4,123;Negros Oriental,9.6,123;Northern Samar,12.4,124.7;Nueva Ecija,15.6,121;Nueva Vizcaya,16.3,121.2;Occidental Mindoro,13,120.9;Oriental Mindoro,13,121.3;Palawan,9.8,118.7;Pampanga,15.1,120.6;Pangasinan,15.9,120.3;Quezon,14,122;Quirino,16.3,121.6;Rizal,14.6,121.2;Romblon,12.5,122.3;Samar,11.8,125;Sarangani,5.9,125.2;Siquijor,9.2,123.6;Sorsogon,12.9,123.9;South Cotabato,6.3,124.9;Southern Leyte,10.3,125.1;Sultan Kudarat,6.5,124.4;Sulu,6,121.1;Surigao del Norte,9.7,125.6;Surigao del Sur,8.8,126.1;Tarlac,15.5,120.5;Tawi-Tawi,5.1,120;Zambales,15.3,120.2;Zamboanga del Norte,8.2,123;Zamboanga del Sur,7.8,123.3;Zamboanga Sibugay,7.7,122.7'.split(';').map(x=>{const[n,a,b]=x.split(',');return{n,a:+a,b:+b}});
const el=(tag,p={})=>Object.assign(document.createElement(tag),p);
const panel=(title,html)=>{const s=el('section',{innerHTML:`<h2>${title}</h2>${html}`});document.querySelector('aside').append(s);return s};
panel('Province warnings','<label><input type="checkbox" id="cone" checked style="width:auto"> Show forecast cones</label><label>Override a province<select id="prov"></select></label><select id="sig"><option value="">Automatic</option><option value="0">No signal</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select><div style="max-height:220px;overflow:auto"><table id="warn" style="width:100%"></table></div><button id="warncsv">Export warnings CSV</button>');
panel('Forecast for selected system','<table id="fc" style="width:100%"></table>');
panel('Season archive','<p id="stats"></p><ul id="arch"></ul><button id="archcsv">Export season CSV</button> <button id="season">New season</button>');
panel('Name list','<label>One local name per line<textarea id="names" rows="4" style="width:100%"></textarea></label>');
PROV.forEach(p=>$('prov').add(new Option(p.n)));
const km=(a,b,c,d)=>Math.hypot((a-c)*111,(b-d)*111*Math.cos(a*Math.PI/180));
const ahead=(s,h)=>{const r=s.dir*Math.PI/180,d=s.spd*h/111,a=s.lat+d*Math.cos(r);return[a,s.lng+d*Math.sin(r)/Math.cos(s.lat*Math.PI/180)]};
const HOURS=[0,24,48,72,96,120], ERR=[0,100,180,270,370,480];
function warning(p){let sig=0,rain=0;
 for(const s of S.storms){const size=120+s.wind*1.4;
  for(let h=0;h<=36;h+=6){const[a,b]=ahead(s,h),d=km(p.a,p.b,a,b);
   const local=s.wind*Math.max(0,1-Math.max(0,d-40)/size);
   sig=Math.max(sig,cls(local)[2]);
   rain=Math.max(rain,d<size*.6?3:d<size?2:d<size*1.6?1:0)}}
 const m=S.manual[p.n];return{sig:m===undefined?sig:m,rain,manual:m!==undefined}}
const RAIN=['None','Yellow','Orange','Red'], SC=['','#0077b6','#e09f00','#e85d04','#d00000','#7b2cbf'];
const csv=(name,rows)=>{const a=el('a',{download:name,href:URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`).join()).join('\n')],{type:'text/csv'}))});a.click()};
const baseCreate=create;
create=(lat,lng)=>{baseCreate(lat,lng);const list=S.names.split('\n').map(x=>x.trim()).filter(Boolean);if(list.length){const s=S.storms.at(-1);s.local=list[(s.id-1)%list.length]}};
const baseRender=render;
render=()=>{S.archive||=[];S.seen||={};S.manual||={};S.names||='';
 const live=new Set(S.storms.map(s=>String(s.id)));
 for(const id in S.seen)if(!live.has(id)){S.archive.push(S.seen[id]);delete S.seen[id]}
 for(const s of S.storms){const o=S.seen[s.id];S.seen[s.id]={local:s.local,intl:s.intl,sid:s.sid,track:s.track,peak:Math.max(o?.peak||0,...s.hist),first:o?.first||S.time,last:S.time}}
 baseRender();
 if($('cone').checked&&!custom)for(const s of S.storms){const L1=[],R=[];
  HOURS.forEach((h,i)=>{const[a,b]=ahead(s,h),r=s.dir*Math.PI/180,e=ERR[i]/111,c=Math.cos(a*Math.PI/180);
   L1.push([a+e*Math.sin(r),b-e*Math.cos(r)/c]);R.unshift([a-e*Math.sin(r),b+e*Math.cos(r)/c])});
  const[a,b]=ahead(s,120),tip=[];for(let t=-90;t<=90;t+=15){const x=(s.dir+t)*Math.PI/180,e=ERR[5]/111;tip.push([a+e*Math.cos(x),b+e*Math.sin(x)/Math.cos(a*Math.PI/180)])}
  L.polygon([...L1,...tip,...R],{color:'#888',weight:1,fillOpacity:.15,interactive:false}).addTo(layer)}
 const rows=PROV.map(p=>({...p,...warning(p)})).filter(p=>p.sig||p.rain||p.manual).sort((x,y)=>y.sig-x.sig||y.rain-x.rain);
 if(!custom)rows.filter(p=>p.sig).forEach(p=>L.circleMarker([p.a,p.b],{radius:5,color:SC[p.sig],fillOpacity:.9}).bindTooltip(`${p.n}: Signal ${p.sig}`).addTo(layer));
 const fill=(id,data)=>$(id).replaceChildren(...data.map(r=>{const tr=el('tr');r.forEach(v=>tr.append(el('td',{textContent:v})));return tr}));
 fill('warn',[['Province','Signal','Rainfall'],...rows.map(p=>[p.n+(p.manual?' *':''),p.sig||'-',RAIN[p.rain]])]);
 $('warncsv').onclick=()=>csv('warnings.csv',[['Province','Signal','Rainfall','Time'],...rows.map(p=>[p.n,p.sig,RAIN[p.rain],pht(S.time)])]);
 const s=cur();fill('fc',s?HOURS.slice(1).map((h,i)=>{const[a,b]=ahead(s,h);return[`+${h} h`,`${a.toFixed(1)}°N ${b.toFixed(1)}°E`,`±${ERR[i+1]} km`]}):[]);
 const all=S.archive, top=all.reduce((m,x)=>x.peak>m.peak?x:m,{peak:0,local:'none'});
 $('stats').textContent=`Ended: ${all.length}. Typhoon strength or higher: ${all.filter(x=>x.peak>=118).length}. Strongest: ${top.local}${top.peak?` (${top.peak} km/h)`:''}.`;
 $('arch').replaceChildren(...all.map(x=>{const b=el('button',{textContent:`${x.local}: ${cls(x.peak)[0]}, ${x.peak} km/h`});b.onclick=()=>{const line=L.polyline(x.track,{color:cls(x.peak)[1],weight:5}).addTo(layer);map.fitBounds(line.getBounds())};const li=el('li');li.append(b);return li}));
 $('names').value=S.names;
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
$('cone').onchange=()=>render();
$('prov').onchange=()=>{$('sig').value=S.manual[$('prov').value]??''};
$('sig').onchange=()=>{const v=$('sig').value,p=$('prov').value;if(v==='')delete S.manual[p];else S.manual[p]=+v;render()};
$('names').onchange=()=>{S.names=$('names').value;render()};
$('archcsv').onclick=()=>csv('season.csv',[['ID','Local','International','Peak km/h','First seen','Last seen'],...S.archive.map(x=>[x.sid,x.local,x.intl,x.peak,pht(x.first),pht(x.last)])]);
$('season').onclick=()=>{if(confirm('Clear the archive, active systems and bulletins? Export first if you need them.')){const names=S.names;S=fresh();S.names=names;render()}};
render();
