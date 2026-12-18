const SETS=[
['Auring Bising Chico Dante Elias Fabian Gorio Huaning Isang Jacinto Kiko Lannie Magyawan Nilad Omar Paolo Quedan Ramil Salome Tala Urbano Verbena Wilma Yasmin Zoraida','Alamid Bruno Conching Dolor Ernie Florante Gerardo Hernan Isko Jerome'],
['Ada Basyang Caloy Domeng Ester Francisco Gardo Henry Inday Josie Kiyapo Luis Maymay Neneng Obet Pilandok Queenie Rosal Samuel Tomas Umberto Venus Waldo Yayang Zeny','Agila Bagwis Chito Diego Elena Felino Gunding Harriet Indang Jessa'],
['Amang Betty Chedeng Dodong Emil Falcon Gavino Hanna Ineng Jenny Kabayan Liwayway Marilyn Nimfa Onyok Perla Quiel Ramon Sarah Tamaraw Ugong Viring Weng Yoyoy Zigzag','Abe Berto Charo Dado Estoy Felion Gening Herman Irma Jaime'],
['Amuyao Butchoy Carina Dindo Edring Ferdie Gener Helen Igme Josefa Kidul Lekep Marce Nanolay Onos Puwok Querubin Romina Siony Tonyo Upang Vicky Warren Yoyong Zosimo','Alakdan Baldo Clara Dencio Estong Felipe Gomer Heling Ismael Julio']];
const official=y=>{const i=(((y-2025)%4)+4)%4;let[a,b]=SETS[i];
 if(y===2025)a='Auring Bising Crising Dante Emong Fabian Gorio Huaning Isang Jacinto Kiko Lannie Mirasol Nando Opong Paolo Quedan Ramil Salome Tino Uwan Verbena Wilma Yasmin Zoraida';
 return[a.split(' '),b.split(' ')]};
const lines=t=>(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const seasonNames=()=>{const own=lines(S.names),[a,b]=official(S.year);return(own.length?own:[...a,...b]).map(n=>S.replace?.[n]||n).filter(n=>!S.retired.includes(n))};
panel('PAGASA season names','<p id="rule">A local name is given when a system reaches tropical depression strength inside PAR.</p><ol id="official" style="columns:2"></ol><p id="aux"></p><label>International names, one per line, used in order at tropical storm strength<textarea id="intls" rows="3" style="width:100%"></textarea></label>');
$('names').placeholder='Leave blank to use the PAGASA list for the season year';
const namedCreate=create;
create=(a,b)=>{namedCreate(a,b);const s=S.storms.at(-1);s.local='LPA '+s.sid;s.pending=true};
$('local').addEventListener('change',()=>{const s=cur();if(s)s.pending=false},true);
const beforeNames=render;
render=()=>{init();
 for(const s of S.storms){
  if(s.pending&&s.wind>=39&&inPAR(s.lat,s.lng)){const list=seasonNames();S.nameCount||=0;s.local=list[S.nameCount]||'Unnamed '+(S.nameCount+1);S.nameCount++;s.pending=false}
  const own=lines(S.intlNames),intl=own.length?own:'Damrey Haikui Kirogi Yun-yeung Koinu Bolaven Sanba Jelawat Ewiniar Maliksi Gaemi Prapiroon Maria Son-Tinh Ampil Wukong Jongdari Shanshan Yagi Leepi Bebinca Pulasan Soulik Cimaron Jebi'.split(' ');if(!s.intl&&s.wind>=62&&(S.intlCount||0)<intl.length){s.intl=intl[S.intlCount||0];S.intlCount=(S.intlCount||0)+1}}
 beforeNames();
 const[a,b]=official(S.year),used=new Set([...S.archive,...Object.values(S.seen)].map(x=>x.local));
 $('official').replaceChildren(...a.map(n=>el('li',{textContent:n+(S.retired.includes(n)?' (retired)':used.has(n)?' (used)':'')})));
 $('aux').textContent=`${S.year} auxiliary names: ${b.join(', ')}`;
 $('intls').value=S.intlNames||''};
$('intls').onchange=()=>{S.intlNames=$('intls').value;render()};
try{render()}catch(e){}
