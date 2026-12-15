// Five deterministic experiments. Inputs change the simulation only.
window.openStudio = function(i) {
  const dialog=document.createElement('dialog');
  dialog.className='jr-studio ai-modal';
  dialog.setAttribute('aria-labelledby','studioTitle');
  const experiments=[
    ['Step through the loop. Watch each value of minutes get added to total.',0,5,0,1,'Step',v=>{
      const total=[0,0,10,30,45,45][v];
      const line=[0,1,2,2,2,3][v];
      return `<div class="jr-code"><pre>${['total = 0','for minutes in [10, 20, 15]:','    total = total + minutes','print(total)'].map((x,j)=>`<span class="${line===j?'mark':''}">${x}</span>`).join('')}</pre></div>
        <div class="sim-stats"><b>minutes<strong>${['—','—',10,20,15,15][v]}</strong></b><b>total<strong>${total}</strong></b><b>Output<strong>${v===5?total:'—'}</strong></b></div>
        <p>${['Create a variable called total and set it to zero.','Visit the three numbers from left to right.','0 + 10 = 10. Store 10 in total.','10 + 20 = 30. The previous total is replaced.','30 + 15 = 45. The loop has no more items.','The last line displays 45. Printing the value leaves it unchanged.'][v]}</p>`;
    }],
    ['Resize the study board. How much room does it need before the cards can sit side by side?',260,620,380,10,'Container width',v=>{
      const cols=Math.floor((v+12)/192);
      return `<div class="sim-viewport"><div style="width:${v/620*100}%;grid-template-columns:repeat(${cols},1fr)">${['Python','Databases','React','Math','Git','AI'].map(k=>'<span>'+k+'</span>').join('')}</div></div>
        <div class="jr-code"><pre>display: grid;\ngap: 12px;\ngrid-template-columns: repeat(auto-fit, minmax(180px, 1fr));</pre></div>
        <p>This scaled preview fits ${cols} column${cols===1?'':'s'}. Two cards need 180 + 12 + 180 = 372px. Three need 564px. The grid makes that decision for you.</p>`;
    }],
    ['Predict whether a support ticket is urgent. Lower the threshold to catch more urgent tickets. Watch for false alarms.',0,100,60,5,'Threshold (%)',v=>{
      const samples=[[92,1],[83,1],[77,0],[68,1],[58,1],[47,0],[34,1],[26,0],[15,0],[8,0]];
      const yes=samples.filter(([score])=>score>=v), tp=yes.filter(x=>x[1]).length;
      return `<div class="sim-bars">${samples.map(([score,y])=>`<span class="${(score>=v)===!!y?'good':'miss'}"><b>${score}%</b><i style="height:${score}px;opacity:${score>=v?1:.28}"></i>${y?'U':'N'}</span>`).join('')}</div>
      <small>U = urgent · N = normal · Bright = flagged · Pink = mistake</small>
      <div class="sim-stats"><b>Precision<strong>${yes.length?Math.round(tp*100/yes.length)+'%':'—'}</strong></b><b>Recall<strong>${tp*20}%</strong></b><b>False alarms<strong>${yes.length-tp}</strong></b></div>
      <p>Precision is the fraction of flagged tickets that really are urgent. Recall counts how many of the five urgent tickets you found. Can you reach 100% recall with just two false alarms?</p>`;
    }],
    ['A student asks how to submit a late lab. The retriever returns these passages in order. Both relevant passages are needed for a complete answer.',1,5,2,1,'Passages (k)',v=>{
      const snippets=[['Late submissions go through the course portal.',true],['A new lab opens every Monday.',false],['A late lab needs an approval code.',true],['The portal also hosts tutorials.',false],['Lab machines restart nightly.',false]];
      const hits=snippets.slice(0,v).filter(s=>s[1]).length;
      return `<div class="sim-ranks">${snippets.map(([line,yes],j)=>`<div class="${j>=v?'muted':yes?'good':'miss'}">${j+1}. ${line}<small>${j>=v?'Excluded':yes?'Relevant':'Noise'}</small></div>`).join('')}</div>
      <div class="sim-stats"><b>Relevant<strong>${hits} / ${v}</strong></b><b>Precision<strong>${Math.round(100*hits/v)}%</strong></b><b>Recall<strong>${50*hits}%</strong></b></div>
      <p>Increasing k can recover missing context. Past three passages, extra text adds cost without improving recall for this query. Test many questions before choosing a default.</p>`;
    }],
    ['A response has a 2-second budget. Change the number of output tokens with a fixed generation rate of 40 tokens per second.',10,120,60,5,'Output tokens',v=>{
      const parts=[['Search',180],['Model setup',320],['Generation',v*25]];
      const sum=500+v*25;
      return `<div class="sim-ranks">${parts.map(([key,ms])=>`<div style="background:linear-gradient(to right,var(--accent-soft) ${ms/30}%,transparent ${ms/30}%)">${key}<small>${ms} ms</small></div>`).join('')}</div>
      <div class="sim-stats"><b>Total<strong>${(sum/1000).toFixed(3)}s</strong></b><b>Budget left<strong class="${sum<=2000?'good':'miss'}">${2000-sum} ms</strong></b></div>
      <p>In this model the fixed work takes 500 ms. That leaves 1.5 seconds for 60 tokens. Real deployments also need room for network and queue delays.</p>`;
    }]
  ];
  const [prompt,min,max,value,step,label,show]=experiments[i];
  dialog.innerHTML=`<div class="ai-head"><h2 id="studioTitle">${window.learningAtlas.worlds[i].tool}</h2><button class="jr-close" aria-label="Close experiment">×</button></div><p>${prompt}</p>
    <label>${label} <output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>
    <div class="sim-controls"><button class="jr-tool" type="button">− Back</button><button class="jr-tool" type="button">Next +</button></div>
    <div class="sim-content" aria-live="polite"></div>`;
  document.body.append(dialog);
  const range=dialog.querySelector('input'), [back,forward]=dialog.querySelectorAll('.sim-controls button');
  function draw(){
    const val=Number(range.value);
    back.disabled=val===min;forward.disabled=val===max;
    dialog.querySelector('output').value=val;
    dialog.querySelector('.sim-content').innerHTML=show(val);
  }
  range.oninput=draw;back.onclick=()=>{range.stepDown();draw();};forward.onclick=()=>{range.stepUp();draw();};
  dialog.querySelector('.jr-close').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  draw();dialog.showModal();
};
