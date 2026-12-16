window.learningAtlas=(()=>{
  const worlds=window.topicTree, modules=worlds.flatMap(w=>w.modules);
  worlds.forEach(w=>{
    w.modules.forEach(m=>{
      m.i=modules.indexOf(m);
      m.groups.forEach(g=>{
        g.items=g.topics.map(([id,title])=>({id,title,group:m.name,i:m.i,level:g.level}));
      });
      m.items=m.groups.filter(g=>g.level<=4).flatMap(g=>g.items);
      m.projects=m.groups.find(g=>g.level===5).items;
      m.debug=m.groups.find(g=>g.level===6).items;
    });
    w.topics=w.modules.flatMap(m=>m.items);
  });
  return {worlds,modules,lessons:modules.flatMap(m=>m.items)};
})();

window.createJourney=function(ui){
  const {worlds,modules,lessons}=window.learningAtlas;
  const {ctx,data,esc,bar,button,icon,pad,persist,refresh,localFoot}=ui;
  const levels=['All levels','Beginner','Intermediate','Advanced','Production','Projects','Debugging'];
  const done=l=>!!data()[l.level>4?'practiceChecks':'topics']?.[l.id];
  const records=[...lessons,...modules.flatMap(m=>[...m.projects,...m.debug])];
  let mode='map',level=0;
  const items=m=>mode==='projects'?m.projects:mode==='debug'?m.debug:m.items;
  const practical=()=>mode==='projects'||mode==='debug';
  const name=()=>mode==='projects'?'project steps':mode==='debug'?'debugging steps':'topics';
  const next=()=>lessons.find(l=>!done(l));
  const count=items=>items.filter(done).length;
  const progress=items=>count(items)+' / '+items.length;
  let selected,key,filter='all',radar=false;
  const current=()=>modules[selected??(practical()?modules.find(m=>items(m).some(x=>!done(x)))?.i:next()?.i)??0];
  const matches=(l,g,q)=>(filter==='all'||(filter==='done')===done(l))&&
    (!q||q.split(/\s+/).every(term=>(l.group+' '+levels[g.level]+' '+g.name+' '+l.title).toLowerCase().includes(term)));
  function group(g,q){
    if(mode==='projects'?g.level!==5:mode==='debug'?g.level!==6:g.level>4||level&&level!==g.level)return '';
    const list=g.items.filter(l=>matches(l,g,q));
    if(!list.length)return '';
    return `<section class="tc-block"><div class="jr-kicker">${levels[g.level]}</div><h3>${esc(g.name)}<small>${progress(g.items)}</small></h3>${list.map(l=>`
      <div class="tc-row"><label><input id="${l.id}" type="checkbox" ${done(l)?'checked':''}><span>${esc(l.title)}</span></label>
      ${practical()?'':`<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(l.title)}" target="_blank" rel="noopener noreferrer" aria-label="Search YouTube for ${esc(l.title)}" title="Search YouTube">YouTube ↗</a>
      <a href="https://www.google.com/search?q=${encodeURIComponent(l.title)}" target="_blank" rel="noopener noreferrer" aria-label="Search Google for ${esc(l.title)}" title="Search Google">Web ↗</a>`}</div>`).join('')}</section>`;
  }
  function page(){
    const q=ctx.getQuery().trim().toLowerCase(), c=current();
    const collection=modules.flatMap(items);
    const pending=items(c).find(x=>!done(x)&&(!level||x.level===level))||collection.find(x=>!done(x));
    const header=`<div class="jr-heading"><div><h1>AI skill tree</h1><p>${progress(lessons)} topics complete · ${modules.length} modules</p></div>
      ${pending?button('lesson:'+pending.id,'Next incomplete item',icon('arrow')+(practical()?'Next step':'Next topic'),'ai-primary'):''}</div>
      <div class="jr-switch">${button('view:map','Checklist',icon('quest')+'Checklist',(mode==='map'||radar&&q)?'selected':'')}${button('view:projects','Projects',icon('career')+'Projects',mode==='projects'?'selected':'')}${button('view:debug','Debugging',icon('code')+'Debugging',mode==='debug'?'selected':'')}${button('view:news','Tech radar',icon('signal')+'Tech radar',radar&&!q?'selected':'')}</div>`;
    if(radar&&!q)return header+window.techRadar.page(ui)+localFoot();
    const contents=(q?modules:[c]).map(m=>{
      const rows=m.groups.map(g=>group(g,q)).join('');
      return rows?`${q?`<h2>${esc(m.name)}</h2>`:''}${rows}`:'';
    }).join('');
    return header+`<section class="rd-hero tc-hero"><div class="jr-kicker">${practical()?progress(collection)+' '+name():'Your learning path · '+Math.floor(100*count(lessons)/lessons.length)+'%'}</div>
      <h2>${pending?'Up next · '+esc(pending.title):'All '+name()+' complete'}</h2>${bar(100*count(collection)/collection.length)}</section>
      <div class="rd-course-grid"><nav class="rd-rail ai-card" aria-label="Modules">${worlds.map(w=>`<div class="jr-kicker">${esc(w.name)}</div>
      ${w.modules.map(m=>`<button data-ai="module:${m.i}" aria-current="${!q&&c===m?'step':'false'}"><span>${pad(m.i+1)}</span><span>${esc(m.name)}<small>${progress(items(m))} ${name()}</small></span></button>`).join('')}`).join('')}</nav>
      <label class="rd-select">Choose a module<select id="tcModule">${q?'<option selected disabled>Search results</option>':''}${modules.map(m=>`<option value="${m.i}" ${!q&&m===c?'selected':''}>${pad(m.i+1)} · ${esc(m.name)}</option>`).join('')}</select></label>
      <article class="rd-chapter ai-card" id="tcList">
      <div class="jr-kicker">${q?'Across all modules':'Module '+pad(c.i+1)+' · '+progress(items(c))+' '+name()}</div>
      <h2>${q?'Search results':esc(c.name)}</h2>
      ${q?'':bar(100*count(items(c))/items(c).length)}
      ${practical()?`<p class="tc-hint">${mode==='projects'?'Build one project per stack. Check off each deliverable as you finish it.':'Reproduce the failure on sample data, isolate its cause and verify your fix.'} These steps are tracked separately from study topics.</p>`:`<div class="tc-levels">${levels.slice(0,5).map((label,i)=>{
        const ls=(q?lessons:c.items).filter(x=>!i||x.level===i);
        return `<button data-ai="level:${i}" aria-pressed="${level===i}">${label}<small>${progress(ls)}</small></button>`;
      }).join('')}</div>`}
      <div class="jr-switch">${[['all',practical()?'All steps':'All topics'],['todo',practical()?'To do':'To learn'],['done','Completed']].map(([id,name])=>button('topicFilter:'+id,name,name,id===filter?'selected':'')).join('')}</div>
      ${contents||'<p>No matching topics in this view.</p>'}
      ${!q&&c.i+1<modules.length?button('module:'+(c.i+1),'Next module','Next · '+esc(modules[c.i+1].name)+icon('arrow'),'ai-link'):''}</article></div>${localFoot()}`;
  }
  function position(){
    const el=document.getElementById('tcList');
    if(!el)return;
    document.getElementById('tcModule').onchange=e=>act('module',e.target.value);
    const active=document.querySelector('.rd-rail [aria-current=step]');
    if(active)active.parentElement.scrollTop=Math.max(0,active.offsetTop-85);
    el.onchange=e=>{
      const box=e.target, l=records.find(x=>x.id===box.id);
      if(!l)return;
      selected=l.i;
      const topics=data()[l.level>4?'practiceChecks':'topics']??={};
      if(box.checked)topics[l.id]=ctx.todayStr();
      else delete topics[l.id];
      persist();refresh();
      document.getElementById(l.id)?.focus({preventScroll:true});
    };
  }
  function act(action,arg){
    const l=records.find(t=>t.id===arg);
    switch(action){
      case 'level':level=Number(arg);refresh();return true;
      case 'topicFilter':filter=arg;refresh();return true;
      case 'view':selected=current().i;mode=arg;radar=arg==='news';level=0;break;
      case 'module':selected=Number(arg);if(mode==='news')mode='map';break;
      case 'lesson':if(!l)return false;selected=l.i;mode=l.level===5?'projects':l.level===6?'debug':'map';level=l.level<=4?l.level:0;break;
      case 'region':{
        mode='map';level=0;const w=worlds[Number(arg)];
        selected=(w.topics.find(x=>!done(x))||w.topics[0]).i;break;
      }
      default:return false;
    }
    if(action!=='view')radar=false;
    filter='all';
    ctx.navigateTo('path');
    if(action!=='view'){
      const el=document.getElementById(l?.id||'tcList');
      el?.scrollIntoView({block:l?'center':'start'});
      if(l)el?.focus({preventScroll:true});
    }
    return true;
  }
  function reset(k){
    if(key===k)return;
    key=k;mode='map';level=0;selected=undefined;filter='all';radar=false;
    window.techRadar.reset();window.degreePlan.reset();
  }
  return {page,position,act,reset,next,due:()=>[],updateTimer(){}};
};
