// Muhurta Chintamani scoring, bride rows and groom columns.
// https://thetelugucalendar.com/marriage-matching/method
function kootas(bride,groom) {
  const a=bride.nk,b=groom.nk,x=bride.s,y=groom.s;
  const varna=[2,1,0,3];
  const human=s=>[2,5,6].includes(s);
  const vashya=human(x)===human(y)?2:x===7||y===7?1:0.5;
  const tara=d=>[3,5,7].includes((28+d)%9)?0:1.5;
  const animal=[0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
  const yoni=[
    "42322333013221","24322333322220","33432313313031","22342211222202",
    "22224112210221","22321402212222","22211042222221","32312224303231",
    "03322223412223","12121120142122","32320223214222","23022222212423",
    "22302223222242","10121211322224"
  ];
  const friendship=[
    [5,5,5,4,5,0,0],[5,5,4,1,4,.5,.5],[5,4,5,.5,5,3,.5],
    [4,1,.5,5,.5,5,4],[5,4,5,.5,5,.5,3],[0,.5,3,5,.5,5,5],[0,.5,.5,4,3,5,5]
  ];
  const lord=s=>PK.indexOf(SIGL[s]);
  const gana=[0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0];
  const nadi=i=>[0,1,2,2,1,0][i%6];
  return [
    +(varna[y%4]>=varna[x%4]),vashya,tara(a-b)+tara(b-a),
    +yoni[animal[a]][animal[b]],friendship[lord(x)][lord(y)],
    [[6,5,1],[6,6,0],[0,0,6]][gana[a]][gana[b]],
    [1,4,5,7,8,11].includes((x-y+12)%12)?0:7,nadi(a)===nadi(b)?0:8
  ];
}

// Solve for the apparent solar horizon using the chart's tropical Sun.
function solarEvents(midnight,lat,lng) {
  function above(minutes) {
    const jd=(midnight+minutes*60000)/864e5+2440587.5;
    const d=jd-2451543.5, e=(23.4393-3.563e-7*d)*R, l=lon("Su",d)*R;
    const ra=Math.atan2(Math.sin(l)*Math.cos(e),Math.cos(l));
    const dec=Math.asin(Math.sin(l)*Math.sin(e));
    const h=nm(280.46061837+360.98564736629*(jd-2451545)+lng)*R-ra;
    return Math.sin(lat*R)*Math.sin(dec)+Math.cos(lat*R)*Math.cos(dec)*Math.cos(h)>Math.sin(-.833*R);
  }
  const events={};
  let up=above(0);
  for(let i=10;i<=1440;i+=10){
    if(above(i)===up) continue;
    let lo=i-10,hi=i;
    while(hi-lo>.01){
      const mid=(lo+hi)/2;
      if(above(mid)===up) lo=mid;
      else hi=mid;
    }
    events[up?"set":"rise"]=hi;
    up=!up;
  }
  return events;
}
function limbs(sun,moon) {
  const half=Math.floor(nm(moon-sun)/6), t=Math.floor(half/2);
  const yoga="Vishkambha Priti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhriti Shula Ganda Vriddhi Dhruva Vyaghata Harshana Vajra Siddhi Vyatipata Variyana Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Indra Vaidhriti".split(" ");
  const karana=half===0?"Kimstughna":half>=57?["Shakuni","Chatushpada","Naga"][half-57]:
    ["Bava","Balava","Kaulava","Taitila","Garaja","Vanija","Vishti"][(half-1)%7];
  return [(t<15?"Shukla ":"Krishna ")+(t===14?"Purnima":t===29?"Amavasya":TI[t%15]),
    NK[Math.floor(moon/(40/3))],yoga[Math.floor(nm(sun+moon)/(40/3))],karana];
}

function cards(items) {
  return items.map(([label,value])=>`<div class="c"><span class="hint">${label}</span><br><b>${value}</b></div>`).join("");
}
function dayPanel(title,items){
  return `<h2>${title}</h2><div class="cards">${cards(items)}</div>`;
}
// Find the first change in each of the four lunar elements after sunrise.
function transitionTimes(start,initial){
  const at=minutes=>{
    const jd=(start+minutes*60000)/864e5+2440587.5;
    const d=jd-2451543.5,ayan=lahiri(jd);
    return limbs(nm(lon("Su",d)-ayan),nm(lon("Mo",d)-ayan));
  };
  return initial.map((value,i)=>{
    let lo=0,hi=180;
    while(hi<=2160 && at(hi)[i]===value){lo=hi;hi+=180}
    if(hi>2160) return null;
    while(hi-lo>.1){
      const mid=(hi+lo)/2;
      if(at(mid)[i]===value)lo=mid;
      else hi=mid;
    }
    return {minutes:hi,next:at(hi)[i]};
  });
}
function daylightPeriods(rise,set,weekday,time){
  if(!(set>rise)) return "";
  const part=(set-rise)/8;
  const period=slots=>{
    const slot=slots[weekday];
    return time(rise+(slot-1)*part)+" – "+time(rise+slot*part);
  };
  return dayPanel("Traditional daylight periods",[
    ["Rahu Kalam",period([8,2,7,5,6,4,3])],
    ["Yamaganda",period([5,4,3,2,1,7,6])],
    ["Gulika Kalam",period([7,6,5,4,3,2,1])]
  ])+'<p class="hint">These windows divide the daylight hours into eight parts. Their order depends on the weekday.</p>';
}
function dailyReading(natal,transit,instant) {
  const tips=[
    "Set one priority before you start the day.","Choose your words carefully in a family conversation.",
    "Send a message you have been putting off.","Make a quiet space for rest at home.",
    "Give a creative idea twenty minutes.","Finish one small task before taking on another.",
    "Ask a partner what would help them today.","Revisit a shared commitment and clarify expectations.",
    "Explore a new subject or speak with a teacher.","Share a clear update on your work.",
    "Reconnect with a friend who shares your interests.","Protect a little time for quiet reflection."
  ];
  const moon=(transit.Mo.s-natal.g.Mo.s+12)%12;
  const sun=(transit.Su.s-natal.ls+12)%12;
  const areas=[
    ["Career","Su","Send a short progress note and ask for a specific decision.","Find a colleague who can help unblock a shared task.","Check the details of an unfinished assignment before starting another."],
    ["Relationships","Ve","Make time for an unhurried conversation.","Ask what kind of support your partner would welcome.","Pause before reading too much into a brief reply."],
    ["Money habits","Ju","Write down one goal you want your spending to reflect.","Talk through expectations around a shared expense.","Review recurring purchases and note which ones you still use."],
    ["Study and communication","Me","Explain a new idea in your own words.","Compare notes with someone who sees the problem differently.","Read a draft twice before sending it."],
    ["Home and family","Mo","Make space for a family activity you enjoy.","Invite someone at home to share a responsibility.","Give yourself a quiet moment before a difficult conversation."],
    ["Personal growth","Sa","Choose one habit you can repeat tomorrow.","Ask a trusted friend for feedback on a recent effort.","Simplify a routine that has become hard to maintain."]
  ];
  const reflections=areas.map(([name,key,express,connect,review])=>{
    const house=(transit.Mo.s-natal.g[key].s+12)%12+1;
    const tip=[1,3,5,9,10].includes(house)?express:[4,7,11].includes(house)?connect:review;
    return `<article class="c"><b>${name}</b><p>${tip}</p><span class="hint">Moon from natal ${PLN[key]} · H${house}</span></article>`;
  });
  const {cur,ant}=dasha(natal,instant);
  const timing=cur && instant>=natal.ms ? dayPanel("Planetary periods",[
    ["Mahadasha",PLN[cur.k]],["Antardasha",ant?PLN[ant.k]:"—"],
    ["Subperiod ends (UTC)",ant?fmtD(ant.b):"—"]
  ]):"";
  return dayPanel("Sky at sunrise",[
    ["Birth Moon sign",SG[natal.g.Mo.s]],["Transit Moon",SG[transit.Mo.s]],["Transit Sun",SG[transit.Su.s]]
  ])+`<p><b>Moon from birth Moon · H${moon+1}</b><br>${tips[moon]}</p>
  <p><b>Sun from ascendant · H${sun+1}</b><br>${sun===moon?HT[sun]:tips[sun]}</p>
  <h2>Focus for the day</h2>
  <p class="hint">Each reflection uses the Moon’s position counted from a planet in your birth chart. H means house.</p>
  <div class="cards reflections">${reflections.join("")}</div>${timing}`;
}

function refreshDay(){
  const form=$("day-form");
  $("almanac").replaceChildren();
  $("forecast").replaceChildren();
  $("day-summary").textContent=[$("day-date").value,$("day-pl").value].join(" · ");
  if(!form.checkValidity()){
    $("almanac").textContent=$("forecast").textContent="Choose a date and city or complete the coordinates and UTC offset.";
    return;
  }
  const [y,m,d]=$("day-date").value.split("-").map(Number);
  const lat=+$("day-la").value,lng=+$("day-lo").value,tz=+$("day-tz").value;
  const local=Date.UTC(y,m-1,d);
  const {rise,set}=solarEvents(local-tz*36e5,lat,lng);
  if(rise===undefined){
    $("almanac").textContent=$("forecast").textContent="No sunrise found for this location and date.";
    return;
  }
  const time=min=>min===undefined?"—":new Date(Math.round(min)*60000).toISOString().slice(11,16);
  const {g}=calc(y,m,d,0,0,tz-rise/60,lat,lng);
  const weekday=new Date(local).getUTCDay();
  const instant=local-tz*36e5+rise*60000;
  const initial=limbs(g.Su.l,g.Mo.l);
  const changes=transitionTimes(instant,initial);
  const phase=nm(g.Mo.l-g.Su.l);
  const lunar=initial.map((value,i)=>{
    const label=["Tithi","Nakshatra","Yoga","Karana"][i];
    const change=changes[i];
    if(!change) return [label,value];
    const minute=rise+change.minutes;
    const days=Math.floor(Math.round(minute)/1440);
    return [label,value+`<span class="change">Until ${time(minute)}${days?" (+"+days+"d)":""}<br>Next · ${change.next}</span>`];
  });
  $("almanac").innerHTML=dayPanel("Sun and Moon",[
    ["Vara (weekday)",VA[weekday]],["Sunrise",time(rise)],["Sunset",time(set)],
    ["Moon sign",SG[g.Mo.s]],["Paksha",phase<180?"Shukla":"Krishna"],
    ["Moon illumination",Math.round(50*(1-Math.cos(phase*R)))+"%"]
  ])+dayPanel("At sunrise and next change",lunar)+
    '<p class="hint">+1d means the following local day. Transition times are approximate.</p>'+
    daylightPeriods(rise,set,weekday,time);
  if(C) $("forecast").innerHTML=dailyReading(C,g,instant);
}
function today(){
  $("day-date").value=new Date(Date.now()+Number($("day-tz").value)*36e5).toISOString().slice(0,10);
  refreshDay();
}
function bindCity(prefix){
  const field=$(prefix+"pl");
  let filled=false;
  field.addEventListener("input",()=>{
    const city=CITY.find(c=>c.n.toLowerCase()===field.value.trim().toLowerCase());
    if(city||filled) for(const key of ["la","lo","tz"]) $(prefix+key).value=city?city[key]:"";
    filled=!!city;
  });
}
function matchCharts(){
  const [y,m,d]=$("other-date").value.split("-").map(Number);
  const [h,min]=$("other-time").value.split(":").map(Number);
  const partner=calc(y,m,d,h,min,+$("other-tz").value,+$("other-la").value,+$("other-lo").value);
  const pair=$("role").value==="bride"?[C,partner]:[partner,C];
  const moons=pair.map(c=>c.g.Mo);
  const scores=kootas(...moons);
  const names=["Varna","Vashya","Tara","Yoni","Graha Maitri","Gana","Bhakoot","Nadi"];
  const total=scores.reduce((sum,v)=>sum+v,0);
  $("match-result").innerHTML=`<h3>Ashtakoota · ${total} / 36</h3>
    <meter min="0" max="36" value="${total}" aria-label="Ashtakoota"></meter>`+
    cards(moons.map((p,i)=>[i?"Groom":"Bride",SG[p.s]+" · "+NK[p.nk]]))+
    '<div class="scores">'+scores.map((v,i)=>`<div><span>${names[i]}</span><b>${v} / ${i+1}</b></div>`).join("")+'</div>';
}
for(const prefix of ["","other-","day-"]){
  bindCity(prefix);
  for(const [key,limit] of [["la",90],["lo",180],["tz",14]]){
    const input=$(prefix+key);
    input.min=key==="tz"?-12:-limit;
    input.max=limit;
  }
}
$("day-form").addEventListener("input",refreshDay);
$("day-form").onsubmit=e=>{e.preventDefault();refreshDay()};
$("today").onclick=today;
$("day-pl").dispatchEvent(new Event("input",{bubbles:true}));
today();
$("pair").oninput=()=>$("match-result").replaceChildren();
$("pair").onsubmit=e=>{e.preventDefault();if(C) matchCharts()};
$("f").addEventListener("input",()=>{
  if(!C) return;
  C=null;
  SEL=-1;
  $("yg").replaceChildren();
  syncChartLinks();
  resetAIReading();
  $("out").style.display="none";
  $("pair").hidden=true;
  $("match-result").replaceChildren();
  refreshDay();
  draw();
});
function chartReady(){
  syncChartLinks();
  $("pair").hidden=false;
  $("match-result").replaceChildren();
  refreshDay();
}
