const RAMP={sst:[[22,'#2b3a9e'],[25,'#2a8fd8'],[27,'#3dc77a'],[29,'#f6d33a'],[31,'#d6281e']],anom:[[-3,'#1e3fb4'],[0,'#f4f4f4'],[3,'#c8201a']],steer:[[0,'#2b3a9e'],[20,'#3dc77a'],[40,'#f6d33a'],[70,'#d6281e']],shear:[[0,'#1c9a52'],[10,'#b5d84a'],[20,'#f4a62a'],[40,'#c8201a']],gp:[[0,'#2b3a9e'],[30,'#3dc77a'],[60,'#f6d33a'],[100,'#d6281e']],pi:[[20,'#2b3a9e'],[120,'#3dc77a'],[200,'#f6d33a'],[300,'#d6281e']],mjo:[[-1,'#6a2ca8'],[0,'#f4f4f4'],[1,'#1e9a6a']]};
const UNIT={sst:'°C',anom:'°C',steer:'km/h',shear:'kt',gp:'%',pi:'km/h',mjo:'index'};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function envColor(kind,v){const r=RAMP[kind];if(v<=r[0][0])return hex(r[0][1]);for(let i=1;i<r.length;i++)if(v<=r[i][0]){const t=(v-r[i-1][0])/(r[i][0]-r[i-1][0]),a=hex(r[i-1][1]),b=hex(r[i][1]);return a.map((x,j)=>x+(b[j]-x)*t)}return hex(r.at(-1)[1])}
const invM=y=>(2*Math.atan(Math.exp(y))-Math.PI/2)*180/Math.PI;
function envCanvas(kind){const W=350,H=220,c=el('canvas',{width:W,height:H}),g=c.getContext('2d'),im=g.createImageData(W,H),M=merc(40);
 for(let y=0;y<H;y++){const lat=invM(M*(1-y/H));for(let x=0;x<W;x++){const e=env(lat,100+x/W*70),v=e[kind],[r,gg,b]=envColor(kind,v),i=(y*W+x)*4;im.data.set([r,gg,b,200],i)}}g.putImageData(im,0,0);return c}
/* radar */
const SITES=[['Aparri',18.36,121.63],['Subic',14.82,120.27],['Baler',15.76,121.56],['Tagaytay',14.11,120.96],['Virac',13.58,124.24],['Mactan',10.31,123.98],['Guiuan',11.04,125.72],['Hinatuan',8.37,126.33],['Zamboanga',6.91,122.07],['Tampakan',6.5,125]];
const DBZ=[[10,'#7fd4f0'],[20,'#1faa2a'],[30,'#fbe83a'],[40,'#f39a1c'],[48,'#e0261b'],[55,'#a3128f'],[65,'#ffffff']];
const dbzCol=v=>{for(let i=1;i<DBZ.length;i++)if(v<=DBZ[i][0]){const t=(v-DBZ[i-1][0])/(DBZ[i][0]-DBZ[i-1][0]),a=hex(DBZ[i-1][1]),b=hex(DBZ[i][1]);return a.map((x,j)=>x+(b[j]-x)*t)}return hex('#ffffff')};
const hash=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
function Z(lat,lng,time){let z=0;for(const s of S.storms){const dx=(lng-s.lng)*111*Math.cos(lat*Math.PI/180),dy=(lat-s.lat)*111,r=Math.hypot(dx,dy)+1,th=Math.atan2(dy,dx),rm=rmw(s.wind),R=Math.max(120,r39(s))*1.1,w=Math.min(1,s.wind/90);
  const phi=th-Math.log(r/rm)*2.2+time/3e7*(1+s.wind/100),band=.5+.5*Math.cos(2*phi),env=Math.exp(-((r/R)**2)),eye=Math.exp(-(((r-rm)/(.6*rm))**2));
  let d=8+34*band*env*w+(s.wind>=40?24*eye*w:0)+(s.wind>=118&&r<rm*.55?-30:0);d+=(hash(Math.round(dx/3),Math.round(dy/3))-.4)*10*env;z=Math.max(z,d)}return z}
let site=SITES[2];
function radarCanvas(){const N=320,R=250,c=el('canvas',{width:N,height:N}),g=c.getContext('2d'),im=g.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(x/N-.5)*2*R,dy=(.5-y/N)*2*R;if(Math.hypot(dx,dy)>R)continue;const lat=site[1]+dy/111,lng=site[2]+dx/(111*Math.cos(site[1]*Math.PI/180)),z=Z(lat,lng,S.time);if(z<10)continue;im.data.set([...dbzCol(z).map(Math.round),230],(y*N+x)*4)}
 g.putImageData(im,0,0);g.strokeStyle='#ffffff66';g.beginPath();for(const rr of[50,100,150,200,250]){g.moveTo(N/2+rr/R*N/2,N/2);g.arc(N/2,N/2,rr/R*N/2,0,7)}g.stroke();return c}
