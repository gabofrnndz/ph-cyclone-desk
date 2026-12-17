const VIS='Aklan,Antique,Biliran,Bohol,Capiz,Cebu,Eastern Samar,Guimaras,Iloilo,Leyte,Negros Occidental,Negros Oriental,Northern Samar,Samar,Siquijor,Southern Leyte'.split(',');
const island=m=>VIS.includes(m[1])?1:m[3]<10.5&&m[1]!=='Palawan'?2:0;
const TOTAL={};MUNIS.forEach(m=>TOTAL[m[1]]=(TOTAL[m[1]]||0)+1);
const levels=(k,day=0)=>MUNIS.map((m,i)=>S.ov?.[k]?.[i]??level(k,m,day));
const names=(lv,v,f=()=>true)=>{const g={};MUNIS.forEach((m,i)=>{if(lv[i]===v&&f(m))(g[m[1]]||=[]).push(m[0])});return Object.entries(g).map(([p,l])=>l.length===TOTAL[p]?p:`${p} (${l.join(', ')})`).join('; ')};
function mapCanvas(k,lv,title,tall=900){const P=PRODUCTS[k],c=el('canvas',{width:1200,height:tall}),g=c.getContext('2d');
 const hit=MUNIS.filter((m,i)=>lv[i]);let x0=116.8,x1=127,y0=4.6,y1=21.2;
 if(hit.length){x0=Math.min(...hit.map(m=>m[4]))-.7;x1=Math.max(...hit.map(m=>m[4]))+.7;y0=Math.min(...hit.map(m=>m[3]))-.7;y1=Math.max(...hit.map(m=>m[3]))+.7}
 const z=Math.min(740/(x1-x0),790/(y1-y0)),X=a=>830+(a-(x0+x1)/2)*z,Y=b=>495-(b-(y0+y1)/2)*z;
 g.fillStyle='#9fc3e6';g.fillRect(0,0,1200,tall);
 const at={};MUNIS.forEach((m,i)=>{const v=lv[i];for(const r of m[5]){g.beginPath();r.forEach(([a,b],j)=>g[j?'lineTo':'moveTo'](X(a),Y(b)));g.closePath();g.fillStyle=v&&k!=='surge'?P.c[v-1]:'#8d939b';g.fill();g.strokeStyle=v&&k==='surge'?P.c[v-1]:'#ddd';g.lineWidth=v&&k==='surge'?4:.4;g.stroke()}if(v)(at[m[1]]||=[]).push([X(m[4]),Y(m[3])])});
 g.strokeStyle='#222';g.lineWidth=1.2;for(const r of PROVLINES){g.beginPath();r.forEach(([a,b],j)=>g[j?'lineTo':'moveTo'](X(a),Y(b)));g.stroke()}g.fillStyle='#000';g.font='bold 13px Arial';g.textAlign='center';const used=[];for(const[p,l]of Object.entries(at)){const x=l.reduce((t,q)=>t+q[0],0)/l.length,w=g.measureText(p).width;let y=l.reduce((t,q)=>t+q[1],0)/l.length;while(used.some(u=>Math.abs(u[0]-x)<(u[2]+w)/2&&Math.abs(u[1]-y)<14))y+=14;used.push([x,y,w]);g.fillText(p,x,y)}
 g.textAlign='left';g.fillStyle='#fff';g.fillRect(0,0,450,tall);g.fillStyle='#0b376e';g.fillRect(0,0,1200,90);g.fillStyle='#fff';g.font='bold 32px Arial';g.fillText(title.toUpperCase(),18,42);g.font='17px Arial';g.fillText(`Philippine Cyclone Desk  |  Issued at ${pht(S.time)}`,18,72);
 let y=122;const wrap=(t,font,col='#000')=>{g.font=font;g.fillStyle=col;let line='';for(const w of t.split(' ')){if(g.measureText(line+w).width>410&&line){g.fillText(line,18,y);y+=19;line=''}line+=w+' '}g.fillText(line,18,y);y+=23};
 wrap('Weather system: '+(S.storms.map(s=>s.local).join(', ')||'none'),'bold 16px Arial');
 for(let v=P.l.length;v;v--){const t=names(lv,v);if(!t)continue;g.fillStyle=P.c[v-1];g.fillRect(14,y-17,422,26);wrap(P.l[v-1],'bold 16px Arial');y+=4;wrap(t,'14px Arial')}
 if(y+50>tall)return mapCanvas(k,lv,title,Math.ceil(y+60));
 g.fillStyle='#b00';g.font='bold 16px Arial';g.fillText('SIMULATION ONLY - NOT AN OFFICIAL PAGASA PRODUCT',18,tall-12);return c}
