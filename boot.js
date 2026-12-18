(function(){
 const bar=document.createElement('div');bar.style.cssText='position:fixed;z-index:9999;left:12px;right:12px;top:12px;background:#7a1020;color:#fff;padding:10px 14px;border-radius:10px;display:none';
 bar.innerHTML='<b>Something went wrong while loading.</b> <span id="errmsg"></span> <button id="errreset">Clear saved data and reload</button>';document.body.append(bar);
 document.getElementById('errreset').onclick=()=>{if(confirm('This deletes the current season and all saved seasons in this browser. Continue?')){localStorage.clear();location.reload()}};
 const show=m=>{bar.style.display='block';document.getElementById('errmsg').textContent=String(m).slice(0,160)};
 window.addEventListener('error',e=>show(e.message));
 try{render()}catch(e){console.error(e);show(e.message)}
 if(!front.children.length)try{openFront()}catch(e){show(e.message)}
})();
