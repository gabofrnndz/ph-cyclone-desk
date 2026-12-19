const icons='📡🌀📈⚠️📋⛅💧🌡️🔭🗄️⚙️'.match(/\p{Extended_Pictographic}\uFE0F?/gu);
[...nav.children].forEach((b,i)=>b.dataset.i=icons[i]);
panel('Indicators and imagery','<label><input type="checkbox" id="ind" checked style="width:auto"> Intensity indicator</label><label><input type="checkbox" id="lfon" checked style="width:auto"> Landfall indicator</label><label><input type="checkbox" id="sat" style="width:auto"> Simulated satellite overlay</label><button id="satpng">Download satellite PNG</button> <button id="fcpng">Download track forecast PNG</button><h2 style="margin-top:8px">10-minute sustained wind scale</h2><ul id="scale"><li>TD 39–61 km/h (22–33 kt)</li><li>TS 62–88 km/h (34–47 kt)</li><li>STS 89–117 km/h (48–63 kt)</li><li>TY 118–184 km/h (64–99 kt)</li><li>STY 185 km/h or more (100 kt or more)</li></ul><p id="onemin"></p><ul id="lflist"></ul>');
TABS.Monitoring.push('Indicators and imagery');
const CAT=['L','D','S','ST','T','SU'],SHORT=['LPA','TD','TS','STS','TY','STY'],ARMS='M-4-9C-6-17 5-20 15-14C7-15 5-10 6-4ZM4 9C6 17-5 20-15 14C-7 15-5 10-6 4Z',LET=['L','D','S','','T',''];
function sym(g,x,y,c,r=10){g.save();g.translate(x,y);g.scale(r/10,r/10);g.fillStyle='#000';g.strokeStyle='#000';if(c===5||c===3)g.fill(new Path2D(ARMS));g.beginPath();g.arc(0,0,9,0,7);g.fillStyle=c===3?'#fff':'#000';g.fill();g.lineWidth=2;g.stroke();if(LET[c]){g.fillStyle='#fff';g.font='bold 13px Arial';g.textAlign='center';g.fillText(LET[c],0,4.5)}g.restore()}
function svgSym(c,col,w){const d=(4-w/90).toFixed(1),k=(.8+.04*c).toFixed(2);return `<svg width="42" height="42" viewBox="-21 -21 42 42" style="overflow:visible;--d:${d}s"><g transform="scale(${k})"><path class="sp" d="${ARMS}" fill="#000" stroke="${c>=3?'#fff':col}" stroke-width="1.2"/></g><circle r="9" fill="${c===3?'#fff':'#000'}" stroke="${c>=3?'#fff':col}" stroke-width="2"/>${c===3?'':`<text y="4.5" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="Arial">${LET[c]}</text>`}</svg>`}
/* smooth motion */
const marks={},moving=L.layerGroup().addTo(map),flags=L.layerGroup().addTo(map);
function place(m,t){const k=Math.min(1,(t-m.t0)/m.dur),p=[m.a[0]+(m.b[0]-m.a[0])*k,m.a[1]+(m.b[1]-m.a[1])*k];m.mk.setLatLng(p);m.line.setLatLngs([m.a,p])}
(function frame(t){for(const id in marks)place(marks[id],t);requestAnimationFrame(frame)})(performance.now());
function sync(){const live=new Set();
 for(const s of S.storms){live.add(String(s.id));const c=cls(s.wind),to=[s.lat,s.lng],n=s.track.length;
  let m=marks[s.id];if(!m){m=marks[s.id]={mk:L.marker(to,{zIndexOffset:500}).addTo(moving).on('click',()=>{S.sel=window.coneId=+s.id;render()}),line:L.polyline([],{color:'#fff',weight:2,interactive:false}).addTo(moving),a:to,b:to,t0:0,dur:1,key:''}}
  if(m.b[0]!==to[0]||m.b[1]!==to[1]){m.a=n>1?s.track[n-2]:to;m.b=to;m.t0=performance.now();m.dur=playing?+$('speed').value:500}
  const key=[c[2],s.wind,s.local,s.intl,$('ind').checked].join();
  if(key!==m.key){m.key=key;const box=el('div');box.innerHTML=svgSym(c[2],c[1],s.wind)+'<span></span>';
   {const sp=box.querySelector('span');sp.textContent=s.local+(s.intl?' ('+s.intl+')':'');if($('ind').checked)sp.append(el('small',{textContent:`${SHORT[c[2]]} · ${s.wind} km/h · ${press(s.wind)} hPa`}))}
   m.mk.setIcon(L.divIcon({className:'cyc',html:box,iconSize:[34,34]}))}}
 for(const id in marks)if(!live.has(id)){moving.removeLayer(marks[id].mk);moving.removeLayer(marks[id].line);delete marks[id]}}
