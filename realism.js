const MON=[.4,.3,.3,.6,1,1.7,3.2,3.6,3.5,2.9,2.2,1.1],DAYS=[31,28,31,30,31,30,31,31,30,31,30,31];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mjo=(lng)=>{const d=S.time/864e5+(S.seed%45),ph=2*Math.PI*d/45,amp=.35+.65*Math.abs(Math.sin(S.seed*1.7)),c=(40+ph/(2*Math.PI)*360)%360;return amp*Math.cos(2*Math.PI*(lng-c)/100)};
env=function(lat,lng){const m=month(),warm=Math.cos((m-7.5)/12*2*Math.PI),e=S.env,mj=mjo(lng);
 const anom=e.sst+.5*e.enso*(lng>135?1:-.3);
 const sst=29.3+warm*.9-Math.max(0,lat-14)*.3+anom;
 const shear=Math.max(1,10-warm*5+Math.max(0,lat-20)*1.1+e.shear+e.enso*(lng<135?1.5:-1.5)-2*mj);
 const rh=clamp((e.rh)+warm*6+6*mj,30,95);
 const gp=100*clamp((sst-26.5)/2.5)*clamp(1-shear/25)*clamp((rh-50)/30)*clamp((lat-4)/6);
 const pi=Math.min(300,Math.max(20,(sst-26)*62+45)),ridge=20+5*warm,steer=Math.round(12+Math.abs(lat-ridge)*1.6);
 return{sst,anom,shear,rh,gp,pi,mjo:mj,steer}};
function dWf(w,e,land,spd,noise=0){if(land)return-(4+w*.1);
 const g=e.gp/100;let d=(e.pi*clamp(.5+.55*g,0,1)-w)*(w<60?.025:.04)*(.25+g);
 d-=Math.max(0,e.shear-8)*.6;d+=(e.rh-60)*.06;if(w<39&&g<.25)d-=4;
 if(spd<12&&w>100)d-=(12-spd)*.8;if(e.sst<26.5&&w>40)d-=(26.5-e.sst)*4;return d+noise}
function dW(s,e,land){let d=dWf(s.wind,e,land,s.spd,(rnd()-.5)*6*S.env.var);
 if(land){s.landT=(s.landT||0)+3;d*=1+Math.min(1.5,s.landT/36)}else{s.landT=0;const g=e.gp/100;if(g>.6&&e.shear<8&&s.wind>=62&&s.wind<200&&rnd()<.08){d+=14+rnd()*10;s.ri=true}else s.ri=false}
 if(s.lat>30&&e.sst<27)d-=8;return d}
const fwc={};function fw(s,h){const k=[s.id,h,S.time,s.wind,s.dir,s.spd].join();if(fwc[k]!==undefined)return fwc[k];let w=s.wind;for(let t=3;t<=h;t+=3){const[a,b]=ahead(s,t);w=Math.max(0,w+dWf(w,env(a,b),!!landAt(a,b),s.spd))}return fwc[k]=Math.round(w)}
const rmw=w=>Math.max(15,48-.14*w),radius=(s,v)=>s.wind<v?0:Math.min(600,rmw(s.wind)*Math.pow(s.wind/v,1/.55)),r39=s=>radius(s,39),r89=s=>radius(s,89);
function windAt(s,t,a,b){const[x,y]=t?ahead(s,t):[s.lat,s.lng],w=t?fw(s,t):s.wind;if(w<20)return 0;const r=Math.max(1,km(a,b,x,y)),rm=rmw(w);
 let v=r<rm?w*r/rm:w*Math.pow(rm/r,.55);const br=Math.atan2((b-s.lng||0)*0+(b-y)*Math.cos(a*Math.PI/180),a-x)-s.dir*Math.PI/180;return v*(1+.25*Math.sin(br)*Math.min(1,s.spd/20))}
let probe=0;function genesis(){init();if(S.storms.length>=6)return false;const m=month(),west=S.basin==='wps',lat=6+rnd()*16,lng=west?108+rnd()*14:124+rnd()*30,e=env(lat,lng);
 if(rnd()<MON[m]*1.2/(DAYS[m]*8)*Math.sqrt(e.gp/100)/.55*GS){spawn(lat,lng);return true}return false}
