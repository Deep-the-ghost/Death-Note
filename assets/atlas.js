// Learning content uses the same stable IDs as the original notebook.
window.learningAtlas = (() => {
  const intro = ['Start from zero','https://docs.python.org/3/tutorial/introduction.html',[
    ['trace','Read your first program','Open the code tracer and step through a three-day study log. Predict the final value before revealing it.','Explain which line changes the total. Give an example with two different study sessions.',
     'A program is a sequence of instructions. A variable is a name for a value, and the equals sign stores the result on its right under the name on its left. In a loop, the indented instructions repeat for each item in order.',
     'total = 0\nfor minutes in [10, 20, 15]:\n    total = total + minutes\nprint(total)\n\n# total changes from 0 to 10, then 30, then 45.',
     'Replace the list with [5, 15, 30]. What number is printed?','50','Start at zero. After each addition the running totals are 5, 20 and 50.'],
    ['paths','Navigate your computer','In PowerShell, make a practice folder in Documents. List its contents and create a plain text file in it using your editor.','Describe the difference between a folder, a file and the path to that file.',
     'A folder contains files or other folders. A terminal passes what you type to a program called a shell. A relative path starts at your shell’s current folder. An absolute path starts from a fixed location such as a drive root.',
     'Get-Location\nSet-Location ([Environment]::GetFolderPath("MyDocuments"))\nNew-Item -ItemType Directory -Name StudyLab\nSet-Location StudyLab\nGet-ChildItem\n\n# In your editor save notes.txt here, then list again.',
     'If you open notes.txt from inside StudyLab using only the file name, what kind of path is that?','relative|relative path','The shell resolves notes.txt using the current folder. Changing folders changes what that name refers to.'],
    ['representation','Choose data types','Design one study record with a subject, minutes, completed flag and a list of topics. Compare it with the JSON example.','Give two records and explain why the duration is numeric.',
     'Text represents names, numbers support arithmetic and a Boolean represents true or false. JSON gives these values a plain-text format that programs can exchange. Objects use named keys, and lists keep items in order.',
     '{\n  "subject": "Math",\n  "minutes": 25,\n  "completed": true,\n  "topics": ["vectors", "matrices"]\n}',
     'In JSON, which type is "25" with quotation marks?','string|text','Quotation marks denote a string. Use 25 without quotes to represent a number.'],
    ['spec','Turn a problem into steps','Write a recipe for choosing a study task given its estimated minutes and your time budget. Try the recipe on paper.','Write the expected result for less time, exactly enough time and extra time.',
     'An algorithm gives repeatable steps for turning inputs into an output. Before coding, define the result for a tiny example. Check the boundary where your decision changes and decide what should happen if nothing qualifies.',
     'Budget = 25 minutes\nTasks in order = [45, 25, 10]\nFor each task in order:\n  If its duration is at most the budget, return it.\nIf no task fits, return "none".\n\nResult = 25. Stop at the first match.',
     'With a budget of 12 and the same task order, which duration is returned?','10|10 minutes','45 and 25 exceed 12. The first duration that fits is 10.']
  ]];
  const c=window.engineeringPath, f=window.softwareLabs, a=window.advancedLabs;
  const worlds=[
    ['Foundations','Build a working study tracker from a blank folder.',[intro,c[0],c[1]],'Code tracer','Learn to predict the next line.'],
    ['Full stack','Ship an accessible interface connected to a tested API.',[f[0],f[1],c[3],f[2],f[3]],'Layout studio','Design for phones and desktops.'],
    ['Machine learning','Turn raw data into a model you can measure and explain.',[c[2],a[0],c[4],c[5]],'Threshold lab','Balance false alarms and misses.'],
    ['Applied AI','Build a multimodal assistant that cites evidence and knows when to stop.',[a[1],c[6],a[2]],'Retrieval lab','Test how many passages to retrieve.'],
    ['Production','Deploy a reliable service and defend the results in an interview.',[c[7],a[3],a[4]],'Latency lab','Find the bottleneck in a serving pipeline.']
  ].map(([name,goal,groups,tool,hint],i)=>({name,goal,groups,tool,hint,i}));
  const modules=worlds.flatMap(w=>w.groups);
  const lessons=modules.flatMap(([group,url,items],i)=>items.map(([id,title,lab,proof,...guide],j)=>{
    const [explain,example,question,answer,why]=window.coreLessons[id]||guide;
    return {id,title,lab,proof,explain,example,question,answer,why,i,j,url,group,world:worlds.find(w=>w.groups.includes(modules[i])).i};
  }));
  worlds.forEach(w=>w.labs=lessons.filter(l=>l.world===w.i));
  return {lessons,modules,worlds};
})();