/* landfall */
const BB=MUNIS.map(m=>{const p=m[5].flat(),x=p.map(q=>q[0]),y=p.map(q=>q[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]});
const inRing=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const landAt=(a,b)=>MUNIS.find((m,i)=>b>=BB[i][0]&&a>=BB[i][1]&&b<=BB[i][2]&&a<=BB[i][3]&&m[5].some(r=>inRing(b,a,r)));
function landfalls(){S.lf||=[];for(const s of S.storms){const n=s.track.length;if(n<2||s.checked===n)continue;s.checked=n;const[a,b]=s.track[n-2],[c,d]=s.track[n-1];
 for(let k=1;k<=12;k++){const y=a+(c-a)*k/12,x=b+(d-b)*k/12,m=landAt(y,x);if(m&&!s.onland){S.lf.unshift({name:s.local,place:`${m[0]}, ${m[1]}`,wind:s.wind,time:S.time,lat:y,lng:x,year:S.year});$('hint').textContent=`Landfall: ${s.local} over ${m[0]}, ${m[1]}`}s.onland=!!m}}}
/* satellite */
const SB=[[0,100],[40,170]],merc=a=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360));
function satCanvas(){const c=el('canvas',{width:1050,height:660}),g=c.getContext('2d'),X=b=>(b-100)*15,Y=a=>660*(merc(40)-merc(a))/merc(40),r=i=>{const v=Math.sin(i*127.1)*43758.5;return v-Math.floor(v)};
 g.fillStyle='#1668c4';g.fillRect(0,0,1050,660);
 const puff=(x,y,w,col)=>{const q=g.createRadialGradient(x,y,0,x,y,w);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=q;g.beginPath();g.arc(x,y,w,0,7);g.fill()};
 const drift=S.time/36e5;for(let i=0;i<500;i++)puff((r(i)*1050+drift*(r(i+1)-.3)*3+105000)%1050,r(i+2)*660,5+r(i+3)*22,'#e8e8e840');
 for(const s of S.storms){const x=X(s.lng),y=Y(s.lat),z=40+s.wind*.6;
  for(let i=0;i<420;i++){const t=r(i+s.id),a=(i%4)*1.57-t*5-drift*.15,d=t*z*1.8;puff(x+Math.cos(a)*d+(r(i+9)-.5)*z*.4,y+Math.sin(a)*d+(r(i+17)-.5)*z*.4,z*.22*(1.2-t),'#ffffff99')}
  if(s.wind>=39){puff(x,y,z*.9,'#ffee00ee');if(s.wind>=62)puff(x,y,z*(.3+s.wind/700),'#e00000ff');if(s.wind>=150)puff(x,y,6,'#333333ff')}}
 g.strokeStyle='#8b1a1a';g.lineWidth=1;for(const ring of[...LAND.map(p=>p[0]),...PROVLINES]){g.beginPath();ring.forEach(([b,a],i)=>g[i?'lineTo':'moveTo'](X(b),Y(a)));g.stroke()}
 g.strokeStyle='#d8d84a66';for(let b=100;b<=170;b+=5){g.beginPath();g.moveTo(X(b),0);g.lineTo(X(b),660);g.stroke()}for(let a=0;a<=40;a+=5){g.beginPath();g.moveTo(0,Y(a));g.lineTo(1050,Y(a));g.stroke()}
 g.fillStyle='#fff';g.fillRect(0,0,460,26);g.fillStyle='#00c';g.font='bold 15px Arial';g.fillText(`PCD SIMULATED IR  ${pht(S.time)}`,8,18);return c}
