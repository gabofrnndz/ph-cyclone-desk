panel('Past-step analysis','<label>Storm<select id="asrc"></select></label><label><input type="checkbox" id="tyonly" style="width:auto"> Typhoon strength or higher only</label><input type="range" id="aslide" min="0" max="0" value="0" style="width:100%"><div><button id="aprev">◀ Earlier</button> <button id="anext">Later ▶</button> <button id="alive">Live</button></div><canvas id="aspark" width="300" height="70" style="width:100%"></canvas><table id="atab" style="width:100%"></table><p>Keys: Left and Right arrows step the analysis, Esc returns to live.</p>');
panel('Shortcuts','<ul><li>Space: play or pause</li><li>N: advance one step</li><li>1, 2, 3, 4: speed (slow to very fast)</li><li>Up or Down arrow, + or -: faster or slower</li><li>Left or Right arrow: earlier or later analysis step</li><li>Esc: back to live</li><li>A: add cyclone, S: spawn disturbance, F: follow storm</li></ul>');
TABS.Forecast.push('Past-step analysis');TABS.Admin.push('Shortcuts');
[...document.querySelectorAll('p')].find(p=>p.textContent.startsWith('Keys:')).textContent='Keys: see Shortcuts under Admin.';
let ana=null;const anaLayer=L.layerGroup().addTo(map),STEP=108e5;
const sources=()=>[...S.storms.map(s=>({id:'a'+s.id,name:s.local,track:s.track,hist:s.hist,end:S.time})),...(S.archive||[]).filter(x=>x.hist).map((x,i)=>({id:'r'+i,name:x.local+' (ended)',track:x.track,hist:x.hist,end:x.last}))].filter(x=>!$('tyonly').checked||Math.max(...x.hist)>=118);
const src=()=>sources().find(x=>x.id===(ana?.id||$('asrc').value))||sources()[0];
function setAna(id,i){stop();const s=sources().find(x=>x.id===id);if(!s){ana=null}else if(i>s.hist.length-1)ana=null;else ana={id,i:Math.max(0,i)};drawAna()}
function stepAna(d){const s=src();if(!s)return;if(!ana){if(d>0)return;ana={id:s.id,i:s.hist.length-1}}setAna(ana.id,ana.i+d)}
function drawAna(){anaLayer.clearLayers();document.body.classList.toggle('analysing',!!ana);const tab=$('atab'),cv=$('aspark').getContext('2d');cv.clearRect(0,0,300,70);
 if(!ana){tab.replaceChildren();$('aslide').disabled=!sources().length;return}
 const s=src();if(!s||ana.id!==s.id){ana=null;return drawAna()}
 const i=ana.i,n=s.hist.length,w=s.hist[i],c=cls(w),t=s.end-(n-1-i)*STEP,[a,b]=s.track[i],nx=s.track[i+1]||s.track[i],pv=s.track[i-1]||s.track[i];
 $('aslide').max=n-1;$('aslide').value=i;$('aslide').disabled=false;
 const sp=Math.round(km(pv[0],pv[1],nx[0],nx[1])/(i&&i<n-1?6:3)),bear=Math.atan2((nx[1]-pv[1])*Math.cos(a*Math.PI/180),nx[0]-pv[0])*180/Math.PI;
 const rows=[['Time',pht(t)],['Position',`${a.toFixed(1)}°N ${b.toFixed(1)}°E`],['Category',c[0]],['Wind (10-min)',w+' km/h'],['Gusts',Math.round(w*1.35)+' km/h'],['Pressure',press(w)+' hPa'],['Movement',`${dir(bear)} at ${sp} km/h`],['6-hour change',i>1?(w-s.hist[i-2]>=0?'+':'')+(w-s.hist[i-2])+' km/h':'-'],['Peak so far',Math.max(...s.hist.slice(0,i+1))+' km/h'],['ACE to date',ace(s.hist.slice(0,i+1)).toFixed(2)],['Gale radius',Math.round(radius({wind:w},39))+' km']];
 tab.replaceChildren(...rows.map(r=>{const tr=el('tr');r.forEach(v=>tr.append(el('td',{textContent:v})));return tr}));
 const mx=Math.max(...s.hist,60);cv.strokeStyle='#8fb8e8';cv.lineWidth=2;cv.beginPath();s.hist.forEach((v,j)=>cv[j?'lineTo':'moveTo'](5+j/Math.max(1,n-1)*290,65-v/mx*58));cv.stroke();cv.fillStyle=c[1];cv.beginPath();cv.arc(5+i/Math.max(1,n-1)*290,65-w/mx*58,5,0,7);cv.fill();
 L.polyline(s.track.slice(0,i+1),{color:'#ffd400',weight:5,interactive:false}).addTo(anaLayer);
 s.track.slice(0,i+1).forEach((p,j)=>L.circleMarker(p,{radius:4,color:'#000',weight:1,fillColor:cls(s.hist[j])[1],fillOpacity:1,interactive:false}).addTo(anaLayer));
 if(w>=39)L.circle([a,b],{radius:radius({wind:w},39)*1e3,color:'#e8d25a',weight:1,fillOpacity:.15,interactive:false}).addTo(anaLayer);if(w>=89)L.circle([a,b],{radius:radius({wind:w},89)*1e3,color:'#c03030',weight:1,fillOpacity:.2,interactive:false}).addTo(anaLayer);
 const box=el('div');box.innerHTML=svgSym(c[2],c[1],w)+'<span></span>';const sp2=box.querySelector('span');sp2.textContent=s.name;sp2.append(el('small',{textContent:`${pht(t)} · ${w} km/h`}));
 L.marker([a,b],{icon:L.divIcon({className:'cyc ghost',html:box,iconSize:[34,34]}),interactive:false,zIndexOffset:900}).addTo(anaLayer)}
const beforeAna=render;
render=()=>{beforeAna();const keep=$('asrc').value,list=sources();$('asrc').replaceChildren(...list.map(x=>new Option(x.name,x.id)));if(list.some(x=>x.id===keep))$('asrc').value=keep;drawAna()};
$('asrc').onchange=()=>{ana=null;drawAna()};$('tyonly').onchange=()=>{ana=null;render()};
$('aslide').oninput=()=>setAna(src().id,+$('aslide').value);
$('aprev').onclick=()=>stepAna(-1);$('anext').onclick=()=>stepAna(1);$('alive').onclick=()=>{ana=null;drawAna()};
const setSpeed=i=>{const o=$('speed');o.selectedIndex=Math.max(0,Math.min(o.options.length-1,i));o.dispatchEvent(new Event('change'))};
document.addEventListener('keydown',e=>{const t=e.target;if(/SELECT|TEXTAREA/.test(t.tagName)||(t.tagName==='INPUT'&&t.type!=='range'&&t.type!=='checkbox'))return;const k=e.key;
 if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();stepAna(k==='ArrowLeft'?-1:1)}
 else if(k==='Escape'){ana=null;drawAna()}
 else if('1234'.includes(k)&&k)setSpeed(+k-1)
 else if(k==='ArrowUp'||k==='+'||k==='='){e.preventDefault();setSpeed($('speed').selectedIndex+1)}
 else if(k==='ArrowDown'||k==='-'){e.preventDefault();setSpeed($('speed').selectedIndex-1)}});
try{render()}catch(e){}
