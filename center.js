const pts=t=>t.split(';').map(x=>{const[n,a,b]=x.split(',');return[n,+a,+b]});
const REG=pts('NCR,14.6,121;CAR,17.1,121;Ilocos,16.6,120.4;Cagayan Valley,17.3,121.8;Central Luzon,15.4,120.8;CALABARZON,14.1,121.3;MIMAROPA,11.5,120;Bicol,13.4,123.4;Western Visayas,11.1,122.5;Negros Island,10,123;Central Visayas,10,124;Eastern Visayas,11.5,125;Zamboanga Peninsula,8,123;Northern Mindanao,8.4,124.7;Davao,7,125.8;SOCCSKSARGEN,6.6,124.8;Caraga,9,125.7;BARMM,7,124.2');
const SEAS=pts('Northern Luzon seaboard,19.5,121.5;Eastern Luzon seaboard,15.5,123;Western Luzon seaboard,15.5,119;Southern Luzon seaboard,13,123.5;Eastern Visayas seaboard,11.5,126.3;Western Visayas seaboard,10.8,121.5;Palawan waters,10,118;Eastern Mindanao seaboard,8,127;Western Mindanao waters,7,121');
const STN=pts('Manila,14.6,121;Baguio,16.4,120.6;Tuguegarao,17.6,121.7;Legazpi,13.15,123.75;Puerto Princesa,9.75,118.75;Iloilo,10.7,122.55;Cebu,10.3,123.9;Tacloban,11.25,125;Zamboanga,6.9,122.1;Davao,7.1,125.6');
const DAMS=pts('Angat,14.9,121.2;Ipo,14.87,121.15;La Mesa,14.72,121.07;Ambuklao,16.46,120.75;Binga,16.4,120.73;San Roque,16.15,120.68;Pantabangan,15.8,121.1;Magat,16.82,121.45;Caliraya,14.3,121.5');
const local=(a,b)=>Math.round(Math.max(0,...S.storms.map(s=>s.wind*Math.max(0,1-Math.max(0,km(a,b,s.lat,s.lng)-40)/(120+s.wind*1.4)))));
const rain=(a,b)=>Math.max(0,...S.storms.map(s=>rate(s,a,b,0)));
const sky=mm=>mm>100?'Intense rain':mm>30?'Rainy':mm>3?'Scattered showers':'Fair, isolated thunderstorms';
function landfall(s){for(let h=0;h<=120;h+=3){const[a,b]=ahead(s,h),m=MUNIS.find(m=>m[2]&&km(a,b,m[3],m[4])<30);if(m)return`${m[0]}, ${m[1]} in about ${h} h`}return'none within 120 h'}
const table=(id,rows)=>$(id).replaceChildren(...rows.map(r=>{const tr=el('tr');r.forEach(v=>tr.append(el('td',{textContent:v})));return tr}));
const T=id=>`<table id="${id}" style="width:100%"></table>`;
panel('Operations dashboard','<div id="dash"></div>');
panel('Marine services',T('seas'));
panel('Public and regional forecast','<p id="monsoon"></p><div style="overflow:auto">'+T('regions')+'</div><p id="thunder"></p>');
panel('Dams',T('dams'));
panel('Weather stations',T('stations'));
panel('Reports','<button id="annual">Annual cyclone report</button><label>Cyclone for post-analysis<select id="pick"></select></label><button id="post">Post-analysis report</button>');
for(const t of ['Hourly Tropical Cyclone Update','Shipping Warning','Gale Warning','Storm Surge Warning','Rainfall Warning','Thunderstorm Advisory','General Weather Advisory'])$('btype').add(new Option(t));
$('btext').before(el('label',{innerHTML:'<input type="checkbox" id="amend" style="width:auto"> Mark as amendment'}));
const gales=()=>SEAS.map(([n,a,b])=>{const w=local(a,b);return[n,w+' km/h',w>=62?'Gale warning':w>=39?'Strong winds':'No warning']});
const tstorm=()=>{const h=new Date(S.time+288e5).getUTCHours(),m=month();return h>=12&&h<=21&&m>=3&&m<=10?'Thunderstorms possible this afternoon and evening, mainly inland.':'No thunderstorm advisory.'};
const baseCompose=compose;
compose=()=>{const t=$('btype').value,head=`FICTIONAL SIMULATION - NOT AN OFFICIAL WARNING\n\n`,when=`Issued: ${pht(S.time)}\n\n`;let x;
 const list=rows=>rows.map(r=>r.join(': ')).join('\n');
 if(t==='Gale Warning'||t==='Shipping Warning')x=`${head}${t.toUpperCase()}\n${when}${list(gales())}`;
 else if(t==='Thunderstorm Advisory')x=`${head}THUNDERSTORM ADVISORY\n${when}${tstorm()}`;
 else if(t==='General Weather Advisory')x=`${head}GENERAL WEATHER ADVISORY\n${when}${list(REG.map(([n,a,b])=>[n,sky(total(a,b,0))]))}`;
 else if(t==='Storm Surge Warning')x=`${head}STORM SURGE WARNING\n${when}${areas('surge')}`;
 else if(t==='Rainfall Warning')x=`${head}RAINFALL WARNING\n${when}${areas('hrws')}`;
 else{x=baseCompose();const s=cur();if(!s)return'';
  if(t.startsWith('Hourly'))x=x.split('\nFORECAST POSITIONS')[0].replace(/TROPICAL CYCLONE (BULLETIN|ADVISORY) NO/,'HOURLY TROPICAL CYCLONE UPDATE NO');
  x+=`\n\nLANDFALL OUTLOOK: ${landfall(s)}\nCOASTAL WATERS: ${gales().filter(g=>g[2]!=='No warning').map(g=>g[0]).join(', ')||'no warnings'}\nNEXT BULLETIN: ${t.startsWith('Hourly')?'in 1 hour':'in 6 hours'}`}
 if($('amend').checked){const l=x.split('\n');l[2]+=' (AMENDED)';x=l.join('\n')}
 return x};
