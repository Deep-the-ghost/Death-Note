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
  check($('.jr-world')&&$('.jr-heading').textContent.includes('1 / 100'),'Legacy progress not restored');
  const labs=window.learningAtlas.lessons;
  check(new Set(labs.map(l=>l.id)).size===100,'Duplicate ID');
  act('view:all');
  check(document.querySelectorAll('.jr-results .jr-line').length===100,'Incomplete catalog');
  act('lesson:trace');
  act('step:2');
  check($('#jrAnswer'),'Cannot bypass question');
  submit('jrAnswer','answer','wrong');
  check($('#jrFeedback .retry'),'Missing correction');
  act('dismiss');
  for(const l of labs){
    check([l.lab,l.proof,l.example,l.explain,l.question,l.why,l.answer].every(x=>typeof x==='string'&&x.length),l.id+' missing content');
    if(l.id==='cli')continue;
    act('lesson:'+l.id);
    check($('.jr-code code').textContent.trim()===l.example.trim(),l.id+' example changed');
    act('step:1');
    submit('jrAnswer','answer',l.answer.split('|')[0]);
    check($('#jrFeedback .right'),l.id+' answer failed');
    act('step:2');
    submit('jrProof','note','Sample evidence for '+l.id);
    check($('.jr-clear'),l.id+' completion failed');
    act('dismiss');
  }
  act('view:review');
  act('recall:cli');
  submit('jrAnswer','answer','25');
  act('dismiss');
  const saved=JSON.parse(localStorage.getItem(key));
  check(Object.keys(saved.skills).length===100,'Missing completed labs');
  check(saved.skills.cli.note==='Legacy exercise','Existing proof changed');
  check(saved.drills.cli.level===1,'Review interval incorrect');
  act('view:proof');
  check(document.querySelectorAll('.jr-proof').length===100,'Missing evidence');
  nav('degree');
  for(let i=0;i<5;i++)act('degreeTerm:'+i);
  $('#dgForm').querySelectorAll('input').forEach((el,i)=>{
    el.value=[60,8,60,8.5][i];
    el.dispatchEvent(new Event('input',{bubbles:true}));
  });
  check($('#dgResult').textContent.includes('9.00'),'Incorrect CGPA estimate');
  act('degreeSave');
  check(localStorage.getItem('lc450_tracker_state_v1')===initial,'Planner mutated the tracker');
  return Object.keys(saved.skills).length;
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
  assert.equal(count,100);
  await win.loadFile(file);
  const after=await win.webContents.executeJavaScript("Object.keys(JSON.parse(localStorage.getItem('dn:academy:1:offline')).skills).length");
  assert.equal(after,count);
  console.log('100 labs passed. Legacy progress, mastery checks, recall, reload, grade calculation and storage isolation passed.');
  app.exit(0);
}).catch(error=>{console.error(error);app.exit(1);});
