const P=[...window.PROJECTS].sort((a,b)=>b.year-a.year);
const $=s=>document.querySelector(s);
let cat="Все",q="";
const cats=["Все",...new Set(P.map(p=>p.category))];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function stats(){
  const years=P.map(p=>p.year),tech=new Set(P.flatMap(p=>p.tags));
  $("#stats").innerHTML=[[P.length,"проектов"],[Math.min(...years)+"–"+Math.max(...years),"период"],[tech.size,"технологий"]].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join("");
}
function filters(){
  $("#filters").innerHTML=cats.map(c=>`<button class="chip${c===cat?" on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
}
function render(){
  const list=P.filter(p=>(cat==="Все"||p.category===cat)&&(p.title+p.summary+p.tags.join(" ")).toLowerCase().includes(q));
  let y=null,h="";
  list.forEach(p=>{
    if(p.year!==y){y=p.year;h+=`<div class="year">${y}</div>`}
    h+=`<div class="card" data-i="${P.indexOf(p)}"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div></div>`;
  });
  $("#timeline").innerHTML=h||"<p class='year'>Ничего не найдено</p>";
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
  document.querySelectorAll(".card").forEach(c=>io.observe(c));
}
$("#filters").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;cat=b.dataset.c;filters();render()};
$("#search").oninput=e=>{q=e.target.value.toLowerCase();render()};
$("#timeline").onclick=e=>{
  const c=e.target.closest(".card");if(!c)return;const p=P[c.dataset.i];
  $("#modal-body").innerHTML=`<h2>${esc(p.title)}</h2><p>${esc(p.year)} · ${esc(p.category)}</p><p>${esc(p.details)}</p><div class="tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>${p.link?`<p><a href="${esc(p.link)}" target="_blank" rel="noopener">Открыть →</a></p>`:""}`;
  $("#modal").showModal();
};
$("#close").onclick=()=>$("#modal").close();
$("#modal").onclick=e=>{if(e.target.id==="modal")e.target.close()};
$("#theme").onclick=()=>{const r=document.documentElement;const t=r.dataset.theme==="light"?"dark":"light";r.dataset.theme=t;try{localStorage.theme=t}catch{}};
try{if(localStorage.theme)document.documentElement.dataset.theme=localStorage.theme}catch{}
$("#year").textContent=new Date().getFullYear();
stats();filters();render();