/* threat potential */
const fieldAt=(lat,lng,m)=>{const e=env(lat,lng),c=138+4*S.env.enso,la=15+(m>=5&&m<=9?2:-2);return(MON[m]/3.4)*Math.sqrt(e.gp/100)*Math.exp(-(((lat-la)/6)**2+((lng-c)/20)**2)/2)};
function threatCanvas(){const c=el('canvas',{width:900,height:1180}),g=c.getContext('2d'),t0=S.time;g.fillStyle='#fff';g.fillRect(0,0,900,1180);g.fillStyle='#000';g.textAlign='center';g.font='bold 28px Arial';g.fillText('Tropical Cyclone (TC)-Threat Potential',450,40);g.font='15px Arial';g.fillText('Philippine Cyclone Desk - Simulated Climate Outlook',450,62);
 g.textAlign='left';g.font='12px Arial';g.fillText(`Date issued: ${pht(S.time)}    Validity: within the forecast period, unless superseded`,30,84);
 const hatch=(col)=>{const p=el('canvas',{width:8,height:8}),q=p.getContext('2d');q.strokeStyle=col;q.lineWidth=2;q.beginPath();q.moveTo(0,8);q.lineTo(8,0);q.stroke();return g.createPattern(p,'repeat')};
 const PEAK=[];let top=0;
 [0,1].forEach(wk=>{const oy=170+wk*500,X=b=>60+(b-100)*10.5,Y=a=>oy+(35-a)*11.8;S.time=t0+wk*7*864e5;const m=month(),f=[];
  for(let a=3;a<=35;a+=2)for(let b=100;b<=165;b+=2){const v=fieldAt(a,b,m);f.push([a,b,v]);top=Math.max(top,v)}
  g.fillStyle='#dfeaf5';g.fillRect(60,oy,683,413);g.fillStyle='#fff';
  const lay=(thr,fill)=>{const o=el('canvas',{width:683,height:413}),q=o.getContext('2d');q.filter='blur(5px)';q.fillStyle='#000';for(const[a,b,v]of f)if(v>thr){q.beginPath();q.arc(X(b)-60,Y(a)-oy,14,0,7);q.fill()}q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle=fill;q.fillRect(0,0,683,413);g.drawImage(o,60,oy)};
  g.save();g.beginPath();g.rect(60,oy,683,413);g.clip();
  g.fillStyle='#cfd2d6';for(const r of[...LAND.map(p=>p[0]),...MUNIS.flatMap(m=>m[5])]){g.beginPath();r.forEach(([b,a],i)=>g[i?'lineTo':'moveTo'](X(b),Y(a)));g.closePath();g.fill()}
  lay(.12,'#fbf36b');lay(.3,hatch('#d9534f'));lay(.5,hatch('#b30000'));
  if(!wk)for(const s of S.storms){g.fillStyle='#c1121f';g.beginPath();g.arc(X(s.lng),Y(s.lat),Math.max(14,r39(s)/111*10.5),0,7);g.fill();g.fillStyle='#000';g.font='bold 12px Arial';g.fillText(s.local,X(s.lng)-20,Y(s.lat)+4)}
  const pk=[...f].sort((p,q)=>q[2]-p[2]).filter(p=>p[2]>.12),sel=[];for(const p of pk){if(sel.length<3&&sel.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>12))sel.push(p)}
  sel.forEach((p,i)=>{g.fillStyle='#000';g.beginPath();g.ellipse(X(p[1]),Y(p[0]),12,8,0,0,7);g.fill();g.fillStyle='#fff';g.textAlign='center';g.font='bold 11px Arial';g.fillText(i+1,X(p[1]),Y(p[0])+4)});g.textAlign='left';
  g.setLineDash([6,4]);g.strokeStyle='#000';g.lineWidth=1.5;g.beginPath();[[5,115],[15,115],[21,120],[25,120],[25,135],[5,135],[5,115]].forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X(b),Y(a)));g.stroke();g.setLineDash([]);g.restore();
  g.strokeStyle='#000';g.strokeRect(60,oy,683,413);g.fillStyle='#000';g.font='bold 18px Arial';g.fillText(`Week-${wk+1} (${pht(S.time).split(',').slice(0,2).join(',')} - ${pht(S.time+6*864e5).split(',').slice(0,2).join(',')})`,60,oy-14);
  g.font='11px Arial';for(let b=100;b<=160;b+=10){g.fillText(b+'E',X(b)-8,oy+427)}for(let a=5;a<=35;a+=5)g.fillText(a+'N',20,Y(a)+4);PEAK.push(sel.length)});
 S.time=t0;const lvl=top>.5?'HIGH':top>.3?'MODERATE':'LOW';
 g.strokeStyle='#000';g.strokeRect(30,96,840,50);g.fillStyle='#000';g.font='bold 13px Arial';g.fillText(`FORECAST SUMMARY: Simulated TC threat potential is ${lvl} for the next two weeks.`,40,116);g.font='12px Arial';g.fillText(`${S.storms.length} active tropical cyclone(s); ${PEAK[0]} area(s) of possible formation in Week-1 and ${PEAK[1]} in Week-2.`,40,134);
 const ly=1135;[['#c1121f','ACTIVE TC'],[hatch('#b30000'),'HIGH'],[hatch('#d9534f'),'MODERATE'],['#fbf36b','LOW']].forEach(([f,t],i)=>{g.fillStyle=f;g.fillRect(70+i*150,ly-12,40,14);g.strokeRect(70+i*150,ly-12,40,14);g.fillStyle='#000';g.font='11px Arial';g.fillText(t,116+i*150,ly)});g.fillStyle='#b00';g.font='bold 11px Arial';g.fillText('SIMULATION ONLY - NOT AN OFFICIAL PAGASA PRODUCT',70,ly+24);return c}