map.createPane('sat').style.zIndex=370;let satLayer,satTime;
function satellite(){const key=$('sat').checked?JSON.stringify([S.time,S.storms.map(s=>s.wind)]):'';if(key===satTime)return;satTime=key;satLayer?.remove();if(key)satLayer=L.imageOverlay(satCanvas().toDataURL(),SB,{pane:'sat',opacity:.85}).addTo(map)}
/* track and intensity forecast image */
function forecastCanvas(s){const c=el('canvas',{width:900,height:750}),g=c.getContext('2d'),X=b=>(b-105)*25.7,Y=a=>(32-a)*27.8,K=25.7/111;
 const path=(p,close)=>{g.beginPath();p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X(b),Y(a)));if(close)g.closePath()},disc=(a,b,rad,fill)=>{g.beginPath();g.arc(X(b),Y(a),rad,0,7);g.fillStyle=fill;g.fill()};
 g.fillStyle='#bcdcf2';g.fillRect(0,0,900,750);g.fillStyle='#f1d9a7';for(const r of[...LAND.map(p=>p[0]),...MUNIS.flatMap(m=>m[5])]){path(r.map(([b,a])=>[a,b]),true);g.fill()}
 g.strokeStyle='#333';g.setLineDash([7,5]);path([[5,115],[15,115],[21,120],[25,120],[25,135],[5,135]],true);g.stroke();g.setLineDash([]);
 const gale=(40+(120+s.wind*1.4)*Math.max(0,1-39/s.wind))*K;disc(s.lat,s.lng,gale,'#e8d25a55');if(s.wind>=89)disc(s.lat,s.lng,gale*.45,'#c0303066');
 const F=[0,12,24,36,48,72,96,120].map(h=>({h,p:h?ahead(s,h):[s.lat,s.lng],w:h?future(s,h):s.wind}));
 const off=document.createElement('canvas');off.width=900;off.height=750;const o=off.getContext('2d');o.strokeStyle=o.fillStyle='#fff';o.lineCap='round';
 F.slice(1).forEach((f,i)=>{const q=F[i],r0=q.h*4*K,r1=f.h*4*K,x0=X(q.p[1]),y0=Y(q.p[0]),x1=X(f.p[1]),y1=Y(f.p[0]),n=Math.atan2(y1-y0,x1-x0)+Math.PI/2,cx=Math.cos(n),cy=Math.sin(n);o.beginPath();o.moveTo(x0+cx*r0,y0+cy*r0);o.lineTo(x1+cx*r1,y1+cy*r1);o.lineTo(x1-cx*r1,y1-cy*r1);o.lineTo(x0-cx*r0,y0-cy*r0);o.fill();o.beginPath();o.arc(x1,y1,r1,0,7);o.fill()});
 g.globalAlpha=.45;g.drawImage(off,0,0);g.globalAlpha=1;
 g.strokeStyle='#1a1ae0';g.lineWidth=2;path(s.track);g.stroke();s.track.filter((_,i)=>i%2===0).forEach(p=>disc(p[0],p[1],4,'#1a1ae0'));
 g.strokeStyle='#000';path(F.map(f=>f.p));g.stroke();g.font='bold 12px Arial';
 F.forEach((f,i)=>{const[a,b]=f.p,x=X(b),y=Y(a);sym(g,x,y,cls(f.w)[2],10);g.font='bold 12px Arial';
  const left=i%2,ly=y+(left?14:-14);g.strokeStyle='#555';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(left?-40:40),ly);g.stroke();g.fillStyle='#000';g.textAlign=left?'right':'left';g.fillText(pht(S.time+f.h*36e5).replace(' PHT',''),x+(left?-42:42),ly+4)});
 g.textAlign='left';g.fillStyle='#000';g.fillRect(0,0,900,54);g.fillStyle='#fff';g.font='bold 18px Arial';g.fillText(`Track and Intensity Forecast of ${cls(s.wind)[0]} ${s.local.toUpperCase()}${s.intl?' {'+s.intl.toUpperCase()+'}':''}`,14,23);g.font='13px Arial';g.fillText(`${pht(S.time)}  |  SIMULATION ONLY - NOT AN OFFICIAL PAGASA PRODUCT`,14,44);
 g.fillStyle='#fffd';g.fillRect(690,66,198,200);g.fillStyle='#000';g.textAlign='left';g.font='bold 14px Arial';g.fillText('Legend',700,86);g.font='13px Arial';['Super Typhoon','Typhoon','Severe Tropical Storm','Tropical Storm','Tropical Depression','Low Pressure Area'].forEach((t,i)=>{sym(g,718,106+i*21,5-i,8);g.fillStyle='#000';g.fillText(t,736,111+i*21)});g.fillStyle='#e8d25a';g.fillRect(700,236,16,8);g.fillStyle='#000';g.fillText('Strong winds (39 km/h+)',722,244);g.fillStyle='#c03030';g.fillRect(700,252,16,8);g.fillStyle='#000';g.fillText('Storm-force winds (89 km/h+)',722,260);return c}