$('issuebtn').onclick=()=>{$('btext').value=compose()||'Select a cyclone first.'};
const save=(name,text)=>{const a=el('a',{download:name,href:URL.createObjectURL(new Blob([text],{type:'text/plain'}))});a.click()};
$('annual').onclick=()=>{const l=all(S),n=f=>l.filter(f).length;save(`annual-report-${S.year}.txt`,`FICTIONAL SIMULATION\nANNUAL TROPICAL CYCLONE REPORT ${S.year}\n\nSystems: ${l.length}\nTropical storm or stronger: ${n(t=>t.peak>=62)}\nTyphoon or stronger: ${n(t=>t.peak>=118)}\nBulletins on file: ${(S.bulls||[]).length}\n\nMONTHLY FORMATION\n${Array.from({length:12},(_,m)=>`${m+1}: ${n(t=>new Date(t.first+288e5).getUTCMonth()===m)}`).join('\n')}\n\nCYCLONES\n`+l.map(t=>`${t.sid} ${t.local}: ${cls(t.peak)[0]}, ${t.peak} km/h, ${pht(t.first)} to ${pht(t.last)}`).join('\n'))};
$('post').onclick=()=>{const t=all(S)[$('pick').value];if(t)save(`post-analysis-${t.sid}.txt`,`FICTIONAL SIMULATION\nPOST-ANALYSIS: ${t.local} (${t.sid})\nPeak: ${t.peak} km/h, ${cls(t.peak)[0]}\nPeriod: ${pht(t.first)} to ${pht(t.last)}\n\nTRACK\n`+t.track.map((p,i)=>`+${i*3} h: ${p[0].toFixed(1)} N ${p[1].toFixed(1)} E`).join('\n'))};
const beforeCenter=render;
render=()=>{beforeCenter();
 $('dash').replaceChildren(...(S.storms.length?S.storms.map(s=>el('p',{textContent:`${s.local}: ${cls(s.wind)[0]}, ${s.wind} km/h, ${inPAR(s.lat,s.lng)?'inside':'outside'} PAR. Landfall: ${landfall(s)}.`})):[el('p',{textContent:'No active disturbances.'})]));
 const m=month(),e=S.env.enso;
 $('monsoon').textContent=`Monsoon: ${m>=5&&m<=8?'Habagat (southwest)':m>=10||m<=2?'Amihan (northeast)':'Easterlies'}. ENSO: ${e>=.5?'El Niño':e<=-.5?'La Niña':'Neutral'}.`;
 table('seas',gales());$('thunder').textContent=tstorm();
 table('regions',[['Region','Day 1','Day 2','Day 3','Day 4'],...REG.map(([n,a,b])=>[n,...[0,1,2,3].map(d=>sky(total(a,b,d)))])]);
 table('stations',[['Station','Wind','hPa','Rain mm/h','Sea °C'],...STN.map(([n,a,b])=>{const w=local(a,b);return[n,w,Math.round(1010-w*w/900),rain(a,b).toFixed(1),env(a,b).sst.toFixed(1)]})]);
 S.dam||={};if(S.damT!==S.time){const step=S.time>S.damT;for(const[n,a,b]of DAMS)if(step)S.dam[n]=Math.min(100,(S.dam[n]??70)-.15+rain(a,b)*.25);S.damT=S.time}
 table('dams',DAMS.map(([n])=>{const v=Math.round(Math.max(20,S.dam[n]??70));return[n,v+'%',v>=95?'Spilling likely':v>=85?'Watch':'Normal']}));
 $('pick').replaceChildren(...all(S).map((t,i)=>new Option(`${t.local} (${t.sid})`,i)));
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const TABS={Operations:['Operations dashboard','Simulation'],Monitoring:['Systems','Storm structure','Map layers'],Forecast:['Forecast for selected system'],Warnings:['Warnings','Marine services'],Bulletins:['Bulletin centre','Bulletins'],Weather:['Public and regional forecast'],Hydromet:['River basins','Dams'],Climate:['Climate'],Observation:['Weather stations'],Archives:['Season archive','Seasons','Reports'],Admin:['PAGASA season names','Name list','Scenario and map']};
const nav=el('nav');document.querySelector('aside').prepend(nav);
function show(tab){for(const s of document.querySelectorAll('aside section')){const h=s.querySelector('h2');if(h)s.hidden=!TABS[tab].includes(h.textContent)}for(const b of nav.children)b.setAttribute('aria-pressed',b.textContent===tab)}
for(const t of Object.keys(TABS))nav.append(el('button',{textContent:t,onclick:()=>show(t)}));
show('Operations');render();
