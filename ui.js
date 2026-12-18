tiles.remove();map.createPane('land').style.zIndex=250;
const landLayer=L.geoJSON({type:'MultiPolygon',coordinates:[...LAND,...MUNIS.flatMap(m=>m[5].map(r=>[r]))]},{pane:'land',renderer:L.canvas({pane:'land'}),interactive:false,style:{color:'#6b7787',weight:.5,fillColor:'#aab1ba',fillOpacity:1}}).addTo(map);
L.control.layers(null,{'Built-in land map':landLayer,'OpenStreetMap (needs web hosting)':tiles},{position:'topleft'}).addTo(map);
$('ph').addEventListener('click',()=>tiles.remove());
$('list').addEventListener('change',()=>window.coneId=+$('list').value,true);
const body=document.body,drawer=document.querySelector('aside');
const pill=el('div',{id:'pill'}),bar=el('div',{id:'bar'}),ctl=el('div',{id:'ctl'}),toast=el('div',{id:'toast'});
const undoStack=[];
const baseAdvance=advance;
advance=()=>{undoStack.push(JSON.stringify(S));if(undoStack.length>40)undoStack.shift();baseAdvance()};
const back=el('button',{textContent:'⏪',title:'Step back',onclick:()=>{stop();const p=undoStack.pop();if(p){S=JSON.parse(p);render()}}});
$('step').textContent='⏭';$('step').title='Advance 3 hours';
const home=el('button',{textContent:'☰ Menu',onclick:()=>{stop();openFront()}});
ctl.append($('clock'),back,$('endless'),$('step'),$('speed'),$('add'));
toast.append($('hint'));
let openTab='';
nav.addEventListener('click',e=>{const t=e.target.textContent;openTab=openTab===t?'':t;drawer.classList.toggle('open',!!openTab)});
bar.append(home,ctl,nav);body.append(pill,bar,toast);
map.on('click',()=>{if(window.coneId){window.coneId=null;render()}});
const ace=h=>h.reduce((t,w,i)=>i%2||w<63?t:t+(w/1.852)**2/1e4,0);
const front=el('div',{id:'front'});body.append(front);
const slotsNow=()=>{try{return JSON.parse(localStorage.getItem('phcd-slots'))||{}}catch{return{}}};
const enter=()=>{front.hidden=true;map.invalidateSize();render()};
function openFront(){front.hidden=false;
 front.innerHTML='<div class="card"><h1>Philippine Cyclone Desk</h1><p>Fictional tropical cyclone simulator. Not a PAGASA product.</p><button id="cont">Continue current season</button><p><input id="fyear" type="number" value="2026"> <button id="fnew">New season</button></p><h2>Saved seasons</h2><div id="saves"></div><button id="fsave">Save current season</button></div>';
 $('cont').onclick=enter;
 $('fnew').onclick=()=>{const y=+$('fyear').value||2026;if((S.storms.length||S.archive?.length)&&!confirm('Replace the current season? Save it first to keep it.'))return;const keep={names:S.names,intlNames:S.intlNames,retired:S.retired};S={...fresh(),...keep,year:y,time:Date.UTC(y,0,1)-288e5};undoStack.length=0;enter()};
 $('fsave').onclick=()=>{const l=slotsNow();l[`${S.year} season, ${pht(S.time)}`]=S;try{localStorage.setItem('phcd-slots',JSON.stringify(l))}catch{alert('Browser storage is full.')}openFront()};
 const l=slotsNow();for(const k of Object.keys(l)){const row=el('div',{className:'save'});row.append(el('button',{textContent:k,onclick:()=>{S=l[k];undoStack.length=0;enter()}}),el('button',{textContent:'Delete',onclick:()=>{if(!confirm('Delete this save?'))return;delete l[k];localStorage.setItem('phcd-slots',JSON.stringify(l));openFront()}}));$('saves').append(row)}
 if(!Object.keys(l).length)$('saves').textContent='No saved seasons yet.'}
const beforeUI=render;
render=()=>{beforeUI();
 for(const s of S.storms)if(S.seen[s.id])S.seen[s.id].ace=ace(s.hist);
 const t=all(S);
 pill.textContent=`Western Pacific ${S.year}  |  ${t.filter(x=>!String(x.local).startsWith('LPA')).length} named  |  ${t.filter(x=>x.peak>=118).length} typhoons  |  ${t.filter(x=>x.peak>=185).length} super  |  ${t.reduce((a,x)=>a+(x.ace||0),0).toFixed(1)} ACE`};
$('bpdf').onclick=()=>{let x=$('btext').value;if(!x.startsWith('FICTIONAL'))x=compose();if(!x||!window.jspdf)return;
 const lines=x.split('\n').slice(2),title=lines[0],s=cur();
 const d=new jspdf.jsPDF();let y=0;
 const page=()=>{d.setFillColor(11,55,110);d.rect(0,0,210,24,'F');d.setTextColor(255);d.setFont('helvetica','bold');d.setFontSize(14);d.text('PHILIPPINE CYCLONE DESK',105,10,{align:'center'});d.setFontSize(9);d.text('Weather Forecasting Section (simulated)',105,16,{align:'center'});d.setTextColor(190,0,0);d.text('SIMULATION ONLY - NOT AN OFFICIAL PAGASA PRODUCT',105,29,{align:'center'});d.setTextColor(0);y=37};
 const put=(text,{size=10,bold=false,fill,center}={})=>{d.setFontSize(size);d.setFont('helvetica',bold?'bold':'normal');for(const row of d.splitTextToSize(text,176)){if(y>282){d.addPage();page();d.setFontSize(size);d.setFont('helvetica',bold?'bold':'normal')}if(fill){d.setFillColor(...fill);d.rect(15,y-4.5,180,6.5,'F')}d.text(row,center?105:17,y,center?{align:'center'}:undefined);y+=size*.52}};
 page();put(title,{size:14,bold:true,center:true});
 const SIG={'Signal 1':[150,215,240],'Signal 2':[255,235,110],'Signal 3':[255,190,120],'Signal 4':[255,140,140],'Signal 5':[220,150,225]};
 for(const line of lines.slice(1)){const l=line.trimEnd();if(!l){y+=3;continue}
  if(SIG[l])put('Wind Signal No. '+l.slice(-1),{bold:true,fill:SIG[l]});
  else if(/^[A-Z0-9 \-]{8,}$/.test(l)){y+=2;put(l,{bold:true,fill:[215,225,238]})}
  else put(l.trim())}
 const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setFontSize(8);d.text(`Page ${i} of ${n}`,195,292,{align:'right'})}
 const head=lines.slice(0,2).join(', ');
 if(s&&x.includes(s.local)){S.count||={};S.count[s.id]=(S.count[s.id]||0)+1}
 S.bulls=[{t:head,x},...(S.bulls||[])].slice(0,20);S.log.unshift(`${head}, ${pht(S.time)}`);
 d.save(`PCD-bulletin-${S.log.length}.pdf`);$('btext').value='';render()};
try{render()}catch(e){};openFront();
new ResizeObserver(()=>{body.style.setProperty('--bar',bar.offsetHeight+'px');map.invalidateSize()}).observe(bar);
let toastTimer;const showToast=()=>{toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,5000)};
new MutationObserver(showToast).observe($('hint'),{childList:true});showToast();
