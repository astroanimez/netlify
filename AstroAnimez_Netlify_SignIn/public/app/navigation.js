const mainLinks=[...document.querySelectorAll("#primary a")];
const reportLinks=[...document.querySelectorAll(".report-tabs a")];
const panels=[...document.querySelectorAll("[data-panel]")];
const chartLink=document.querySelector('#primary a[href="#chart"]');
const destinations=["horoscope","patterns","matching"];
const menu=$("menu");
let afterChart="report";

function syncChartLinks(){
  chartLink.setAttribute("href",C?"#report":"#chart");
  $("start").setAttribute("href",chartLink.hash);
  $("start").textContent=C?"View my chart":"Create my chart";
}
function toggleMenu(open){
  menu.setAttribute("aria-expanded",String(open));
  $("primary").classList.toggle("open",open);
}
function markCurrent(links,hash){
  for(const link of links){
    if(link.hash===hash) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
}
function navigate(){
  toggleMenu(false);
  const [key,next]=location.hash.slice(1).split("/");
  const panel=panels.some(p=>p.dataset.panel===key)?key:null;
  const page=panel?"report":["home","chart","contact","daily",...destinations].includes(key)?key:"home";
  afterChart=page==="chart"&&[...destinations,...panels.map(p=>p.dataset.panel)].includes(next)?next:"report";
  const needsChart=!C&&(panel||destinations.includes(page));
  const view=$(needsChart?"setup":page);
  if(needsChart){
    $("setup-link").hash="chart/"+key;
    view.querySelector("h1").textContent=$(page).querySelector("h1").textContent;
  }
  document.querySelectorAll("main>section").forEach(s=>s.hidden=s!==view);
  panels.forEach(p=>p.hidden=p.dataset.panel!==panel);
  markCurrent(mainLinks,panel||page==="chart"?chartLink.hash:"#"+page);
  markCurrent(reportLinks,"#"+panel);
  const title=view.querySelector("h1");
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  window.scrollTo(0,0);
  updateLanguage();
  document.title=title.textContent+" | AstroAnimez";
}
menu.onclick=()=>toggleMenu(menu.getAttribute("aria-expanded")!=="true");
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("click",event=>{
  if(!event.target.closest("header")) toggleMenu(false);
  const link=event.target.closest('a[href^="#"]');
  if(link&&link.hash===location.hash){
    event.preventDefault();
    navigate();
  }
});
window.addEventListener("hashchange",navigate);
$("lang").addEventListener("click",()=>{
  document.title=document.querySelector("main>section:not([hidden]) h1").textContent+" | AstroAnimez";
});
navigate();