let GS=.8;
/* coastal-only surge geometry */
let mask;function buildMask(){const c=el('canvas',{width:1300,height:1900}),g=c.getContext('2d');g.fillStyle='#000';for(const m of MUNIS)for(const r of m[5]){g.beginPath();r.forEach(([a,b],i)=>g[i?'lineTo':'moveTo']((a-115.5)*100,(22-b)*100));g.closePath();g.fill()}mask=g.getImageData(0,0,1300,1900)}
const isLand=(a,b)=>{const x=Math.round((b-115.5)*100),y=Math.round((22-a)*100);return x>=0&&y>=0&&x<1300&&y<1900&&mask.data[(y*1300+x)*4+3]>100};
const segC={};function coastSegs(i){if(segC[i])return segC[i];mask||buildMask();const out=[];let cur=[];
 for(const r of MUNIS[i][5]){for(let k=0;k<r.length;k++){const[a,b]=r[k],[c,d]=r[(k+1)%r.length],L=Math.hypot(c-a,d-b)||1,mx=(a+c)/2,my=(b+d)/2,nx=-(d-b)/L*.025,ny=(c-a)/L*.025;
  const sea=!isLand(my+ny,mx+nx)||!isLand(my-ny,mx-nx);if(sea){if(!cur.length)cur.push([b,a]);cur.push([d,c])}else if(cur.length){out.push(cur);cur=[]}}if(cur.length){out.push(cur);cur=[]}}
 return segC[i]=out}
/* storm information card */
try{const len=sg=>sg.reduce((t,l)=>t+l.reduce((u,p,i)=>i?u+Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]):u,0),0);MUNIS.forEach((m,i)=>{m[2]=len(coastSegs(i))>=.03?1:0})}catch(e){console.error(e)}
const card=el('div',{id:'card'});document.body.append(card);
function infoCard(){const s=cur();card.hidden=!(s&&window.coneId===s.id);if(card.hidden)return;
 const c=cls(s.wind),e=env(s.lat,s.lng),peak=Math.max(...s.hist),dist=s.track.reduce((t,p,i)=>i?t+km(p[0],p[1],s.track[i-1][0],s.track[i-1][1]):0,0),lf=(S.lf||[]).filter(f=>f.name===s.local).length;
 const rows=[['Category',c[0]],['Wind (10-min)',s.wind+' km/h'],['Gusts',Math.round(s.wind*1.35)+' km/h'],['1-min equivalent',Math.round(s.wind*1.14)+' km/h'],['Pressure',press(s.wind)+' hPa'],['Position',`${s.lat.toFixed(1)}°N ${s.lng.toFixed(1)}°E`],['Movement',`${dir(s.dir)} at ${s.spd} km/h`],['Peak wind',peak+' km/h'],['Lowest pressure',press(peak)+' hPa'],['ACE',ace(s.hist).toFixed(2)],['Age',(s.hist.length-1)*3+' hours'],['Distance travelled',Math.round(dist)+' km'],['Landfalls',lf],['Gale radius',Math.round(r39(s))+' km'],['Sea temperature',e.sst.toFixed(1)+' °C'],['Wind shear',e.shear.toFixed(0)+' kt'],['Growth potential',Math.round(e.gp)+'%'],['Maximum strength',Math.round(e.pi)+' km/h'],['Rapid intensification',s.ri?'Yes':'No']];
 card.replaceChildren(el('h3',{textContent:s.local+(s.intl?` (${s.intl})`:'')}),el('p',{textContent:s.sid}),...rows.map(r=>{const d=el('div');d.append(el('span',{textContent:r[0]}),el('b',{textContent:r[1]}));return d}),el('button',{textContent:'Close',onclick:()=>{window.coneId=null;render()}}))}
const beforeReal=render;render=()=>{beforeReal();infoCard()};
document.head.append(el('style',{textContent:'#card{position:fixed;left:12px;top:56px;z-index:1060;width:250px;background:#0f1d30ee;border-radius:12px;padding:10px 14px;max-height:calc(100vh - 190px);overflow:auto;font-size:13px}#card h3{margin:0}#card p{margin:0 0 6px;opacity:.7}#card div{display:flex;justify-content:space-between;border-bottom:1px solid #fff2;padding:2px 0}#card[hidden]{display:none}'}));
try{render()}catch(e){}
