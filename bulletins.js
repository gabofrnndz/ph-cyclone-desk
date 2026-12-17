panel('Bulletin centre','<label>Type<select id="btype"><option value="auto">Automatic</option><option>Tropical Cyclone Bulletin</option><option>Tropical Cyclone Advisory</option><option>Final Tropical Cyclone Bulletin</option></select></label><button id="issuebtn">Preview bulletin</button><textarea id="btext" rows="14" style="width:100%"></textarea><button id="bpdf">Issue and download PDF</button><select id="bpast"></select>');
const inPAR=(a,b)=>a>=5&&a<=25&&b<=135&&b>=(a<=15?115:a<=21?115+(a-15)*5/6:120);
function areas(k){const g={};MUNIS.forEach((m,i)=>{const v=S.ov?.[k]?.[i]??level(k,m,0);if(v)((g[v]||={})[m[1]]||=[]).push(m[0])});
 return Object.keys(g).sort((a,b)=>b-a).map(v=>`${PRODUCTS[k].l[v-1]}\n`+Object.entries(g[v]).map(([p,l])=>`  ${p}: ${l.length>8?l.length+' cities and municipalities':l.join(', ')}`).join('\n')).join('\n')||'None.'}
function compose(){const s=cur();if(!s)return'';
 const type=$('btype').value==='auto'||!$('btype').value?`Tropical Cyclone ${inPAR(s.lat,s.lng)?'Bulletin':'Advisory'}`:$('btype').value;
 const no=(S.count?.[s.id]||0)+1,all=S.storms;S.storms=[s];
 const tcws=areas('tcws'),rain=areas('wa'),surge=areas('surge'),fc=[24,48,72,96,120].map(h=>{const[a,b]=ahead(s,h);return`  +${h} h: ${a.toFixed(1)} N, ${b.toFixed(1)} E`}).join('\n');
 S.storms=all;
 return`FICTIONAL SIMULATION - NOT AN OFFICIAL WARNING

${type.toUpperCase()} NO. ${no}
${cls(s.wind)[0]} ${s.local}${s.intl?' ('+s.intl+')':''}
Issued: ${pht(S.time)}

LOCATION: ${s.lat.toFixed(1)} N, ${s.lng.toFixed(1)} E (${inPAR(s.lat,s.lng)?'inside':'outside'} PAR)
INTENSITY: ${s.wind} km/h maximum winds, ${press(s.wind)} hPa
MOVEMENT: ${s.dir} degrees at ${s.spd} km/h

FORECAST POSITIONS
${fc}

TROPICAL CYCLONE WIND SIGNALS
${tcws}

24-HOUR RAINFALL
${rain}

STORM SURGE
${surge}`}
const past=()=>{$('bpast').replaceChildren(new Option('Past bulletins',''),...(S.bulls||[]).map((b,i)=>new Option(b.t,i)))};
$('issuebtn').onclick=()=>{$('btext').value=compose()||'Select a cyclone first.'};
$('bpast').onchange=()=>{const b=S.bulls?.[$('bpast').value];if(b)$('btext').value=b.x};
$('bpdf').onclick=()=>{const s=cur();let x=$('btext').value;if(!x.startsWith('FICTIONAL'))x=compose();if(!x)return;
 const heading=x.split('\n').slice(2,4).join(', ');
 if(s&&x.includes(s.local)){S.count||={};S.count[s.id]=(S.count[s.id]||0)+1}
 S.bulls=[{t:heading,x},...(S.bulls||[])].slice(0,20);S.log.unshift(`${heading}, ${pht(S.time)}`);
 if(window.jspdf){const d=new jspdf.jsPDF();d.setFontSize(10);let y=15;for(const line of d.splitTextToSize(x,180)){if(y>285){d.addPage();y=15}d.text(line,15,y);y+=5}d.save(`bulletin-${S.log.length}.pdf`)}
 $('btext').value='';render();past()};
$('pdf').onclick=()=>{$('btext').value=compose();$('btext').scrollIntoView()};
$('pdf').textContent='Prepare bulletin';
past();
