const $=id=>document.getElementById(id);
let projects=[], selected=null, favourites=new Set(JSON.parse(localStorage.getItem("recycle-favs")||"[]")), favMode=false;
const enc=s=>encodeURIComponent(s);
function saveFavs(){localStorage.setItem("recycle-favs",JSON.stringify([...favourites]));$("saved").textContent=favourites.size;}
function googleLink(p){return "https://www.google.com/search?q="+enc(p.design+" "+p.source+" recycled electronics project tutorial");}
function githubLink(p){return "https://github.com/search?q="+enc(p.design+" "+p.source+" ESP32 OR Pico")+"&type=repositories";}
function instructablesLink(p){return "https://www.instructables.com/search/?q="+enc(p.design+" recycled electronics");}
function render(){
 const q=$("search").value.toLowerCase().trim(), src=$("source").value, diff=$("difficulty").value;
 const items=projects.filter(p=>(!q||[p.name,p.source,p.parts,p.use,p.board].join(" ").toLowerCase().includes(q))&&(!src||p.source===src)&&(!diff||p.difficulty===diff)&&(!favMode||favourites.has(p.id)));
 $("results").innerHTML="";
 $("shown").textContent=items.length;
 if(!items.length){$("results").innerHTML='<div class="empty">No matching projects. Try a different search.</div>';return;}
 items.forEach(p=>{
  const b=document.createElement("button");b.className="project"+(selected?.id===p.id?" active":"");
  b.innerHTML=`<strong>${p.id.toString().padStart(4,"0")} · ${p.name}</strong><small>${p.source} · ${p.difficulty}<br>${p.parts}</small>`;
  b.addEventListener("click",()=>{selected=p;render();showDetail(p);});
  $("results").appendChild(b);
 });
}
function showDetail(p){
 const fav=favourites.has(p.id);
 $("detail").innerHTML=`
 <button class="fav" id="favBtn">${fav?"★ Saved":"☆ Save"}</button>
 <h2>${p.name}</h2><span class="tag">#${p.id}</span><span class="tag">${p.difficulty}</span><span class="tag">${p.board}</span>
 <h3>OBJECT TO RECYCLE</h3><p>${p.source}</p>
 <h3>POSSIBLE RECOVERED PARTS</h3><p>${p.parts}</p>
 <h3>PROJECT IDEA</h3><p>${p.use}. Project concept: ${p.design.toLowerCase()} using a ${p.enclosure}.</p>
 <h3>BUILD OUTLINE</h3><ol>
 <li>Identify the exact part and check its label, voltage and condition.</li>
 <li>Find a datasheet or guide for that exact component before wiring it.</li>
 <li>Plan a low-voltage circuit. Add a suitable driver or resistor where required.</li>
 <li>Use ${p.enclosure} as a non-electrical enclosure or display stand.</li>
 <li>Test with a suitable, current-limited low-voltage supply and adult supervision.</li>
 <li>If using a controller, confirm its voltage and pin compatibility first.</li></ol>
 <h3>ONLINE RESEARCH LINKS</h3>
 <div class="actions"><a target="_blank" rel="noopener" href="${googleLink(p)}">Google tutorials ↗</a><a target="_blank" rel="noopener" href="${githubLink(p)}">GitHub code ↗</a><a target="_blank" rel="noopener" href="${instructablesLink(p)}">Instructables ↗</a></div>
 <p style="font-size:11px;color:#a7b7cc;margin-top:14px">These are generated project concepts. Search results are not verified build instructions; confirm that any tutorial matches your exact component.</p>`;
 $("favBtn").onclick=()=>{if(favourites.has(p.id))favourites.delete(p.id);else favourites.add(p.id);saveFavs();showDetail(p);render();};
}
async function start(){
 try{const r=await fetch("projects.json");projects=await r.json();}
 catch(e){$("detail").innerHTML="<p>Project database could not load. Open this app through its hosted PWA address once, or keep projects.json beside index.html.</p>";return;}
 $("total").textContent=projects.length;$("source").innerHTML='<option value="">All source objects</option>'+[...new Set(projects.map(p=>p.source))].map(s=>`<option>${s}</option>`).join("");
 saveFavs();render();
}
$("search").addEventListener("input",render);$("source").addEventListener("change",render);$("difficulty").addEventListener("change",render);
$("favsOnly").onclick=()=>{favMode=!favMode;$("favsOnly").textContent=favMode?"★ All projects":"★ Favourites";render();};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
start();