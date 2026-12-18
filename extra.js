const frontBase=openFront;
openFront=()=>{frontBase();
 const box=el('details',{innerHTML:'<summary>Season setup</summary><label>Mode<select id="smode"><option value="normal">Normal season</option><option value="endless">Endless</option><option value="overlord">Overlord</option></select></label><label>ENSO (-2.5 La Niña to 2.5 El Niño)<input id="senso" type="number" step="0.1" min="-2.5" max="2.5" value="0"></label><label>Ocean warmth anomaly °C<input id="ssst" type="number" step="0.1" min="-3" max="3" value="0"></label><label>Extra wind shear (knots)<input id="sshear" type="number" min="-8" max="20" value="0"></label><label>Mid-level humidity %<input id="srh" type="number" min="40" max="90" value="70"></label><label>Seed<input id="sseed" type="number" value="2026"></label><p>The model produces about 30 disturbances in a full year, not all of which develop.</p>'});
 $('fnew').parentElement.after(box);
 const start=$('fnew').onclick;
 $('fnew').onclick=()=>{const v=id=>+$(id).value||0,set={mode:$('smode').value,env:{sst:v('ssst'),shear:v('sshear'),rh:v('srh')||70,enso:v('senso'),var:1},seed:v('sseed'),rng:v('sseed')},before=S;start();if(S!==before){Object.assign(S,set);window.coneId=null;render()}}};
panel('Warning history','<ul id="whist"></ul><button id="whcsv">Export history CSV</button>');
panel('Season summary','<button id="copysum">Copy summary</button><textarea id="sumtext" rows="8" style="width:100%" readonly></textarea>');
TABS.Archives.push('Warning history','Season summary');
const summary=()=>{const l=all(S);return`${S.year} simulated Philippine cyclone season (fictional)\nSystems: ${l.length}; typhoon or stronger: ${l.filter(t=>t.peak>=118).length}; super typhoons: ${l.filter(t=>t.peak>=185).length}\n`+l.map(t=>`${t.local}${t.intl?' ('+t.intl+')':''}: ${cls(t.peak)[0]}, ${t.peak} km/h`).join('\n')};
$('copysum').onclick=async()=>{try{await navigator.clipboard.writeText($('sumtext').value)}catch{$('sumtext').select();document.execCommand('copy')}$('hint').textContent='Summary copied.'};
$('whcsv').onclick=()=>csv('warning-history.csv',[['Time','Province','Change'],...(S.whist||[])]);
const beforeExtra=render;
render=()=>{beforeExtra();
 if(S.whT!==S.time||!S.wprov){const now={};levels('tcws').forEach((v,i)=>{const p=MUNIS[i][1];if(v>(now[p]||0))now[p]=v});const old=S.wprov||{};S.whist||=[];
  for(const p of new Set([...Object.keys(old),...Object.keys(now)]))if(old[p]!==now[p])S.whist.unshift([pht(S.time),p,now[p]?`Signal ${now[p]}${old[p]?' (was '+old[p]+')':' raised'}`:'Signals lifted']);
  S.whist=S.whist.slice(0,300);S.wprov=now;S.whT=S.time}
 $('whist').replaceChildren(...(S.whist||[]).slice(0,40).map(r=>el('li',{textContent:r.join(' | ')})));
 $('sumtext').value=summary()};
L.Control.Home=L.Control.extend({onAdd(){const b=el('button',{textContent:'⌂',title:'Reset view'});b.style.cssText='width:34px;height:34px;margin:0';L.DomEvent.disableClickPropagation(b);b.onclick=()=>map.setView([15,126],5);return b}});
new L.Control.Home({position:'topleft'}).addTo(map);
show('Operations');try{render()}catch(e){};try{openFront()}catch(e){}
map.createPane('borders').style.zIndex=360;map.getPane('borders').style.pointerEvents='none';
L.polyline(PROVLINES.map(r=>r.map(([a,b])=>[b,a])),{pane:'borders',renderer:L.canvas({pane:'borders'}),color:'#26313f',weight:1,interactive:false}).addTo(map);
map.attributionControl.addAttribution('Boundaries: NAMRIA/PSA via OCHA (CC BY-IGO), PSGC 3Q 2026');
