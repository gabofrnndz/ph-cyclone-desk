const TC=['#00b4ff','#ffff00','#ffa800','#ff0000','#d000d0'],FONT='Verdana, "DejaVu Sans", Arial, sans-serif';
function phtParts(t){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Manila',hour:'numeric',minute:'2-digit',hour12:true,month:'long',day:'numeric',year:'numeric'}).formatToParts(new Date(t)).map(x=>[x.type,x.value]));return`${p.hour}${p.minute==='00'?'':':'+p.minute} ${p.dayPeriod} ${p.month} ${p.day}, ${p.year}`}
function tcwsCanvas(lv){const W=1200,H=1000,MH=905,c=el('canvas',{width:W,height:H}),g=c.getContext('2d');
 g.fillStyle='#04186f';g.fillRect(0,0,W,MH);
 const hit=MUNIS.filter((m,i)=>lv[i]);let x0=119.3,x1=126.5,y0=11.5,y1=19.6;
 if(hit.length){x0=Math.min(...hit.map(m=>m[4]))-.8;x1=Math.max(...hit.map(m=>m[4]))+.8;y0=Math.min(...hit.map(m=>m[3]))-.8;y1=Math.max(...hit.map(m=>m[3]))+.8}
 const cx=(x0+x1)/2,cy=(y0+y1)/2,kx=Math.cos(cy*Math.PI/180),z=Math.min(1120/((x1-x0)*kx),840/(y1-y0),170);
 const X=b=>W/2+(b-cx)*kx*z,Y=a=>MH/2-(a-cy)*z;
 const ring=(r)=>{g.beginPath();r.forEach(([b,a],j)=>g[j?'lineTo':'moveTo'](X(b),Y(a)));g.closePath()};
 MUNIS.forEach((m,i)=>{for(const r of m[5]){ring(r);g.fillStyle=lv[i]?TC[lv[i]-1]:'#78a878';g.fill();g.strokeStyle='#1f3d1f40';g.lineWidth=.4;g.stroke()}});
 g.strokeStyle='#000';g.lineWidth=.9;for(const r of PROVLINES){ring(r);g.stroke()}
 g.font=`13px ${FONT}`;g.textAlign='center';g.lineJoin='round';const placed=[],by={};
 MUNIS.forEach(m=>{(by[m[1]]||=[]).push(m)});
 for(const[p,l]of Object.entries(by).sort((a,b)=>b[1].length-a[1].length)){let x=X(l.reduce((t,m)=>t+m[4],0)/l.length),y=Y(l.reduce((t,m)=>t+m[3],0)/l.length);if(x<20||x>W-20||y<20||y>MH-20)continue;
  const w=g.measureText(p).width+4;let n=0;while(placed.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2&&Math.abs(q[1]-y)<15)&&n<4){y+=15;n++}if(n>=4)continue;placed.push([x,y,w]);
  g.lineWidth=3.5;g.strokeStyle='#000';g.strokeText(p,x,y+4);g.fillStyle='#fff';g.fillText(p,x,y+4)}
 g.textAlign='right';g.fillStyle='#fff';g.font=`26px ${FONT}`;g.fillText('TROPICAL CYCLONE WIND SIGNAL',W-18,64);
 g.fillStyle='#000';g.fillRect(852,93,233,224);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(852,93,233,224);
 g.textAlign='left';g.font=`bold 22px ${FONT}`;for(let v=5;v;v--){const y=128+(5-v)*38;g.fillStyle=TC[v-1];g.beginPath();g.arc(886,y,12,0,7);g.fill();g.fillText(`SIGNAL # ${v}`,910,y+8)}
 g.fillStyle='#fff';g.fillRect(0,MH,W,H-MH);g.fillStyle='#000';g.textAlign='center';g.font=`27px ${FONT}`;
 const s=cur()||S.storms[0],no=s?Math.max(1,S.count?.[s.id]||0):0;
 g.fillText(s?`Tropical Cyclone Bulletin #${no} - ${cls(s.wind)[0]} "${s.local}"${s.intl?' {'+s.intl+'}':''}`:'No active tropical cyclone',W/2-120,MH+36);
 g.fillText(phtParts(S.time),W/2-120,MH+72);
 g.fillStyle='#b00';g.font=`bold 12px ${FONT}`;g.fillText('SIMULATION ONLY - NOT AN OFFICIAL PAGASA PRODUCT',W/2-120,MH+92);
 g.fillStyle='#0b376e';g.beginPath();g.arc(960,MH+48,28,0,7);g.fill();g.fillStyle='#fff';g.font=`bold 14px ${FONT}`;g.textAlign='center';g.fillText('PCD',960,MH+53);
 g.fillStyle='#000';g.textAlign='left';g.font=`bold 15px ${FONT}`;g.fillText('Philippine Cyclone Desk',996,MH+44);g.font=`10px ${FONT}`;g.fillText('Weather Forecasting Section (simulated)',996,MH+62);
 return c}
