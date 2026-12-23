function renderDashboard(result,language){
  const te=language==="te";
  const labels={
    career:te?"వృత్తి":"Career",
    marriage:te?"వివాహం":"Marriage",
    wealth:te?"సంపద":"Wealth",
    education:te?"విద్య":"Education",
    family:te?"కుటుంబం":"Family",
    personalGrowth:te?"వ్యక్తిగత వికాసం":"Personal growth"
  };
  const root=$("air");
  root.replaceChildren();
  const add=(parent,tag,text,cls)=>{
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    el.textContent=text;
    parent.append(el);
    return el;
  };
  const valid=Object.keys(labels).every(key=>{
    const item=result.scores?.[key];
    return Number.isInteger(item?.score)&&item.score>=1&&item.score<=10&&
      typeof item.reason==="string"&&item.reason.trim();
  });
  if(valid){
    add(root,"h3",te?"జీవిత విభాగాల విశ్లేషణ":"Life areas");
    add(root,"p",te?"ఎక్కువ పాయింట్లు జాతకంలో ఎక్కువ అనుకూలతను సూచిస్తాయి. ఇవి AI అంచనాలు మాత్రమే.":"Higher scores suggest more supportive chart placements. These are subjective AI interpretations, not probabilities.","hint");
    const grid=add(root,"div","","score-grid");
    for(const [key,label] of Object.entries(labels)){
      const {score,reason}=result.scores[key];
      const box=add(grid,"article","","c");
      const head=add(box,"h4",label);
      add(head,"b",score+" / 10");
      const meter=add(box,"div","","scale");
      meter.setAttribute("aria-hidden","true");
      meter.style.setProperty("--amount",score*10+"%");
      add(box,"p",reason);
    }
  }else{
    add(root,"p",te?"ఈ విశ్లేషణలో పూర్తి స్కోర్లు అందలేదు. మళ్లీ ప్రయత్నించండి.":"This reading came without a complete set of scores. Try again for the dashboard.","hint");
  }
  add(root,"h3",te?"మీ జాతక సారాంశం":"Your chart overview");
  add(root,"div",result.reading,"overview-text");
}