function trackCanvas(s){const c=el('canvas',{width:600,height:500}),g=c.getContext('2d'),X=a=>(a-105)*20,Y=b=>(30-b)*20;
 g.fillStyle='#fff';g.fillRect(0,0,600,500);
 const path=(pts,close)=>{g.beginPath();pts.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X(a),Y(b)));if(close)g.closePath()};
 g.fillStyle='#c9ccd1';for(const r of [...LAND.map(p=>p[0]),...MUNIS.flatMap(m=>m[5])]){path(r,true);g.fill()}
 g.strokeStyle='#000';g.lineWidth=1.5;g.setLineDash([6,4]);path([[115,5],[115,15],[120,21],[120,25],[135,25],[135,5]],true);g.stroke();g.setLineDash([]);
 const dot=(a,b,r,f)=>{g.beginPath();g.arc(X(a),Y(b),r,0,7);g.fillStyle=f;g.fill();g.stroke()};
 path(s.track.map(([a,b])=>[b,a]));g.stroke();s.track.forEach(([a,b],i)=>dot(b,a,4,cls(s.hist[i]??s.wind)[1]));
 const f=[0,12,24,36,48,60,72].map(h=>[h,...ahead(s,h)]);path(f.map(p=>[p[2],p[1]]));g.stroke();
 g.font='11px Arial';for(const[h,a,b]of f){g.beginPath();g.arc(X(b),Y(a),(20+h*3.5)/111*20,0,7);g.stroke();dot(b,a,5,'#fff');g.fillStyle='#000';g.fillText(h+'h',X(b)+7,Y(a)-7)}
 return c}
