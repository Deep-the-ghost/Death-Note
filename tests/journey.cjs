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
  nav('degree');
  for(let i=0;i<5;i++)act('degreeTerm:'+i);
  $('#dgForm').querySelectorAll('input').forEach((el,i)=>{
    el.value=[60,8,60,8.5][i];
    el.dispatchEvent(new Event('input',{bubbles:true}));
  });
  check($('#dgResult').textContent.includes('9.00'),'Incorrect CGPA estimate');
  act('degreeSave');
  check(localStorage.getItem('lc450_tracker_state_v1')===initial,'Planner mutated the tracker');
  return Object.keys(saved.topics).length;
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
  console.log('1436 topics, 18 modules, filters, links, navigation, reload and legacy isolation passed.');
  app.exit(0);
}).catch(error=>{console.error(error);app.exit(1);});