/* overlay manager */
panel('Environment and radar','<label>Layer<select id="envsel"><option value="">None</option><option value="sst">Sea surface temperature</option><option value="anom">Temperature anomaly</option><option value="steer">Steering wind speed</option><option value="shear">Wind shear</option><option value="gp">Growth potential</option><option value="pi">Maximum strength</option><option value="mjo">MJO enhancement</option><option value="radar">Reflectivity radar</option></select></label><label>Radar site<select id="site"></select></label><p id="probe">Click the map to probe conditions.</p><div id="legend"></div><button id="threat">Generate TC threat potential</button> <button id="envpng">Download layer PNG</button><img id="threatimg" style="width:100%;display:none">');
TABS.Observation.push('Environment and radar');TABS.Climate.push('Environment and radar');
SITES.forEach((s,i)=>$('site').add(new Option(s[0],i)));$('site').add(new Option('Virtual site (nearest storm)',10));$('site').value=2;
map.createPane('env').style.zIndex=365;let envLayer,envKey;
const bounds=()=>{const k=$('envsel').value;return k==='radar'?[[site[1]-250/111,site[2]-250/(111*Math.cos(site[1]*Math.PI/180))],[site[1]+250/111,site[2]+250/(111*Math.cos(site[1]*Math.PI/180))]]:SB};
function layerCanvas(k){return k==='radar'?radarCanvas():envCanvas(k)}
function paintLegend(k){const lg=$('legend');if(!k){lg.replaceChildren();return}const r=k==='radar'?DBZ:RAMP[k],mn=r[0][0],mx=r.at(-1)[0];lg.replaceChildren(el('div',{style:`height:12px;border-radius:6px;background:linear-gradient(90deg,${r.map(p=>p[1]).join(',')})`}),el('small',{textContent:`${mn} to ${mx} ${k==='radar'?'dBZ':UNIT[k]}`}))}
function overlay(){if($('site').value==='10'){const s=S.storms[0];site=s?['Virtual',s.lat-.7,s.lng+.5,0]:SITES[2]}const k=$('envsel').value,key=k?JSON.stringify([k,S.time,site[0],S.storms.map(s=>[s.lat,s.lng,s.wind])]):'';if(key===envKey)return;envKey=key;envLayer?.remove();envLayer=null;paintLegend(k);if(k)envLayer=L.imageOverlay(layerCanvas(k).toDataURL(),bounds(),{pane:'env',opacity:k==='radar'?1:.72}).addTo(map)}
$('envsel').onchange=()=>{envKey='';render()};$('site').onchange=()=>{site=SITES[+$('site').value]||site;envKey='';render()};
$('envpng').onclick=()=>{const k=$('envsel').value;if(k)el('a',{href:layerCanvas(k).toDataURL('image/png'),download:`PCD-${k}.png`}).click()};
$('threat').onclick=()=>{const c=threatCanvas(),i=$('threatimg');i.src=c.toDataURL('image/png');i.style.display='block';el('a',{href:i.src,download:'PCD-TC-threat-potential.png'}).click()};
map.on('click',e=>{const{lat,lng}=e.latlng,v=env(lat,lng),k=$('envsel').value;let t=`${lat.toFixed(2)}°N ${lng.toFixed(2)}°E: SST ${v.sst.toFixed(1)}°C, shear ${v.shear.toFixed(0)} kt, growth ${Math.round(v.gp)}%, max strength ${Math.round(v.pi)} km/h`;
 if(k==='radar'){const z=Z(lat,lng,S.time),rr=z>10?Math.pow(Math.pow(10,z/10)/200,1/1.6):0,w=Math.round(Math.max(0,...S.storms.map(s=>windAt(s,0,lat,lng))));t=`Radar ${site[0]} probe: ${z.toFixed(0)} dBZ, rain rate ${rr.toFixed(1)} mm/h, wind ${w} km/h, ${Math.round(km(lat,lng,site[1],site[2]))} km from site`}
 $('probe').textContent=t});
const beforeImg=render;render=()=>{beforeImg();overlay()};
try{render()}catch(e){}