const DIRS='N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' '),dir=d=>DIRS[Math.round(((d%360)+360)%360/22.5)%16];
const near=(a,b)=>{let m,best=1e9;for(const x of MUNIS)if(x[2]){const d=km(a,b,x[3],x[4]);if(d<best){best=d;m=x}}return best<40?`Vicinity of ${m[0]}, ${m[1]}`:`${Math.round(best/5)*5} km ${dir(Math.atan2(b-m[4],a-m[3])*180/Math.PI)} of ${m[0]}, ${m[1]}`};
const future=(s,h)=>{let w=s.wind;for(let t=3;t<=h;t+=3){const[a,b]=ahead(s,t),e=env(a,b),land=b>120&&b<126.5&&a>6&&a<18.6;w=Math.max(0,w+(land?-w*.09-2:(e.pi-w)*.035-Math.max(0,e.shear-10)*.4+(e.rh-68)*.08))}return Math.round(w)};
panel('Bulletin signatories','<label>Headline (blank for automatic)<input id="headline"></label><label>Prepared by<input id="prep" value="PCD"></label><label>Checked by<input id="chk" value="PCD"></label>');
TABS.Bulletins.push('Bulletin signatories');
function tcb(){const s=cur();if(!s)return alert('Select a cyclone first.');
 S.count||={};const no=S.count[s.id]=(S.count[s.id]||0)+1,d=new jspdf.jsPDF(),type=$('btype').value;
 const kind=type==='auto'?`Tropical Cyclone ${inPAR(s.lat,s.lng)?'Bulletin':'Advisory'}`:type,cat=cls(s.wind)[0],nm=`"${s.local.toUpperCase()}"${s.intl?' ('+s.intl.toUpperCase()+')':''}`;
 const head=()=>{d.setTextColor(0);d.setFont('helvetica','normal');d.setFontSize(9);d.text('Simulated weather service',14,12);d.setFont('helvetica','bold');d.setFontSize(13);d.text('PHILIPPINE CYCLONE DESK',14,18);d.text(`${kind.toUpperCase()} NO. ${no}${$('amend').checked?' (AMENDED)':''}`,14,28);d.text(`${cat} ${nm}`,14,34);d.setFont('helvetica','normal');d.setFontSize(9);d.text(`Issued at ${pht(S.time)}`,14,39);d.text(`Valid until the next bulletin at ${pht(S.time+108e5)}`,14,43);d.setTextColor(190,0,0);d.setFont('helvetica','bold');d.text('SIMULATION ONLY - NOT AN OFFICIAL PAGASA PRODUCT',196,12,{align:'right'});d.setTextColor(0)};
 const opt=(o)=>d.autoTable({theme:'grid',styles:{fontSize:8.5,textColor:0,lineColor:0,lineWidth:.2,valign:'middle'},headStyles:{fillColor:255,textColor:0,halign:'center'},margin:{left:14,right:14,top:48,bottom:32},didDrawPage:head,...o});
 const B=t=>({content:t,styles:{fontStyle:'bold'}});
 opt({startY:48,head:[[$('headline').value.toUpperCase()||`${cat.toUpperCase()} ${nm} ${s.wind>(s.hist.at(-2)??s.wind)?'INTENSIFIES':s.wind<(s.hist.at(-2)??s.wind)?'WEAKENS':'MAINTAINS STRENGTH'} ${near(s.lat,s.lng).toUpperCase()}`]]});
 const y=d.lastAutoTable.finalY;
 opt({startY:y,tableWidth:90,body:[[B('Location of Center')],[`${near(s.lat,s.lng)} (${s.lat.toFixed(1)}°N, ${s.lng.toFixed(1)}°E)`],[B('Intensity')],[`Maximum sustained winds of ${s.wind} km/h near the center, gustiness of up to ${Math.round(s.wind*1.35/5)*5} km/h, and central pressure of ${press(s.wind)} hPa`],[B('Present Movement')],[`${dir(s.dir)} at ${s.spd} km/h`],[B('Extent of Tropical Cyclone Winds')],[`Strong winds extend up to ${Math.round((40+(120+s.wind*1.4)*Math.max(0,1-39/s.wind))/10)*10} km from the center`]]});
 d.addImage(trackCanvas(s).toDataURL('image/png'),'PNG',106,y+1,90,75);
 opt({startY:Math.max(d.lastAutoTable.finalY,y+77),head:[[{content:'TRACK AND INTENSITY FORECAST',colSpan:7}],['Date and Time','Lat (°N)','Lon (°E)','Location','MSW (km/h)','Cat.','Movement']],body:[12,24,36,48,60,72].map(h=>{const[a,b]=ahead(s,h),[c,e]=ahead(s,h-3),w=future(s,h);return[`${h}-Hour: ${pht(S.time+h*36e5)}`,a.toFixed(1),b.toFixed(1),near(a,b)+(inPAR(a,b)?'':' (Outside PAR)'),w,['LPA','TD','TS','STS','TY','STY'][cls(w)[2]+(w>=185?0:0)],`${dir(Math.atan2((b-e)*Math.cos(a*Math.PI/180),a-c)*180/Math.PI)} ${s.spd}`]})});
 const all0=S.storms;S.storms=[s];const lv=levels('tcws');S.storms=all0;
 const HRS=[36,24,18,12,12],WIND=['Strong','Gale-force','Storm-force','Typhoon-force','Typhoon-force'],IMP=['Minimal to minor','Minor to moderate','Moderate to significant','Significant to severe','Extreme'],body=[];
 for(let v=5;v;v--){if(!lv.includes(v))continue;body.push([{content:`${v}\n${WIND[v-1]} winds within ${HRS[v-1]} hours`,rowSpan:2,styles:{halign:'center',fontStyle:'bold'}},...[0,1,2].map(i=>names(lv,v,m=>island(m)===i)||'-')],[{content:`Potential impacts of winds: ${IMP[v-1]} threat to life and property`,colSpan:3,styles:{halign:'center'}}])}
 body.push([{content:body.length?'Wind signals in other areas are lifted.':'No wind signal is in effect.',colSpan:4,styles:{halign:'center',fontStyle:'bold'}}]);
 d.addPage();opt({startY:48,head:[[{content:'TROPICAL CYCLONE WIND SIGNALS (TCWS) IN EFFECT',colSpan:4}],['TCWS No.','Luzon','Visayas','Mindanao']],body,columnStyles:{0:{cellWidth:24},1:{cellWidth:90}}});
 const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setFontSize(9);d.text(`Prepared by: ${$('prep').value}`,14,281);d.text(`Checked by: ${$('chk').value}`,196,281,{align:'right'});d.text(`Page ${i} of ${n}`,196,290,{align:'right'})}
 S.log.unshift(`${kind} No. ${no}, ${s.local}, ${pht(S.time)}`);d.save(`PCD-${s.local}-${no}.pdf`);render()}
