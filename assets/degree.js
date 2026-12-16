// Suggested milestones for five semesters. Session navigation is independent of grades.
window.degreePlan = (() => {
  const plan = [
    {
      title: 'Build your study routine',
      outcome: 'Finish a Python study log, a revision schedule and your first internship shortlist.',
      actions: [
        ['college','Map past papers to your syllabus','Mark repeated topics in one high-credit subject and schedule a practice paper.',30],
        ['oss','Run a Python project locally','Follow its contribution guide and record one test command that works.',35],
        ['career','Compare three internship descriptions','Highlight shared requirements and match each one to a skill you can demonstrate.',25]
      ]
    },
    {
      title: 'Ship a full-stack project',
      outcome: 'Turn a campus problem into a working product that another student can try.',
      actions: [
        ['college','Turn one lab into a practical feature','Connect a database or networking assignment to a real use case. Sketch the input and result.',25],
        ['oss','Prepare a small upstream patch','Reproduce a reported issue and write a failing test before changing the code.',45],
        ['career','Record a working product demo','Show a task on a phone, the API response and an error state. Link the demo on your résumé.',30]
      ]
    },
    {
      title: 'Measure a model you trained',
      outcome: 'Compare your model with a simple baseline and use the results in internship interviews.',
      actions: [
        ['college','Work through one statistics problem','Calculate a sample mean and variance by hand, then reproduce both in Python.',25],
        ['projects','Document your experiment','Record the dataset, split, baseline, selected metric and one case your model gets wrong.',40],
        ['career','Tailor an AI internship application','Use your own measured result in a project bullet and choose a follow-up date.',25]
      ]
    },
    {
      title: 'Build an AI product with users',
      outcome: 'Create a capstone prototype, gather feedback and rehearse technical interviews.',
      actions: [
        ['college','Agree on a capstone evaluation plan','Draft a testable question, a baseline and a failure criterion for your supervisor.',30],
        ['projects','Test your assistant on difficult questions','Write five ambiguous or unanswerable prompts and record which answers cite evidence.',35],
        ['career','Run a mock system design interview','Draw your data flow and explain one tradeoff between quality, speed and cost.',40]
      ]
    },
    {
      title: 'Prepare for your first engineering role',
      outcome: 'Finish your degree with a reproducible capstone, a handover guide and a job search plan.',
      actions: [
        ['college','Rehearse your final viva','Defend the main result, its strongest limitation and one experiment you would run next.',25],
        ['projects','Rehearse a project handover','Follow the setup guide from a clean environment and document how to recover from one failure.',45],
        ['career','Build a job interview story bank','Write one example each of debugging, teamwork and handling a missed target. Use only verifiable outcomes.',30]
      ]
    }
  ];
  let selected = 0, draft = null;
  const names = ['Completed credits', 'Current CGPA', 'Credits remaining', 'Target CGPA'];
  const valid = values => Array.isArray(values) && values.length === 4 &&
    values.every((n, i) => Number.isFinite(n) && (i % 2 ? n >= 0 && n <= 10 : n > 0 && n <= 1000));

  function calculate([earned, prior, left, target]) {
    const total = earned + left;
    const required = (target * total - prior * earned) / left;
    const max = (prior * earned + 10 * left) / total;
    // Round a minimum up to a hundredth, allowing for floating point arithmetic.
    const floor = Math.max(0, Math.ceil((required - 1e-9) * 100) / 100);
    return { floor, max, reachable: required <= 10 + 1e-9 };
  }
  function result(values) {
    if (!valid(values)) {
      return '<p>Enter your graded credits, credits left and both CGPAs to find the average you need.</p>';
    }
    const { floor, max, reachable } = calculate(values);
    const best = (Math.floor((max + 1e-9) * 100) / 100).toFixed(2);
    const headline = reachable ? 'Average needed on remaining credits' : 'Highest attainable CGPA';
    const score = reachable ? floor.toFixed(2) : best;
    const detail = !reachable ? 'Your target exceeds the maximum even with 10 on all remaining credits. Try a lower target.'
      : floor === 0 ? 'Your completed points already cover this target. You still need to pass each required course.'
      : 'Minimum rounded up to two decimals. With 10 on all remaining credits, your final CGPA could reach '+best+'.';
    return `<small>${headline}</small><strong>${score}<span> / 10</span></strong><p>${detail}</p>`;
  }

  function calculator(ui) {
    const saved = ui.data().degree;
    const values = draft || saved || [];
    return `<section class="ai-card dg-calculator">
      <div class="ai-head"><h2>${ui.icon('chart')}CGPA target</h2></div>
      <p>Use the credited courses on your transcript and your college’s degree requirements.</p>
      <form id="dgForm">
        <div class="dg-fields">${names.map((name, i) => `<label>${name}
          <input name="degree${i}" type="number" inputmode="decimal" step="0.01"
            min="${i%2 ? 0 : 0.01}" max="${i%2 ? 10 : 1000}" required
            value="${ui.esc(String(values[i] ?? ''))}" placeholder="—"></label>`).join('')}</div>
        <div class="dg-result" id="dgResult" aria-live="polite">${result(values)}</div>
        <div class="ai-head">
          ${ui.button('degreeSave','Save CGPA plan on this device',ui.icon('save')+'Save plan','ai-primary')}
          ${ui.button('degreeUndo','Restore saved inputs',saved ? 'Revert edits' : 'Clear inputs','ai-link')}
        </div>
      </form>
      <details><summary>How the estimate works</summary>
        <p>Multiply your target by total degree credits. Subtract your current CGPA times completed credits, then divide by credits remaining.</p>
        <p>Use only credits counted toward CGPA. This assumes credit weighting on a 10-point scale. Retakes, grade replacement and college rounding rules can change the result.</p>
      </details>
      <div class="ai-foot">${ui.go('college','Estimate this semester’s SGPA')}</div>
    </section>`;
  }
  function tasks(ui, term) {
    const current = ui.ctx.todayStr();
    return term.actions.map(([kind,title,detail,min], i) => {
      const added = ui.data().custom.some(item => item.date === current && item.title === title);
      const glyph = kind === 'projects' ? 'code' : kind;
      const label = {college:'Coursework',oss:'Open source',projects:'Project',career:'Career'}[kind];
      return `<div class="dg-task">
        <span class="ai-tile ai-${glyph}">${ui.icon(glyph)}</span>
        <div class="ai-copy">
          <small>${label} · ${min} min</small>
          <strong>${ui.esc(title)}</strong>
          <p>${ui.esc(detail)}</p>
        </div>
        ${added ? ui.button('go:home','Open Today',ui.icon('check')+'Added','ai-link') :
          ui.button('degreeAdd:'+i,'Add to Today · '+title,ui.icon('plus')+'Today','ai-soft')}
      </div>`;
    }).join('');
  }
  function page(ui) {
    const { worlds } = window.learningAtlas;
    const skill = ui.data().topics||{};
    const completed = w => w.topics.filter(l => !!skill[l.id]).length;
    const term = plan[selected], world = worlds[selected], done = completed(world);
    const next = world.topics.find(l => !skill[l.id]);
    return `<div class="dg-page">
      <div class="ai-head"><div><h1>Degree plan</h1>
      <p>Choose a semester to explore its suggested goals. Move at your pace.</p></div>
      ${ui.go('college','Coursework')}</div>
      <nav class="dg-track" aria-label="Suggested semester milestones">
        ${worlds.map((w, i) => {
          const count = completed(w);
          return `<button type="button" data-ai="degreeTerm:${i}" aria-pressed="${i===selected}" aria-label="Semester ${i+4}, ${ui.esc(w.name)}, ${count} of ${w.topics.length} topics">
            <span class="dg-index">${count===w.topics.length ? ui.icon('check') : i+4}</span>
            <b>${ui.esc(w.name)}</b><small>${count}/${w.topics.length} <span>topics</span></small>
          </button>`;
        }).join('')}
      </nav>
      <div class="dg-layout">
        <div class="dg-main">
          <section class="ai-card dg-stage">
            <div class="dg-label">Semester ${selected+4} · ${ui.esc(world.name)}</div>
            <h2>${ui.esc(term.title)}</h2><p>${ui.esc(term.outcome)}</p>
            <div class="ai-head"><b>Skill progress</b><small>${done} / ${world.topics.length} topics</small></div>
            ${ui.bar(done*100/world.topics.length)}
            <div class="dg-next"><div class="ai-copy">
              <small>${next ? 'Next topic' : 'Region complete'}</small><strong>${next ? ui.esc(next.title) : 'Review your work'}</strong>
            </div>${ui.button('region:'+selected,'Open '+world.name,(next ? 'Start' : 'Review')+ui.icon('arrow'),'ai-primary')}</div>
          </section>
          <section class="ai-card dg-actions"><div class="ai-head"><h2>Take the next step</h2>${ui.go('home','Today')}</div>
            ${tasks(ui,term)}
          </section>
        </div>
        ${calculator(ui)}
      </div>
    </div>`;
  }

  const inputs = form => names.map((_,i) => form.elements['degree'+i].valueAsNumber);
  document.addEventListener('input', event => {
    const form = event.target.form;
    if (form?.id !== 'dgForm') return;
    const values = inputs(form);
    draft = values.map(n => Number.isFinite(n) ? n : '');
    form.querySelector('#dgResult').innerHTML = result(values);
  });
  document.addEventListener('submit', event => {
    if (event.target.id !== 'dgForm') return;
    event.preventDefault();
    event.target.querySelector('[data-ai="degreeSave"]').click();
  });
  function act(action, arg, ui) {
    switch (action) {
      case 'degreeTerm':
        if (!plan[Number(arg)]) return false;
        selected = Number(arg);
        ui.refresh();
        document.querySelector(`[data-ai="degreeTerm:${selected}"]`)?.focus({preventScroll:true});
        break;
      case 'degreeAdd': {
        const task = plan[selected].actions[Number(arg)];
        if (!task) return false;
        ui.addCustom(task[1],task[3]);
        break;
      }
      case 'degreeSave': {
        const form = document.getElementById('dgForm');
        if (!form?.reportValidity()) return true;
        const values = inputs(form);
        if (!valid(values)) return true;
        const planner = ui.data();
        const old = planner.degree;
        planner.degree = values;
        if (ui.persist()) {
          draft = null;
          ui.refresh();
          ui.showToast('CGPA plan saved on this device');
        } else if (old) planner.degree = old;
        else delete planner.degree;
        break;
      }
      case 'degreeUndo':
        draft = null;
        ui.refresh();
        break;
      default: return false;
    }
    return true;
  }
  return {page,act,valid,reset(){selected = 0; draft = null;}};
})();
