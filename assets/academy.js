// Read the tracker through its controller. Planner records never enter synced state.
window.createAcademy = function(ctx, helpers) {
  const {getState, getActiveSection, navigateTo, todayStr, timer, showToast, cloud} = ctx;
  const {esc, isoOffset, fmtStudy, fmtClock, pickTodayProblems, buildGoals2027List} = helpers;
  const $ = id => document.getElementById(id);
  const shapes = {
    map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16',
    signal:'M3 13h4l3-9 4 16 3-10 2 3h3',
    calendar:'M4 5h16v16H4zM8 3v5m8-5v5M4 11h16',
    bolt:'M14 2 4 14h7l-1 8 10-12h-7z', down:'m6 9 6 6 6-6',
    fire:'M13 2c2 7-4 6-2 12 2-1 4-3 5-6 8 8 2 14-4 14S1 15 7 8c0 3 1 3 1 3s0-6 5-9Z',
    book:'M12 6C8 4 5 4 2 5v14q4-2 10 1 6-3 10-1V5q-5-1-10 1v14',
    home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
    brain:'M12 6a4 4 0 0 0-8 1q-4 3-1 7-1 5 3 5 4 5 6-1 2 6 6 1 4 0 3-5 3-4-1-7a4 4 0 0 0-8-1v12M4 7q0 4 4 4m12-4q0 4-4 4M3 14h3m15 0h-3',
    code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',college:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v8',
    career:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 12v4',
    oss:'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6v6m0 0a3 3 0 1 0 .01 0M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6v1q0 5-10 6',
    arrow:'M4 12h16m-6-6 6 6-6 6', play:'M6 4v16l14-8z',pause:'M7 4v16M17 4v16',
    check:'M4 12l5 5L20 6', plus:'M12 5v14M5 12h14', reset:'M3 5v6h6M4 10a8 8 0 1 1 1 7',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
    focus:'M4 6V3h4M16 3h4v4M20 17v4h-4M8 21H4v-4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    quest:'M8 5H4v16h16V5h-4M8 3h8v5H8zM8 14l3 3 5-6',
    rank:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 14l4-5 4 5',
    chart:'M4 20v-7m6 7V5m6 15V9m5 11V2', close:'M6 6l12 12M6 18 18 6',
    save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-7h9v7',
    edit:'m4 16-1 5 5-1L21 7l-5-5zM13 5l5 5'
  };
  const icon = name => `<svg class="ai-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${shapes[name]}"/></svg>`;
  const button = (act, title, body, cls='ai-soft') => `<button type="button" class="${cls}" data-ai="${esc(act)}" title="${esc(title)}" aria-label="${esc(title)}">${body}</button>`;
  const go = (key,title) => button('go:'+key,title,esc(title)+icon('arrow'),'ai-link');
  const pad = n => String(n).padStart(2,'0');
  const link = (url,title) => /^https?:\/\//i.test(url) ? `<a class="ai-link" href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(title)} ↗</a>` : '';
  const modes = ['Winter break','Semester 4','Exam prep','Internship','Job search'];
  const boards = {
    college:['College','Course or deadline','Track labs, assignments, exams and revision for semester 4.',['Planned','Studying','Revision','Submitted','Complete'],['Collect the syllabus and past papers for each subject','Solve one recurring past-paper question under time pressure','Redo a missed problem without your notes','Prepare a lab demo and three viva questions']],
    oss:['Open source','Repository or issue','Follow one issue from reproduction to a reviewed contribution.',['Exploring','Reproduced','In progress','PR open','Merged','Closed'],['Choose a Python repo and read its contribution guide','Run the tests for one module locally','Reproduce an issue with a minimal failing test','Prepare a focused change and document how to verify it']],
    career:['Career','Company and role','Track internships, return offers and full-time roles.',['Shortlist','Applied','Follow-up','Interview','Offer','Accepted','Closed'],['Find one internship that matches your current stack','Tailor a résumé bullet to the role with a measurable result','Record a 45-second project demo','Practice explaining one project tradeoff aloud']]
  };
  const {lessons}=window.learningAtlas;
  const ui={icon,button,go,bar:p=>bar(p),pad,esc,link,ctx,dateLabel:d=>dateLabel(d),isoOffset,showToast,
    refresh,persist,localFoot,addCustom,data:()=>data,fmtClock};
  const journey=window.createJourney(ui);
  const owns=s=>['home','path','degree',...Object.keys(boards)].includes(s);
  const blank = () => ({mode:0,skills:{},checks:{},records:[],custom:[]});
  const key = () => 'dn:academy:1:' + (cloud.getAuth()?.user?.id || 'offline');
  let data, storeKey, blocked=false, main, quests=[], filter='', day, snapshotText, allTasks=false;
  function read(){
    storeKey=key();
    blocked=false;
    try {
      snapshotText=localStorage.getItem(storeKey);
      data=JSON.parse(snapshotText||'null') || blank();
      if(!valid(data)) throw Error('Invalid planner');
    }
    catch { data=blank(); blocked=true; }
  }
  function persist(){
    if(storeKey!==key()){showToast('Account changed. Reopen this page.');return false;}
    try {
      if(blocked||!valid(data))throw Error();
      if(localStorage.getItem(storeKey)!==snapshotText){
        read();
        showToast('Planner updated in another tab. Reopen and try again.');
        return false;
      }
      const text=JSON.stringify(data);
      localStorage.setItem(storeKey,text);
      snapshotText=text;
      return true;
    } catch {
      read();showToast('Could not save. Check browser storage.');return false;
    }
  }
  function save(msg){
    if(!persist())return;
    dialog.close();
    refresh();
    if(msg)showToast(msg);
  }
  const dialog=document.createElement('dialog');
  dialog.className='ai-modal';
  dialog.setAttribute('aria-labelledby','academyTitle');
  document.body.append(dialog);
  function modal(title,html,submit){
    dialog.innerHTML=`<div class="ai-head"><h2 id="academyTitle">${esc(title)}</h2>${button('close','Close',icon('close'),'ai-plain')}</div><form>${html}</form>`;
    dialog.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      if(submit) submit(Object.fromEntries(new FormData(e.target)));
    };
    dialog.showModal();
    dialog.querySelector('input:not([type=file]),textarea')?.focus();
  }
  function field(label,name,value='',type='text',attrs=''){
    return `<label>${label}<input name="${name}" type="${type}" value="${esc(String(value))}" maxlength="180" ${attrs}></label>`;
  }
  const submit = label => `<button class="ai-primary" type="submit">${label}</button>`;
  const options = (list,val) => list.map(s=>`<option ${s===val?'selected':''}>${esc(s)}</option>`).join('');
  const bar = pct => `<div class="ai-bar"><i style="width:${Math.min(100,pct)}%"></i></div>`;
  const dateLabel = date => new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
  function stats(){
    const s=getState(), days=new Set(), byDate={};
    let seconds=0;
    for(const ss of s.studySessions){
      const n=Number(ss.seconds)||0;
      seconds+=n;
      byDate[ss.date]=(byDate[ss.date]||0)+n;
      if(byDate[ss.date]>=60) days.add(ss.date);
    }
    const solved=Object.values(s.solved).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d));
    solved.forEach(d=>days.add(d));
    Object.values(data.topics||{}).forEach(date=>days.add(date));
    Object.values(data.skills).forEach(item=>days.add(item.date));
    let bonus=0;
    for(const [d,checks] of Object.entries(data.checks)){
      if(Object.keys(checks).length) days.add(d);
      bonus+=Object.values(checks).reduce((a,n)=>a+n,0);
    }
    let streak=0;
    for(let i=days.has(day)?0:1; i<=days.size+s.restDates.length+1; i++){
      if(days.has(isoOffset(-i))) streak++;
      else if(!s.restDates.includes(isoOffset(-i))) break;
    }
    const count=Object.keys(data.topics||{}).length;
    const xp=Object.keys(data.skills).length*100+count*10+bonus+solved.length*30+Math.floor(seconds/60);
    const level=1+Math.floor(xp/500);
    return {xp,level,streak,byDate,count,rank:'EDCBAS'[Math.min(5,Math.floor((level-1)/5))]};
  }
  function header(section) {
    day=todayStr();
    if(storeKey!==key()){dialog.close();journey.reset(key());filter='';allTasks=false;}
    read();
    const {streak}=stats();
    const home=section==='home';
    $('searchInput').placeholder=section==='path'?'Search topics and subtopics…':'Search... (/)';
    $('searchInput').parentElement.hidden=section==='degree';
    document.body.dataset.view=section;
    $('asDate').hidden=!home;
    $('asDate').innerHTML=icon('calendar')+new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
    $('asTools').innerHTML=`${button('go:home','Return to focus timer','', 'ai-live')}${home?button('mode','Change schedule',modes[data.mode]+icon('down')):''}${button('xp','Streak and XP',icon('fire')+streak+' day'+(streak===1?'':'s'),'ai-streak')}`;
    tick();
  }
  function tick(){
    journey.updateTimer();
    const live=document.querySelector('.ai-live');
    if(!live)return;
    const t=timer.getStatus(), time=fmtClock(t.presetMin?t.remainingSec:t.elapsedSec);
    live.hidden=!(t.sessionSec||t.running)||getActiveSection()==='home';
    live.textContent=(t.running?'● ':'Ⅱ ')+time;
    if($('quietClock'))$('quietClock').textContent=time;
    if($('asClock')) {
      $('asClock').textContent=time;
      $('asDial').style.setProperty('--angle', (t.presetMin?t.remainingSec/(60*t.presetMin):t.elapsedSec%3600/3600)*360+'deg');
    }
  }
  function queue(){
    const s=getState(), q=[], mode=data.mode;
    const add=(id,kind,title,group,min,xp,extra={})=>q.push({id,kind,title,group,min,xp,done:!!data.checks[day]?.[id],...extra});
    const next=journey.next();
    const learned=lessons.filter(x=>data.topics?.[x.id]===day);
    const {quota,solvedToday,dueReviews,upcoming}=pickTodayProblems(s,day);

    function board(kind){
      const [name,,,,tips]=boards[kind];
      const r=sorted(kind).find(x=>!closed(x));
      const step=Object.entries(data.checks).filter(([date,items])=>date<day&&items[kind]).length;
      const title=r?r.next||r.title:tips[step%tips.length];
      add(r?'r'+r.id:kind,kind,title,r?(r.next?r.title:name):name,kind==='college'&&mode===2?50:25,25,{board:kind,record:r});
    }
    if(mode===2||mode===1||mode>=3&&sorted('college').some(r=>r.date&&r.date<=day&&!closed(r)))board('college');
    if(mode>=3)board('career');
    for(const l of learned.length?learned:next?[next]:[]){
      add(l.id,'brain',l.title,l.group,mode===2?15:45,10,{lesson:l,done:!!data.topics?.[l.id]});
    }
    const revisit=journey.due()[0];
    if(revisit)add('memory','book','Recall · '+revisit.title,'Skill review',5,0,{recall:revisit});
    const p=upcoming[0]||solvedToday[0];
    if(p) add('lc','code',upcoming.length?'Solve '+p.title:'Daily problem target met',`LeetCode · ${solvedToday.length}/${quota} solved`,25,30,{problem:p,done:!upcoming.length});
    if(dueReviews.length) add('review','code','Review '+dueReviews[0].title,'Spaced repetition',15,0,{problem:dueReviews[0],review:true});
    if(mode===0)board('college');
    if(mode!==2||sorted('oss').some(r=>r.date&&r.date<=day&&!closed(r)))board('oss');
    if(mode<2||mode===2&&sorted('career').some(r=>r.date&&r.date<=day&&!closed(r)))board('career');
    if(mode===2)add('recall','book','Recreate a topic map from memory','Exam prep',25,25);
    if(mode===3)add('work','book','Write down one result and one blocker','Internship log',15,25);
    if(mode===4)add('mock','book','Practice a system design interview','Job search',45,25);
    for(const item of data.custom.filter(x=>x.date===day))add(item.id,'book',item.title,'Personal',item.min,25,{custom:true});
    return s.restDates.includes(day)?q.filter(x=>x.custom||x.done):q;
  }
  function questRow(q,i) {
    const title=esc(q.title);
    return `<div class="ai-row ${q.done?'is-done':''}">
      <span class="ai-tile ai-${q.kind}">${icon(q.kind)}</span>
      <button class="ai-copy" data-ai="detail:${i}"><strong>${title}</strong><small>${esc(q.group)} <span>·</span> ${q.min} min</small></button>
      <b class="ai-points">${q.xp?'+'+q.xp+' XP':'Review'}</b>
      ${q.done?'':button('focus:'+i,'Focus on '+q.title,icon('play'),'ai-play')}
      ${button('done:'+i,q.done?'View completed quest':'Complete '+q.title,icon('check'),'ai-check')}
    </div>`;
  }
  function focusPanel(){
    const t=timer.getStatus();
    const presets=[...new Set([25,50,5,t.presetMin])];
    return `<section class="ai-card ai-timer">
      <div class="ai-head"><h2>${icon('clock')}Focus timer</h2>${button('quiet','Distraction-free focus',icon('focus'),'ai-plain')}</div>
      <div class="ai-tabs">${presets.map(n=>button('preset:'+n,n?n+' minutes':'Stopwatch',n===5?'Break':n?n+' min':'Free',n===t.presetMin?'on':'')).join('')}</div>
      <div id="asDial"><div><strong id="asClock"></strong><small>${t.presetMin===5?'BREAK':t.running?'IN FOCUS':t.sessionSec?'PAUSED':'FOCUS'}</small></div></div>
      ${button('label','Edit focus label',esc(t.label||'Choose a focus task')+icon('edit'),'ai-task')}
      <div class="ai-buttons">${button('start',t.running?'Pause':'Start',icon(t.running?'pause':'play')+(t.running?'Pause':t.sessionSec?'Resume':t.presetMin===5?'Start break':'Start focus'),'ai-primary')}
      ${t.sessionSec&&t.presetMin!==5?button('log','Save session',icon('save')):''}
      ${button('reset','Reset timer',icon('reset'))}</div></section>`;
  }
  function home(){
    const {xp,level,streak,byDate,count,rank}=stats(), s=getState();
    const slots=Array.from({length:7},(_,i)=>isoOffset(i-6));
    const best=Math.max(60,...slots.map(d=>byDate[d]||0));
    const next=journey.next();
    const goal=buildGoals2027List(s).find(g=>g.status!=='Done');
    const daily=s.dailyTasks.filter(t=>!t.done && (t.bucket==='Today'||(t.dueDate&&t.dueDate<=day)));
    const full=queue();
    const budget=data.budget||0;
    let available=budget;
    const selected=full.filter(item=>{
      if(!budget||item.done)return true;
      if(available<item.min)return false;
      available-=item.min;
      return true;
    });
    const hidden=full.length-selected.length;
    quests=allTasks?full:selected;
    const done=quests.filter(q=>q.done).length;
    const rest=s.restDates.includes(day);
    const due=data.records.filter(r=>!closed(r)&&r.date&&r.date<=isoOffset(6)).sort((a,b)=>a.date.localeCompare(b.date));
    const mins=quests.filter(q=>!q.done).reduce((n,q)=>n+q.min,0);
    return `<section class="ai-hero">
      <div class="ai-eyebrow">${icon('rank')} AI ENGINEER PATH</div>
      <h1>${s.username?'Welcome back, <span>'+esc(s.username)+'</span>':'Welcome, <span>Engineer</span>'}</h1>
      <button class="ai-level" data-ai="xp">
        <span><b>Level ${pad(level)}</b><em>${rank}-Rank</em><small>${xp%500} / 500 XP</small></span>
        ${bar(xp%500/5)}
      </button>
      <div class="jr-actions">${rest?button('go:health','Health','Check in','jr-start'):next?button('lesson:'+next.id,next.title,icon('play')+(data.activeLab||count?'Continue learning':'Start learning'),'jr-start'):''}
      ${button('view:map','Explore skill tree',icon('map')+'Skill tree','jr-explore')}</div>
    </section>
    <div class="ai-grid"><div class="ai-stack">
      <section class="ai-card ai-quests">
      <div class="ai-head"><h2>${icon('quest')}Daily quests <small>${done}/${quests.length}</small></h2><div class="jr-quest-tools">${button('budget','Choose available time',icon('clock')+(budget?budget+' min':'All day')+icon('down'),'ai-link')}${button('add','Add quest',icon('plus')+'Add quest','ai-link')}</div></div>
      ${rest?`<p>Rest day. Your streak is protected.</p>`:''}
      ${quests.map(questRow).join('')}
      ${hidden?button('allTasks','Change time filter',allTasks?'Return to my time budget':hidden+' more outside your budget · Show all','ai-link jr-more'):''}
      ${done===quests.length&&!rest&&!hidden?`<p>All quests cleared for today. Take a break or pick another skill.</p>`:''}
      <div class="ai-foot"><span class="ai-remaining">${mins?fmtStudy(mins*60)+' planned':''}</span>${button('go:daily','Open daily goals',daily.length?daily.length+' open goals · '+esc(daily[0].title):'Daily goals '+icon('arrow'),'ai-link') }${button('rest','Manage rest day',rest?'End rest day':'Plan rest day','ai-link')}</div>
      </section>
      <section class="ai-card jr-homepath"><div class="ai-head"><h2>${icon('brain')}AI skill tree</h2>${go('path','View path')}</div>
        <button class="jr-thumbnail" data-ai="view:map" aria-label="Browse the checklist"></button>
        <p>${count} of ${lessons.length} topics complete</p>${bar(100*count/lessons.length)}
        ${next?button('lesson:'+next.id,'Next lesson',esc(next.group)+' · '+esc(next.title)+icon('arrow'),'ai-link ai-next'):'All topics complete'}
        ${goal?`<div class="ai-foot">${go('goals2027','April goal · '+goal.title)}</div>`:''}</section>
    </div>
    <div class="ai-stack">${focusPanel()}
      ${due.length?`<section class="ai-card"><h2>Upcoming deadlines</h2>${due.map(r=>`<div class="ai-foot">${button('go:'+r.kind,r.title,esc(r.title),'ai-link')}<b class="${r.date<=day?'ai-due':''}">${dateLabel(r.date)}</b></div>`).join('')}</section>`:''}
      <section class="ai-card"><div class="ai-head"><h2>${icon('chart')}Last 7 days</h2>${button('go:dashboard','Analytics',icon('arrow'),'ai-plain')}</div>
      <p>${fmtStudy(slots.reduce((a,d)=>a+(byDate[d]||0),0))} focused · ${fmtStudy(byDate[day])} today</p>
      <div class="ai-chart">${slots.map(d=>`<div title="${dateLabel(d)} · ${fmtStudy(byDate[d])}"><i style="height:${Math.max(3,(byDate[d]||0)*70/best)}px"></i>${'SMTWTFS'[new Date(d+'T12:00:00').getDay()]}</div>`).join('')}</div></section>
    </div></div>`;
  }
  function localFoot(){
    return `<div class="ai-local">Skills, quests and planner entries stay on this device. ${button('backup','Planner backup','Export or restore','ai-link')}</div>`;
  }
  function closed(r){return ['Submitted','Complete','Merged','Closed','Accepted'].includes(r.status);}
  function sorted(kind){
    return data.records.filter(r=>r.kind===kind).sort((a,b)=>Number(closed(a))-Number(closed(b))||(a.date||'9999').localeCompare(b.date||'9999'));
  }
  function snapshot(kind,all){
    if(kind==='college'){
      const courses=all.filter(r=>Number(r.credits)>0&&r.grade!=null&&r.grade!=='');
      const credits=courses.reduce((n,r)=>n+Number(r.credits),0);
      const points=courses.reduce((n,r)=>n+r.credits*r.grade,0);
      const average=credits?points/credits:0;
      return `<section class="ai-card ai-overview">
        <div class="ai-head"><h2>Semester estimate</h2><strong>${credits?average.toFixed(2):'—'} / 10</strong></div>
        <p>${credits?`${courses.length} graded courses · ${credits} credits · ${average>=8.7?'On target':(8.7-average).toFixed(2)+' below target'}`:'Enter credits and expected grade points once per course to estimate your SGPA.'}</p>
        ${bar(average*10)}
        <small>Target 8.7–9.0 · Weighted by credits on a 10-point scale</small>
      </section>`;
    }
    const stages=kind==='oss'?['PR open','Merged']:['Applied','Interview','Offer','Accepted'];
    const follow=all.filter(r=>!closed(r)&&r.date&&r.date<=day).length;
    return `<section class="ai-card ai-overview"><div class="ai-head"><h2>${kind==='oss'?'Contribution progress':'Application progress'}</h2><small>${follow} due now</small></div>
      <p>${stages.map(stage=>`${all.filter(r=>r.status===stage).length} ${stage.toLowerCase()}`).join(' · ')}</p>
      <small>${kind==='oss'?'Keep the issue link and test command with each pull request.':'Use the follow-up date to bring the next conversation into Today.'}</small></section>`;
  }
  function boardPage(kind){
    const [name,label,desc,stages,tips]=boards[kind], all=sorted(kind);
    const rows=all.filter(r=>(!filter||r.status===filter)&&[r.title,r.next,r.notes,r.status].join(' ').toLowerCase().includes(ctx.getQuery().trim().toLowerCase()));
    return `<div class="ai-head"><div><h1>${name}</h1><p>${desc}</p></div>${button('new:'+kind,'Add entry',icon('plus')+'Add entry','ai-primary')}</div>
      ${snapshot(kind,all)}
      ${kind==='career'?`<div class="ai-head"><span>Review the skills you can discuss in interviews.</span>${button('view:map','Skill tree',icon('career')+'Review skills','jr-tool')}</div>`:''}
      <div class="ai-filters">${['',...stages].map(status=>button('filter:'+status,status||'All',(status||'All')+' · '+all.filter(r=>!status||status===r.status).length,status===filter?'on':'')).join('')}</div>
      ${rows.map(r=>`<section class="ai-card">
        <div class="ai-head"><h2>${icon(kind)}${esc(r.title)}</h2>${button('edit:'+r.id,'Edit entry',icon('edit')+'Edit')}</div>
        <p>${esc(r.status)} ${r.date?` · <b class="${r.date<=day&&!closed(r)?'ai-due':''}">${!closed(r)&&r.date<day?'Overdue · ':''}${dateLabel(r.date)}, ${r.date.slice(0,4)}</b>`:''}</p>
        ${r.credits?`<p>${Number(r.credits)} credits · ${Number(r.grade)} grade points</p>`:''}<strong>${esc(r.next)}</strong><p class="ai-note">${esc(r.notes)}</p>
        <div class="ai-buttons">${closed(r)?'':button('work:'+r.id,'Focus on this entry',icon('play')+'Focus')}${link(r.url,'Open link')}</div></section>`).join('')||`<section class="ai-card"><h2>${all.length?'No matching entries':'Add your first entry'}</h2><p>${all.length?'Try a different status or search.':label+' · Set a next action and date to bring it into your daily quests.'}</p></section>`}
      <section class="ai-card"><h2>Practice plan</h2>${tips.map((tip,i)=>`<div class="ai-foot"><span>${i+1}. ${tip}</span>${button('tip:'+i,'Add to today',icon('plus')+'Today','ai-link')}</div>`).join('')}
      <div class="ai-foot">${go('goals2027','April milestones')}${go('projects','Projects')}</div></section>${localFoot()}`;
  }
  function recordForm(kind,r={}){
    const [name,label,,stages]=boards[kind];
    modal(name+' · '+(r.id?'Edit':'New entry'),`
      ${field(label,'title',r.title,'text','required pattern=".*\\S.*"')}
      <label>Stage<select name="status">${options(stages,r.status)}</select></label>
      ${kind==='college'?`<details ${r.credits?'open':''}><summary>Include course in SGPA estimate</summary>
        <p>Leave both fields blank for tasks, labs and deadlines. Count a course only once.</p>
        ${field('Course credits','credits',r.credits,'number','min="0.5" max="50" step="0.5"')}
        ${field('Expected grade points (0–10)','grade',r.grade,'number','min="0" max="10" step="0.01"')}
        <small role="alert"></small></details>`:''}
      ${field('Next action','next',r.next)}
      ${field(kind==='career'?'Follow-up date':'Due date','date',r.date,'date')}
      ${field('Link','url',r.url,'url','placeholder="https://" pattern="https?://.+"')}
      <label>Notes<textarea name="notes" maxlength="1500">${esc(r.notes)}</textarea></label>
      ${submit('Save entry') }
      ${r.id?button('remove:'+r.id,'Remove entry','Remove from this planner','ai-link'):''}`,
      values=>{
        if(kind==='college'&&!!values.credits!==!!values.grade){
          dialog.querySelector('details').open=true;
          dialog.querySelector('[role=alert]').textContent='Enter both credits and grade points, or leave both empty.';
          return;
        }
        if(r.id){
          const current=data.records.find(item=>item.id===r.id);
          if(!current){dialog.close();showToast('Entry is no longer available');return;}
          Object.assign(current,values);
        }
        else data.records.push({...values,id:uid(),kind});
        save('Entry saved on this device');
      });
  }
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
  function addCustom(title,min=25){
    data.custom.push({title,min,date:day,id:'q'+uid()});
    save('Quest added to Today');
  }
  function quiet(){
    const t=timer.getStatus();
    dialog.classList.add('ai-quiet');
    modal(t.label||(t.presetMin===5?'Take a break':'Focus session'),`
      <strong id="quietClock"></strong>
      <div class="ai-buttons">${button('quietStart','Start or pause',icon(t.running?'pause':'play')+(t.running?'Pause':t.sessionSec?'Resume':'Start'),'ai-primary')}
      ${button('close','Return to Today','Back to Today')}</div>`);
    tick();
  }
  dialog.addEventListener('close',()=>dialog.classList.remove('ai-quiet'));
  function backup(){
    modal('Planner backup',`<p>Download your skill evidence, schedule, quests and boards. Your tracker and cloud account are separate. Use Data in the sidebar for a tracker backup.</p>
      ${button('export','Download planner','Download planner JSON','ai-primary')}
      <label>Restore a planner backup<input type="file" accept=".json" required name="file"></label>
      <small>Restoring replaces only the planner on this device.</small>${submit('Restore planner')}<div role="alert"></div>`,async({file})=>{
      try{
        const {version,planner}=JSON.parse(await file.text());
        if(version!==1||!valid(planner)) throw Error();
        if(confirm('Replace your local planner with this backup?')){data=planner;save('Planner restored');}
      }catch{dialog.querySelector('[role=alert]').textContent='Choose a valid planner backup.';}
    });
  }
  function valid(d){
    const obj=o=>o&&o.constructor===Object;
    const text=x=>typeof x==='string'&&x.length<=1500;
    const date=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x));
    const id=x=>typeof x==='string'&&/^[a-z0-9]+$/.test(x)&&!Object.hasOwn(Object.prototype,x);
    const known=k=>window.previousSkillIds.has(k);
    const fields=(o,ok)=>o===undefined||obj(o)&&Object.entries(o).every(([k,v])=>known(k)&&ok(v));
    const project=p=>obj(p)&&text(p.note)&&Array.isArray(p.checks)&&p.checks.length===3&&p.checks.every(x=>typeof x==='boolean');
    return obj(d)&&Number.isInteger(d.mode)&&!!modes[d.mode]&&
      (d.degree===undefined||window.degreePlan.valid(d.degree))&&
      (d.activeLab===undefined||known(d.activeLab))&&
      (d.budget===undefined||[0,25,45,60,90,120,180].includes(d.budget))&&
      (d.roadPace===undefined||[4,8,12,16].includes(d.roadPace))&&
      fields(d.moduleProof,p=>project(p)&&(p.date===undefined||date(p.date))&&(p.draft===undefined||project(p.draft)))&&
      fields(d.drafts,text)&&fields(d.stories,text)&&fields(d.drills,r=>obj(r)&&typeof r.passed==='boolean'&&
        (r.nextCase===undefined||typeof r.nextCase==='boolean')&&
        (r.applied===undefined||typeof r.applied==='boolean')&&(r.observation===undefined||text(r.observation))&&
        (r.due===undefined||date(r.due))&&(r.level===undefined||Number.isInteger(r.level)&&r.level>=0&&r.level<=4))&&
      (d.practiceChecks===undefined||obj(d.practiceChecks)&&Object.entries(d.practiceChecks).every(([k,v])=>/^p[a-f0-9]{12}$/.test(k)&&date(v)))&&
      (d.topics===undefined||obj(d.topics)&&Object.entries(d.topics).every(([k,v])=>/^t[a-f0-9]{12}$/.test(k)&&date(v)))&&
      obj(d.skills)&&Object.entries(d.skills).every(([k,v])=>known(k)&&date(v.date)&&text(v.note)&&(v.observation===undefined||text(v.observation)))&&
      obj(d.checks)&&Object.entries(d.checks).every(([k,v])=>date(k)&&obj(v)&&Object.entries(v).every(([j,n])=>id(j)&&n===25))&&
      Array.isArray(d.custom)&&d.custom.every(q=>id(q.id)&&date(q.date)&&text(q.title)&&Number.isInteger(q.min)&&q.min>=10&&q.min<=180)&&
      Array.isArray(d.records)&&d.records.every(r=>id(r.id)&&Object.hasOwn(boards,r.kind)&&boards[r.kind][3].includes(r.status)&&
        (!r.credits&&!r.grade||Number(r.credits)>0&&Number(r.credits)<=50&&Number(r.grade)>=0&&Number(r.grade)<=10)&&
        (!r.date||date(r.date))&&[r.title,r.next,r.notes,r.url].every(text));
  }
  function detail(q,i){
    if(q.lesson)return journey.act('lesson',q.lesson.id);
    if(q.recall)return journey.act('recall',q.recall.id);
    const p=q.problem;
    modal(q.title,`<p>${esc(q.group)} · ${q.min} minutes</p>
      ${p?`<p>${esc(p.topic)} · ${esc(p.difficulty)}</p><p>Trace a small input first. Solve without hints, then record the pattern and complexity.</p>
      ${link('https://leetcode.com/problems/'+p.slug+'/','Open problem')} ${button('notes:'+p.id,'Notes','Problem notes','ai-link')}`:''}
      ${q.board?`<p>${esc(q.record?.notes||boards[q.board][2])}</p>${go(q.board,'Open '+boards[q.board][0])}`:''}
      <div class="ai-buttons">${button('focus:'+i,'Start focus',icon('play')+'Focus')}
      ${q.done&&p?go('leetcode','All problems'):button('done:'+i,'Toggle completion',q.done?'Reopen':q.review?'Mark reviewed':p?'Mark solved':'Complete','ai-primary')}</div>
      ${q.custom?button('drop:'+i,'Remove quest','Remove quest','ai-link'):''}`);
  }
  function canReset(){
    const t=timer.getStatus();
    return !t.running&&!t.sessionSec||confirm('Discard the current unsaved timer and start over?');
  }
  function startFocus(title,min){
    if(!canReset())return;
    dialog.close();
    timer.setPreset(min);
    timer.setLabel(title);
    timer.start();
    navigateTo('home');
    $('asDial').scrollIntoView({block:'nearest'});
  }
  async function act(e){
    const el=e.target.closest('[data-ai]');
    if(!el)return;
    const [action,arg]=el.dataset.ai.split(':');
    const page=getActiveSection();
    const q=quests[Number(arg)], r=data.records.find(x=>x.id===arg);
    if(storeKey!==key()||day!==todayStr()){
      document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      navigateTo(page);return;
    }
    if(action.startsWith('radar')){window.techRadar.act(action,arg,ui);return;}
    if(action.startsWith('degree')){window.degreePlan.act(action,arg,ui);return;}
    if(journey.act(action,arg))return;
    switch(action){
      case 'close':dialog.close();break;
      case 'go':dialog.close();navigateTo(arg);break;
      case 'xp':{
        const {xp,rank,level}=stats();
        modal('Level '+level+' · '+rank+'-Rank',`<p>${xp} XP earned · ${500-xp%500} XP to the next level.</p>${bar(xp%500/5)}
        <p>Earn 10 XP per topic, 30 per dated LeetCode solve, 25 per planner quest and 1 per logged focus minute. Every 500 XP earns a level. Rank advances every five levels from E to S.</p>
        <p>A quest, a topic, a new solve or a minute of focus keeps your daily streak alive. A planned rest day protects it. Personal XP is separate from leaderboard Honor.</p>${localFoot()}`);break;
      }
      case 'mode':
        modal('Choose your schedule',modes.map((mode,i)=>button('modeSet:'+i,mode,`<span class="ai-copy"><strong>${mode}</strong><small>${['Build skills and prepare for college','Put coursework first alongside engineering','Prioritize revision and shorten labs','Track contributions and work outcomes','Lead with applications and interviews'][i]}</small></span>${i===data.mode?icon('check'):''}`,'ai-row')).join('')+localFoot());break;
      case 'modeSet':data.mode=Number(arg);save();break;
      case 'budget':
        modal('Time available',`<p>Choose how much time you have left. Today shows the first quests that fit, keeping everything else available.</p>
        <div class="ai-filters">${[25,45,60,90,120,180,0].map(n=>button('setBudget:'+n,'Choose '+(n||'all'),n?n+' min':'All day',(data.budget||0)===n?'on':'')).join('')}</div>`);break;
      case 'setBudget':data.budget=Number(arg);allTasks=false;save();break;
      case 'allTasks':allTasks=!allTasks;refresh();break;
      case 'new':recordForm(arg);break;
      case 'edit':recordForm(r.kind,r);break;
      case 'remove':if(confirm('Remove this planner entry?')){data.records=data.records.filter(x=>x!==r);save();}break;
      case 'work':startFocus(r.next||r.title,25);break;
      case 'filter':filter=arg;refresh();break;
      case 'tip':addCustom(boards[page][4][Number(arg)]);break;
      case 'add':modal('Add quest',field('Task','title','','text','required pattern=".*\\S.*"')+field('Focus minutes','min',25,'number','min="10" max="180" required')+submit('Add to today'),v=>addCustom(v.title.trim(),Number(v.min)));break;
      case 'drop':
        if(confirm('Remove this quest?')){
          data.custom=data.custom.filter(x=>x.id!==q.id);
          if(data.checks[day])delete data.checks[day][q.id];
          save();
        } break;
      case 'detail':detail(q,arg);break;
      case 'notes':dialog.close();ctx.openNotesDrawer(Number(arg));break;
      case 'done':
        if(q.lesson||q.recall){detail(q,arg);break;}
        if(q.problem){
          if(!dialog.open){detail(q,arg);break;}
          dialog.close();
          if(q.review)await ctx.advanceSrsReview(q.problem.id);
          else if(!q.done&&!getState().solved[q.problem.id])await ctx.toggleSolved(q.problem.id);
          break;
        }
        data.checks[day]??={};
        if(q.done)delete data.checks[day][q.id];
        else data.checks[day][q.id]=q.xp;
        save(q.done?'Quest reopened':'Quest cleared · +25 XP');break;
      case 'rest':await ctx.toggleRestDay(day);break;
      case 'focus':if(q.recall)journey.act('recall',q.recall.id);else startFocus(q.title,q.min);break;
      case 'label':modal('Focus task',field('What are you working on?','label',timer.getStatus().label)+submit('Set task'),({label})=>{timer.setLabel(label.trim());dialog.close();refresh();});break;
      case 'quiet':quiet();break;
      case 'quietStart':
        if(timer.getStatus().running)timer.pause();else timer.start();
        refresh();
        if(dialog.open)quiet();
        break;
      case 'start':if(timer.getStatus().running)timer.pause();else timer.start();refresh();break;
      case 'preset':if(canReset()){timer.setPreset(Number(arg));timer.setLabel('');refresh();}break;
      case 'reset':if(canReset()){timer.reset();refresh();}break;
      case 'log':await timer.saveCurrentSession();break;
      case 'backup':backup();break;
      case 'export':{
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,planner:data})],{type:'application/json'}));
        a.download='engineering-planner-'+day+'.json';a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),1000);break;
      }
    }
  }
  function refresh(){
    const section=getActiveSection();
    header(section);
    if(dialog.open&&dialog.classList.contains('ai-quiet')&&!timer.getStatus().sessionSec&&!timer.getStatus().running)dialog.close();
    if(!owns(section))return;
    main.innerHTML=section==='home'?home():section==='path'?journey.page():section==='degree'?window.degreePlan.page(ui):boardPage(section);
    if(section==='path')journey.position();
    if(blocked)main.insertAdjacentHTML('afterbegin','<p role="alert">Planner storage unavailable. Changes cannot be saved.</p>');
    tick();
  }
  let previous;
  document.addEventListener('click',act);
  function render(section,sidebar,workspace){
    if(section!==previous)filter='';
    previous=section;
    if(!owns(section)){
      header(section);
      return false;
    }
    main=workspace;
    sidebar.innerHTML='';
    refresh();
    return true;
  }
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&day!==todayStr()&&!document.querySelector('dialog[open]')&&getActiveSection()==='home')refresh();
  });
  window.addEventListener('storage',e=>{
    if(e.key===storeKey&&!document.querySelector('dialog[open]')&&owns(getActiveSection()))refresh();
  });
  return {render,header,tick};
};