const textPdf=$('bpdf').onclick;
$('bpdf').onclick=()=>$('btype').value==='auto'||/Cyclone (Bulletin|Advisory)$/.test($('btype').value)?tcb():textPdf();
const wsec=$('product').closest('section'),button=(parent,text,fn)=>parent.append(el('button',{textContent:text,onclick:fn}));
const current=()=>{const k=$('product').value,day=+$('day').value||0;return[k,levels(k,day),PRODUCTS[k].t+(PRODUCTS[k].days?` - Day ${day+1}`:'')]};
button(wsec,'Download PNG map',()=>{const[k,lv,t]=current();el('a',{href:mapCanvas(k,lv,t).toDataURL('image/png'),download:`PCD-${k}.png`}).click()});
button(wsec,'Download PDF',()=>{const[k,lv,t]=current(),d=new jspdf.jsPDF();const m=mapCanvas(k,lv,t),h=Math.min(145.5,194*m.height/m.width);d.addImage(m.toDataURL('image/jpeg',.9),'JPEG',8,8,h*m.width/m.height,h);
 const rows=PRODUCTS[k].l.map((l,i)=>[l,names(lv,i+1)]).filter(r=>r[1]).reverse();
 d.autoTable({startY:158,theme:'grid',head:[['Level','Affected cities and municipalities']],body:rows.length?rows:[['-','No areas under this warning.']],columnStyles:{0:{cellWidth:35,fontStyle:'bold'}},styles:{fontSize:8.5},didParseCell:x=>{const v=PRODUCTS[k].l.indexOf(x.cell.raw);if(x.section==='body'&&x.column.index===0&&v>=0)x.cell.styles.fillColor=PRODUCTS[k].c[v]}});d.save(`PCD-${k}.pdf`)});
const nsec=$('intls').closest('section');
button(nsec,'Export names to Excel',()=>{const[a,b]=official(S.year),loc=lines(S.names).length?lines(S.names):[...a,...b],intl=lines(S.intlNames),w=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(Array.from({length:Math.max(loc.length,intl.length)},(_,i)=>({Order:i+1,Local:loc[i]||'',International:intl[i]||''}))),'Names');
 XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(S.storms.map(s=>({ID:s.sid,Local:s.local,International:s.intl}))),'Active storms');XLSX.writeFile(w,`PCD-names-${S.year}.xlsx`)});
nsec.append(el('label',{textContent:'Import names from Excel'}));
nsec.append(el('input',{type:'file',accept:'.xlsx,.xls,.csv',onchange:async e=>{try{const w=XLSX.read(await e.target.files[0].arrayBuffer()),rows=n=>w.Sheets[n]?XLSX.utils.sheet_to_json(w.Sheets[n]):[],main=rows(w.SheetNames[0]),col=k=>main.map(r=>String(r[k]??'').trim()).filter(Boolean).join('\n');
 if(!col('Local')&&!col('International'))throw 0;if(col('Local'))S.names=col('Local');if(col('International'))S.intlNames=col('International');
 for(const r of rows('Active storms')){const s=S.storms.find(x=>x.sid===r.ID);if(s){s.local=String(r.Local||s.local);s.intl=String(r.International||'');s.pending=String(s.local).startsWith('LPA')}}render()}catch{alert('Use a sheet with Local or International column headings.')}e.target.value=''}}));
show('Operations');