window.createJourney=function(ui){
  const {icon,button,go,bar,pad,esc,link,ctx,dateLabel,isoOffset,showToast,refresh,persist,localFoot}=ui;
  const {lessons,modules,worlds}=window.learningAtlas;
  const $=id=>document.getElementById(id), data=ui.data, now=ctx.todayStr;
  const find=id=>lessons.find(l=>l.id===id);
  const done=l=>!!data().skills[l.id];
  const passed=l=>done(l)||!!data().drills?.[l.id]?.passed;
  const tomorrow=(date,n)=>ctx.isoAddDays(date,n);
  const nextDue=l=>data().drills?.[l.id]?.due||tomorrow(data().skills[l.id].date,1);
  const review=()=>lessons.filter(done).sort((a,b)=>nextDue(a).localeCompare(nextDue(b)));
  const due=()=>review().filter(l=>nextDue(l)<=now());
  const next=()=>{
    const active=find(data().activeLab);
    return active&&!done(active)?active:lessons.find(l=>!done(l));
  };
  const mdFile=(name,text)=>{
    const tag=document.createElement('a');
    tag.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));
    tag.download=name+'-'+now()+'.md';tag.click();
    setTimeout(()=>URL.revokeObjectURL(tag.href),1500);
  };
  let region,unit,view='map',lab,step=0,practice=false,lastResult='',contextKey='';
  const panel=document.createElement('dialog');
  panel.className='jr-panel';
  panel.setAttribute('aria-labelledby','jrTitle');
  document.body.append(panel);
  const segmented=(items,active,action)=>`<div class="jr-switch">${items.map(([id,label,ic])=>button(action+':'+id,label,(ic?icon(ic):'')+esc(label),active===id?'selected':'')).join('')}</div>`;
  function worldMap(w){
    return `<div class="jr-scroll"><div class="jr-world" role="group" aria-label="Choose a region">
      <div class="jr-sky" aria-hidden="true"></div>
      <svg class="jr-route" viewBox="0 0 1000 333" preserveAspectRatio="none" aria-hidden="true">
        <path d="M106 244 Q190 263 290 173 Q403 143 490 244 Q590 253 675 173 Q796 160 888 244" fill="none" stroke="#161738" stroke-width="5" opacity=".65"/>
        <path d="M106 244 Q190 263 290 173 Q403 143 490 244 Q590 253 675 173 Q796 160 888 244" fill="none" stroke="#fff4cf" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round"/>
      </svg>
      ${worlds.map((x,i)=>`<button data-ai="region:${i}" aria-pressed="${w.i===i}" aria-label="${x.name}, ${x.labs.filter(done).length} of ${x.labs.length} labs complete" class="jr-land" style="left:${[10.6,29,49,67.5,88.8][i]}%;top:${i%2?52:73.3}%">
        <b>${x.labs.every(done)?icon('check'):pad(i+1)}</b><span>${x.name}</span></button>`).join('')}
      <div class="jr-sparks" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="left:${(i*47)%99}%;top:${(i*31)%89+4}%;animation-delay:-${i*.71}s"></i>`).join('')}</div>
    </div></div>`;
  }
  const inGroup=i=>lessons.filter(l=>l.i===i);
  const progress=ls=>ls.filter(done).length+' / '+ls.length;
  function row(l,action='lesson',detail){
    const active=next()?.id===l.id;
    return `<button class="jr-line ${active?'current':''} ${done(l)?'finished':''}" data-ai="${action}:${l.id}">
      <span class="jr-disc">${done(l)?icon('check'):active?icon('play'):pad(l.j+1)}</span>
      <span><strong>${esc(l.title)}</strong><small>${esc(detail||l.lab)}</small></span>
      ${icon('arrow')}</button>`;
  }
  function mapView(w){
    const n=w.labs.find(l=>!done(l))||w.labs[0], selected=unit??n.i;
    return worldMap(w)+`<section class="jr-stage">
      <div class="ai-head"><div><div class="jr-kicker">Region ${pad(w.i+1)} &nbsp; / &nbsp; ${progress(w.labs)} labs</div>
      <h2>${w.name}</h2><p>${w.goal}</p></div>
      ${button('studio:'+w.i,w.tool,icon('bolt')+w.tool,'jr-tool')}</div>
      <div class="jr-modules"><div class="jr-groups">
        ${w.groups.map(m=>{
          const i=modules.indexOf(m),ls=inGroup(i);
          return `<button data-ai="unit:${i}" aria-pressed="${selected===i}">${icon(['code','home','chart','brain','rank'][w.i])}<span>${esc(m[0])}</span><small>${progress(ls)}</small></button>`;
        }).join('')}
      </div><div class="jr-list">${inGroup(selected).map(l=>row(l)).join('')}</div></div>
    </section>`;
  }
  function searchView(query){
    const matches=l=>[l.group,l.title,l.lab,l.explain,l.example].join(' ').toLowerCase().includes(query);
    const count=lessons.filter(matches).length;
    return count?`<div class="jr-kicker">${count} labs found</div>${modules.map(([name],i)=>{
      const ls=inGroup(i).filter(matches);
      return ls.length?`<details class="ai-card jr-results" ${query||i===next()?.i?'open':''}><summary>${esc(name)} <small>${progress(ls)}</small>${icon('down')}</summary>${ls.map(l=>row(l)).join('')}</details>`:'';
    }).join('')}`:'<p>No labs found. Try searching for Python, CSS or retrieval.</p>';
  }
  function reviewView(){
    const all=review(), count=due().length;
    return `<section class="ai-card jr-copy"><div class="ai-head"><h2>Recall practice</h2>${count?button('recall:'+all[0].id,'Review now','Review '+count+' due'+icon('arrow'),'ai-primary'):''}</div>
      <p>Explain an idea from memory. Each correct review moves the next one further out, from one day to a month. Revisit a missed question tomorrow.</p>
      ${all.map(l=>row(l,'recall',l.group+' · '+(nextDue(l)<=now()?'Due now':'Next review '+dateLabel(nextDue(l))))).join('')||empty()}</section>`;
  }
  function empty(){return `<div class="jr-empty"><strong>Start with one small win</strong><p>Finish a lab to save your work and schedule your first review.</p>${button('lesson:'+next().id,'First lab',next().title+icon('arrow'),'ai-primary')}</div>`;}
  function portfolio(){
    const saved=lessons.filter(done).reverse().sort((a,b)=>data().skills[b.id].date.localeCompare(data().skills[a.id].date));
    return `<section class="ai-card jr-copy"><div class="ai-head"><h2>Portfolio · ${saved.length} labs</h2>
      ${saved.length?button('portfolio','Export evidence','Export Markdown'+icon('save')):''}</div>
      <p>Keep the work you can explain. Turn the strongest examples into interview stories with a problem, a decision and a measurable result.</p>
      ${saved.map(l=>`<article class="jr-proof"><small>${data().skills[l.id].date} · ${esc(l.group)}</small><h3>${esc(l.title)}</h3><p>${esc(data().skills[l.id].note)}</p>
        ${data().stories?.[l.id]?`<details><summary>Interview notes</summary><p>${esc(data().stories[l.id])}</p></details>`:''}
        <div class="jr-end">${button('lesson:'+l.id,'View lab','View lab'+icon('arrow'),'ai-link')}${button('mock:'+l.id,'Practice interview',icon('clock')+'Practice interview','jr-tool')}</div></article>`).join('')||empty()}</section>`;
  }
  let interviewTimer;
  function interview(l){
    const prompt=[
      'Walk me through your solution. How did you know it worked with a new input?',
      'What design decision would you revisit if this product had a thousand users?',
      'Which measurement would convince you to change this model or dataset?',
      'Describe one way this could give a plausible but wrong result. How would you detect it?',
      'How would you measure a regression in production and decide when to roll back?'
    ][l.world];
    panel.innerHTML=`<div class="jr-inner">
      <div class="jr-panel-top"><div class="jr-kicker">Mock interview · ${esc(l.group)}</div>${button('dismiss','Close',icon('close'),'ai-plain')}</div>
      <h2 id="jrTitle">${esc(l.title)}</h2>
      <div class="jr-body"><div><h3>${prompt}</h3>
      <p>Answer out loud. Use the timer if you want to practice a 90-second response.</p>
      <details class="jr-reference"><summary>Show my evidence</summary><p>${esc(data().skills[l.id].note)}</p></details>
      <form id="jrStory"><label>Interview notes<textarea maxlength="1500" required placeholder="I chose … because … . I checked … . Next time I would …">${esc(data().stories?.[l.id])}</textarea></label>
      <button type="submit" class="ai-primary">Save to portfolio</button></form></div>
      <aside class="jr-aside"><strong id="jrCountdown">01:30</strong><button type="button" class="jr-tool" id="jrTalk">Start practice</button>
      <b>Self-check</b>${['I named the problem','I explained my decision','I gave a specific result','I mentioned a limitation'].map(text=>`<label class="jr-criterion"><input type="checkbox"> ${text}</label>`).join('')}</aside></div></div>`;
    panel.showModal();panel.scrollTop=0;
    const talk=$('jrTalk'),clock=$('jrCountdown');
    let end,remaining=90;
    const stop=()=>{clearInterval(interviewTimer);interviewTimer=null;};
    panel.addEventListener('close',stop,{once:true});
    talk.onclick=()=>{
      if(interviewTimer){stop();talk.textContent='Resume';return;}
      if(!remaining)remaining=90;
      talk.textContent='Pause';end=Date.now()+remaining*1000;
      const update=()=>{
        remaining=Math.max(0,Math.ceil((end-Date.now())/1000));
        clock.textContent=ui.fmtClock(remaining);
        if(!remaining){stop();talk.textContent='Practice again';}
      };
      interviewTimer=setInterval(update,250);update();
    };
    $('jrStory').onsubmit=e=>{
      e.preventDefault();
      const text=e.target.querySelector('textarea').value.trim();if(!text)return;
      data().stories??={};data().stories[l.id]=text;
      if(persist()){panel.close();refresh();showToast('Interview notes saved');}
    };
  }
  function page(){
    const q=ctx.getQuery().trim().toLowerCase();
    const first=next(), w=worlds[region??first?.world??4];
    const target=view==='map'&&!q?
      (unit!==undefined?inGroup(unit).find(l=>!done(l)):null)||w.labs.find(l=>!done(l))||first:first;
    const n=due().length;
    return `<div class="jr-heading"><div><h1>AI skill tree</h1><p>${progress(lessons)} labs complete <span>·</span> ${modules.length} modules <span>·</span> 5 regions</p></div>
      ${target?button('lesson:'+target.id,target.title,icon('play')+(data().activeLab===target.id?'Resume lab':target===lessons[0]?'Start first lab':'Start lab'),'ai-primary'):button('view:proof','View portfolio','View portfolio','ai-primary')}</div>
      ${segmented([['map','World map','map'],['all','All labs','book'],['review','Review'+(n?' · '+n:''),'reset'],['proof','Portfolio','career'],['news','Tech radar','signal']],q?'all':view,'view')}
      ${q||view==='all'?searchView(q):view==='review'?reviewView():view==='proof'?portfolio():view==='news'?window.techRadar.page(ui):mapView(w)}
      ${localFoot()}`;
  }
  function position(center=false){
    const sc=document.querySelector('.jr-scroll'), active=sc?.querySelector('[aria-pressed="true"]');
    if(sc&&active)sc.scrollLeft=active.offsetLeft-sc.clientWidth/2;
    const selected=document.querySelector('.jr-groups [aria-pressed=true]');
    if(selected){
      const nav=selected.parentElement;
      nav.scrollLeft+=selected.getBoundingClientRect().left-nav.getBoundingClientRect().left-8;
    }
    if(center)document.querySelector('.jr-stage')?.scrollIntoView({block:'nearest'});
  }
  function jump(section='path'){
    if(ctx.getQuery()||ctx.getActiveSection()!==section)ctx.navigateTo(section);
    else refresh();
  }
  function open(id,recall=false){
    lab=find(id); if(!lab)return;
    practice=recall;step=recall?1:done(lab)?2:passed(lab)?2:0;
    region=lab.world;unit=lab.i;
    if(!done(lab)){data().activeLab=id; persist();}
    lastResult='';
    renderLab();
  }
  function renderLab(){
    const l=lab, saved=data().skills[l.id], ok=passed(l);
    const labels=['Learn','Check','Build'];
    const title=`<div class="jr-panel-top"><div class="jr-kicker">${esc(l.group)} &nbsp; / &nbsp; Lab ${pad(l.j+1)}</div>${button('dismiss','Close lab',icon('close'),'ai-plain')}</div>
      <h2 id="jrTitle">${esc(l.title)}</h2>`;
    const lesson=`<h3>How it works</h3><p>${esc(l.explain)}</p>
      <div class="jr-code"><div><i></i><i></i><i></i><span>Worked example</span>${button('copy','Copy example','Copy','jr-copycode')}</div><pre><code>${esc(l.example)}</code></pre></div>
      <div class="jr-end">${link(l.url,'Read more') }${button('step:1','Test your understanding','Check understanding'+icon('arrow'),'ai-primary')}</div>`;
    const test=`<h3>${practice?'Recall practice':'Check your understanding'}</h3><p>${esc(l.question)}</p>
      <details class="jr-reference"><summary>View worked example</summary><div class="jr-code"><pre><code>${esc(l.example)}</code></pre></div></details>
      <form id="jrAnswer"><label>Short answer<input name="answer" required maxlength="180" placeholder="Type your answer" autocomplete="off"></label><button class="ai-primary" type="submit">Check answer</button></form>
      <div class="jr-feedback" role="status" id="jrFeedback">${lastResult}</div>
      <div class="jr-end">${button('reveal','Explain the answer','Explain answer','ai-link')}
      ${!practice&&ok?button('step:2','Build','Build'+icon('arrow'),'ai-primary'):''}</div>`;
    const build=`<h3>Build it yourself</h3><p>${esc(l.lab)}</p><div class="jr-prompt"><b>What to show</b><p>${esc(l.proof)}</p></div>
      <form id="jrProof"><label>Evidence or reflection<textarea name="note" maxlength="1500" required placeholder="What did you try? Include your result, a link or a lesson learned.">${esc(data().drafts?.[l.id]??saved?.note)}</textarea></label>
      <div class="jr-end"><small id="jrDraft" role="status">${saved?'Saved '+saved.date:'Draft stays on this device'}</small><button class="ai-primary" type="submit">${saved?'Update evidence':'Complete · +100 XP'}</button></div></form>
      ${saved?button('reopen:'+l.id,'Reopen lab','Reopen checkpoint','ai-link'):''}`;
    panel.innerHTML=`<div class="jr-inner">${title}
      ${practice?'':segmented(labels.map((s,i)=>[i,pad(i+1)+'  '+s]),step,'step')}
      <div class="jr-body"><div class="jr-primary">${[lesson,test,build][step]}</div>
      <aside class="jr-aside"><div class="jr-kicker">${practice?'Memory training':'Your mission'}</div>
      <p>${practice?'Answer from memory. A missed question returns tomorrow.':esc(l.lab)}</p>
      <div class="jr-end"><b>${practice?'Recall':'Reward'}</b><span>${practice?'1–30 days':saved?'XP earned':'+100 XP'}</span></div>
      ${!practice?button('labFocus','Focus on this lab',icon('clock')+'Start focus','jr-tool'):''}
      <small id="jrTimer"></small>
      ${button('studio:'+l.world,worlds[l.world].tool,icon('bolt')+worlds[l.world].tool,'ai-link')}
      </aside></div></div>`;
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    if($('jrAnswer')){
      $('jrAnswer').onsubmit=check;
      $('jrAnswer').elements.answer.focus({preventScroll:true});
    }
    if($('jrProof')){
      $('jrProof').onsubmit=complete;
      $('jrProof').elements.note.oninput=e=>{
        data().drafts??={};
        data().drafts[l.id]=e.target.value;
        $('jrDraft').textContent=persist()?'Draft saved locally':'Draft could not be saved';
      };
    }
    updateTimer();
  }
  function drill(){
    data().drills??={};
    return data().drills[lab.id]??={passed:false};
  }
  const normalize=s=>s.trim().toLowerCase().replace(/\s+/g,' ').replace(/[.。]$/,'');
  function check(e){
    e.preventDefault();
    const correct=lab.answer.split('|').map(normalize).includes(normalize(e.target.elements.answer.value));
    const d=drill();
    if(practice&&!done(lab)){panel.close();refresh();return;}
    if(correct)d.passed=true;
    if(practice&&nextDue(lab)<=now()){
      const intervals=[1,3,7,14,30];
      d.level=correct?Math.min((d.level||0)+1,intervals.length-1):0;
      d.due=isoOffset(intervals[d.level]);d.last=now();
    }
    if(!persist()){panel.close();refresh();return;}
    const feedback=$('jrFeedback');
    lastResult=`<div class="jr-prompt ${correct?'right':'retry'}"><b>${correct?'Correct':'Give it another try'}</b><p>${correct?esc(lab.why):'Use a short answer. Revisit the example or reveal the explanation below.'}</p>
      ${practice?`<small>Next review · ${dateLabel(nextDue(lab))}</small>`:''}</div>`;
    feedback.innerHTML=lastResult;
    if(correct){
      e.target.querySelector('button').disabled=true;
      if(practice){
        const following=due().find(l=>l.id!==lab.id);
        feedback.innerHTML+=following?button('recall:'+following.id,'Next review','Next review'+icon('arrow'),'ai-primary'):button('dismiss','Finish review','Finish review','ai-primary');
      }else if(!panel.querySelector('[data-ai="step:2"].ai-primary')){
        feedback.innerHTML+=button('step:2','Build','Build'+icon('arrow'),'ai-primary');
      }
    }
    refresh();
  }
  function complete(e){
    e.preventDefault();
    const note=e.target.elements.note.value.trim(), id=lab.id, prev=data().skills[id];
    if(!note){$('jrDraft').textContent='Add a result first.';return;}
    data().skills[id]={date:prev?.date||now(),note};
    if(data().drafts)delete data().drafts[id];
    const d=drill(); d.passed=true;d.due??=isoOffset(1);
    const w=worlds[lab.world],list=inGroup(lab.i);
    const following=lessons.slice(lessons.indexOf(lab)+1);
    const follow=following.find(l=>!done(l))||lessons.find(l=>!done(l));
    if(!prev&&follow)data().activeLab=follow.id;
    if(!persist()){panel.close();refresh();return;}
    refresh();

    panel.innerHTML=`<div class="jr-clear"><div class="jr-award">${icon('rank')}</div>
      <div class="jr-kicker">${prev?'Portfolio updated':'+100 XP · Proof saved'}</div>
      <h2 id="jrTitle">${prev?'Evidence saved':w.labs.every(done)?w.name+' cleared!':list.every(done)?'Module complete!':'Lab complete!'}</h2>
      <p>${esc(lab.title)} · ${progress(list)} in this module</p>${bar(100*list.filter(done).length/list.length)}
      <p>Next review · ${dateLabel(d.due)}</p>
      ${follow?button('lesson:'+follow.id,'Next lab','Next · '+esc(follow.title)+icon('arrow'),'ai-primary'):''}
      ${button('dismiss','Close','Done for now','ai-link')}</div>`;
    panel.scrollTop=0;
  }
  function updateTimer(){
    if(!$('jrTimer'))return;
    const t=ctx.timer.getStatus();
    $('jrTimer').textContent=t.running||t.sessionSec?ui.fmtClock(t.presetMin?t.remainingSec:t.elapsedSec)+' · '+(t.running?'In focus':'Paused'):'';
    const b=panel.querySelector('[data-ai="labFocus"]');
    if(b)b.innerHTML=icon('clock')+(t.running?'Pause timer':t.sessionSec?'Resume timer':'Start focus');
  }
  function reset(key){
    if(contextKey===key)return;
    contextKey=key;
    panel.close();panel.innerHTML='';region=unit=lab=undefined;view='map';lastResult='';
    window.techRadar.reset();
    window.degreePlan.reset();
  }
  panel.addEventListener('close',()=>{if(!panel.open)panel.innerHTML='';});
  function act(action,arg){
    switch(action){
      case 'view':view=arg;jump();break;
      case 'lesson':open(arg);break;
      case 'recall':open(arg,true);break;
      case 'dismiss':panel.close();refresh();break;
      case 'copy':{
        const el=panel.querySelector('.jr-copycode');
        const code=panel.querySelector('.jr-code code');
        const select=()=>{const range=document.createRange();range.selectNodeContents(code);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);el.textContent='Selected · Ctrl+C';};
        if(navigator.clipboard)navigator.clipboard.writeText(lab.example).then(()=>{el.textContent='Copied';},select);
        else select();
        break;
      }
      case 'mock':interview(find(arg));break;
      case 'step':
        if(arg==='2'&&!passed(lab)){
          step=1;renderLab();$('jrFeedback').textContent='Pass this check to record your build.';break;
        }
        step=Number(arg);renderLab();break;
      case 'labFocus':{
        const t=ctx.timer.getStatus();
        if(t.running)ctx.timer.pause();
        else {
          if(!t.sessionSec){ctx.timer.setPreset(data().mode===2?15:45);ctx.timer.setLabel(lab.title);}
          ctx.timer.start();
        }
        refresh();updateTimer();break;
      }
      case 'reveal':
        if(practice&&nextDue(lab)<=now()){
          const d=drill();d.level=0;d.due=isoOffset(1);d.last=now();persist();refresh();
        }
        $('jrFeedback').innerHTML=`<div class="jr-prompt"><b>${esc(lab.answer.split('|')[0])}</b><p>${esc(lab.why)}</p></div>`;
        break;
      case 'reopen':
        if(confirm('Remove this proof and its XP?')){
          delete data().skills[arg];if(data().stories)delete data().stories[arg];if(data().drills)delete data().drills[arg];
          if(data().drafts)delete data().drafts[arg];
          data().activeLab=arg;persist();panel.close();refresh();
        }break;
      case 'portfolio':
        mdFile('my-labs',lessons.filter(done).map(l=>'## '+l.title+'\n\n'+l.group+' · '+data().skills[l.id].date+'\n\n'+data().skills[l.id].note+(data().stories?.[l.id]?'\n\nInterview notes\n\n'+data().stories[l.id]:'')).join('\n\n'));break;
      case 'region':region=Number(arg);unit=undefined;view='map';jump();break;
      case 'unit':unit=Number(arg);jump();break;
      case 'studio':window.openStudio(Number(arg));break;
      default:return false;
    }
    return true;
  }
  return {act,reset,page,position,updateTimer,next,due};
};
