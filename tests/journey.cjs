// Run with node_modules/.bin/electron tests/journey.cjs. No tracker preload or backend.
const {app, BrowserWindow, session}=require('electron');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const assert=require('node:assert/strict');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'journey-test-'));
app.setPath('userData',profile);
app.setPath('sessionData',profile);
app.disableHardwareAcceleration();

async function exercise(){
  const $=sel=>document.querySelector(sel);
  const act=cmd=>{
    const el=$('[data-ai="'+cmd+'"]');
    if(!el)throw Error('Missing control '+cmd);
    el.click();
  };
  const nav=key=>$('[data-section="'+key+'"]').click();
  const check=(v,msg)=>{if(!v)throw Error(msg);};
  const submit=(name,key,text)=>{
    const form=$('#'+name);
    form.elements[key].value=text;
    form.requestSubmit();
  };
  const key='dn:academy:1:offline';
  const prior={mode:0,checks:{},skills:{cli:{date:'2025-01-01',note:'Legacy exercise'}},records:[],custom:[]};
  localStorage.setItem(key,JSON.stringify(prior));
  $('#continueOfflineBtn').click();
  $('#introOwnerInput').value='Sandbox';
  $('#introOwnerForm').requestSubmit();
  await new Promise(resolve=>setTimeout(resolve,600));
  const initial=localStorage.getItem('lc450_tracker_state_v1');
  nav('path');
  check($('.rd-hero') && document.querySelectorAll('.rd-rail button').length===18,'Roadmap missing');
  const topics=window.learningAtlas.lessons;
  check(topics.length===1436&&new Set(topics.map(x=>x.id)).size===1436,'topic IDs');
  for(let i=0;i<18;i++){
    act('module:'+i);
    const rows=document.querySelectorAll('.tc-row');
    check(rows.length===topics.filter(x=>x.i===i).length,'Incomplete module '+i);
    check(!$('.jr-panel')&&!$('.jr-code'),'Old lab interface');
    rows[0].querySelector('input').click();
    for(let level=1;level<=4;level++){
      act('level:'+level);
      const expected=topics.filter(x=>x.i===i&&x.level===level);
      check(expected.length>=8&&document.querySelectorAll('.tc-row').length===expected.length,'Bad level '+i+' '+level);
    }
    for(const view of ['projects','debug']){
      act('view:'+view);
      check(document.querySelectorAll('.tc-row').length===4,'Missing practical work '+i);
      $('.tc-row input').click();
      check($('.tc-row input').checked,'Practical progress failed');
    }
    act('view:map');
  }
  act('module:1');
  act('topicFilter:done');
  check(document.querySelectorAll('.tc-row').length===1,'Filter');
  $('.tc-row input').click();
  act('topicFilter:all');
  $('#searchInput').value='list append';
  $('#searchInput').dispatchEvent(new Event('input',{bubbles:true}));
  await new Promise(resolve=>setTimeout(resolve,500));
  check($('.tc-row').textContent.includes('list append'),'Search');
  check(new URL($('.tc-row a').href).searchParams.get('search_query')===$('.tc-row span').textContent,'Search URL');
  const saved=JSON.parse(localStorage.getItem(key));
  check(Object.keys(saved.practiceChecks).length===36,'Practical progress missing');
  check(saved.skills.cli.note==='Legacy exercise'&&Object.keys(saved.topics).length===17,'Legacy data or topic count');
  act('view:map');
  nav('home');
  act('lesson:'+topics.find(x=>!saved.topics[x.id]).id);
  check($('#tcList'),'Home navigation');
  const navItems=Array.from(document.querySelectorAll('.sec-btn[data-section]'),b=>b.dataset.section);
  check(navItems.join(',')==='home,path,leetcode,today,dashboard,daily,longterm,leaderboard,chats','Wrong sidebar sections');
  for(const section of ['today','dashboard','daily','longterm','leaderboard','chats','leetcode','home']){
    nav(section);
    check(document.body.dataset.view===section,'Could not open '+section);
    check(!document.querySelector('[data-today-link="health"],[data-dash-go="health"],[data-ai="go:goals2027"]'),'Retired link');
  }
  check(localStorage.getItem('lc450_tracker_state_v1')===initial,'Planner mutated the tracker');
  return Object.keys(saved.topics).length;
}

async function dailyChecks(){
  const $=sel=>document.querySelector(sel);
  const nav=section=>$('[data-section="'+section+'"]').click();
  const check=(ok,reason)=>{if(!ok)throw Error(reason);};
  nav('daily');
  check(!$('.task-row'),'Expired daily task visible');
  const add=title=>{
    $('#dailyTitleInput').value=title;
    $('#dailyCreateForm').requestSubmit();
  };
  add('Rolling goal');
  const realNow=Date.now;
  const snapshot=()=>JSON.parse(localStorage.getItem('lc450_tracker_state_v1'));
  const created=Date.parse(snapshot().dailyTasks[0].createdAt);
  Date.now=()=>created+86400000-1;
  nav('daily');
  check($('.task-row')&&$('#secBadgeDaily').textContent==='1','Removed before 24 hours');
  $('#dailyTitleInput').value='Unsaved draft';
  $('#dailyTitleInput').focus();
  Date.now=()=>created+86400000;
  window.dispatchEvent(new Event('focus'));
  check(!$('.task-row')&&$('#secBadgeDaily').textContent==='0','Not removed at 24 hours');
  check($('#dailyTitleInput').value==='Unsaved draft','Lost draft');
  for(const page of ['home','today','dashboard','daily']){
    nav(page);
    check(!$('#sectionWorkspace').textContent.includes('Rolling goal'),'Expired item on '+page);
  }
  nav('longterm');
  check($('#sectionWorkspace').textContent.includes('Keep long term'),'Long term changed');
  check(snapshot().dailyTasks.length===3,'Removed underlying records');
  Date.now=realNow;
}
app.whenReady().then(async()=>{
  const partition=session.fromPartition('isolated-journey');
  partition.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_,cb)=>cb({cancel:true}));
  const win=new BrowserWindow({show:false,width:1280,height:900,webPreferences:{
    sandbox:true,nodeIntegration:false,contextIsolation:true,session:partition,backgroundThrottling:false
  }});
  const file=path.resolve(__dirname,'../index.html');
  await win.loadFile(file);
  const count=await win.webContents.executeJavaScript('('+exercise.toString()+')()');
  assert.equal(count,17);
  await win.loadFile(file);
  const after=await win.webContents.executeJavaScript("Object.keys(JSON.parse(localStorage.getItem('dn:academy:1:offline')).topics).length");
  assert.equal(after,count);
  await win.webContents.executeJavaScript(`(()=>{
    const key='lc450_tracker_state_v1', state=JSON.parse(localStorage.getItem(key));
    state.dailyTasks=[false,true].map((done,i)=>({id:'old'+i,title:'Expired',done,bucket:'Today',priority:'Normal',createdAt:new Date(Date.now()-90000000).toISOString()}));
    state.longTermGoals=[{id:'lt1',title:'Keep long term',done:false,createdAt:new Date(Date.now()-90000000).toISOString()}];
    localStorage.setItem(key,JSON.stringify(state));
  })()`);
  await win.loadFile(file);
  await win.webContents.executeJavaScript('('+dailyChecks.toString()+')()');
  console.log('Daily expiration, navigation, draft preservation and long-term goals passed.');
  console.log('1436 topics, 18 modules, filters, links, navigation, reload and legacy isolation passed.');
  app.exit(0);
}).catch(error=>{console.error(error);app.exit(1);});