trackCanvas=forecastCanvas;
const download=(c,name)=>el('a',{href:c.toDataURL('image/png'),download:name}).click();
$('satpng').onclick=()=>download(satCanvas(),'PCD-satellite.png');
$('fcpng').onclick=()=>{const s=cur();if(s)download(forecastCanvas(s),`PCD-track-${s.local}.png`);else $('hint').textContent='Select a cyclone first.'};
for(const id of['ind','lfon','sat'])$(id).onchange=()=>render();
const beforeMotion=render;
render=()=>{landfalls();beforeMotion();sync();satellite();flags.clearLayers();
 if($('lfon').checked)for(const f of S.lf.filter(f=>f.year===S.year))L.marker([f.lat,f.lng],{icon:L.divIcon({className:'',html:'🚩',iconSize:[18,18],iconAnchor:[3,16]})}).bindTooltip(el('span',{textContent:`${f.name}: ${f.place}, ${f.wind} km/h, ${pht(f.time)}`})).addTo(flags);
 $('lflist').replaceChildren(...S.lf.slice(0,15).map(f=>el('li',{textContent:`Landfall: ${f.name}, ${f.place} (${f.wind} km/h) ${pht(f.time)}`})));
 const s=cur();$('onemin').textContent=s?`${s.local}: ${s.wind} km/h 10-minute, about ${Math.round(s.wind*1.14)} km/h 1-minute.`:''};
/* year end and name retirement */
function retirement(){stop();const storms=all(S).filter(t=>!String(t.local).startsWith('LPA'));
 const box=el('div'),wrap=el('div',{id:'modal'});wrap.append(box);box.append(el('h2',{textContent:`${S.year} season ended: retire names`}),el('p',{textContent:'Ticked names are retired. Suggested: super typhoons and typhoon-strength landfalls. Add a replacement name if you like.'}));
 const rows=storms.map(t=>{const hit=t.peak>=185||(S.lf||[]).some(f=>f.name===t.local&&f.year===S.year&&f.wind>=118),row=el('label'),tick=el('input',{type:'checkbox',checked:hit}),rep=el('input',{type:'text',placeholder:'Replacement name'});tick.style.width='auto';row.append(tick,` ${t.local} (${t.peak} km/h)`,rep);box.append(row);return{t,tick,rep}});
 if(!rows.length)box.append(el('p',{textContent:'No named storms this season.'}));
 box.append(el('button',{textContent:`Confirm and start ${S.year+1}`,onclick:()=>{S.replace||={};for(const{t,tick,rep}of rows)if(tick.checked){const n=rep.value.trim();if(n)S.replace[t.local]=n;else S.retired.push(t.local)}
  try{const l=JSON.parse(localStorage.getItem('phcd-slots'))||{};l[`${S.year} season (final)`]=S;localStorage.setItem('phcd-slots',JSON.stringify(l))}catch{}
  S={...S,year:S.year+1,time:Date.UTC(S.year+1,0,1)-288e5,nameCount:0,archive:[],seen:{},whist:[],bulls:[],log:[],count:{}};wrap.remove();render();toggle()}}));document.body.append(wrap)}
const beforeYear=advance;
advance=()=>{if(document.getElementById('modal'))return;if(new Date(S.time+396e5).getUTCFullYear()>S.year)return retirement();beforeYear()};
$('step').onclick=()=>advance();
/* seasons run on their own */
front.addEventListener('click',e=>{if(!front.hidden)return;if(e.target.id==='fnew')S.lf=[];if(!playing)toggle()});
$('speed').value='1500';try{render()}catch(e){}
