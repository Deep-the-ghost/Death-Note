// Public release notes only. Network access starts with the learner's Check button.
window.techRadar = (() => {
  const projects = [
    { id: 'react', name: 'React', repo: 'react/react', icon: 'code', field: 'Frontend',
      watch: 'Watch for changes to rendering, forms and the way a page loads.',
      lab: 'Profile a list of 100 messages. Compare render time before and after moving draft state into the input component.', min: 20 },
    { id: 'transformers', name: 'Transformers', repo: 'huggingface/transformers', icon: 'brain', field: 'Language models',
      watch: 'Follow new model support and changes to tokenizers or generation.',
      lab: 'Tokenize the same question in two languages with a local tokenizer. Compare token counts and estimate the cost of 100 prompts.', min: 25 },
    { id: 'fastapi', name: 'FastAPI', repo: 'fastapi/fastapi', icon: 'bolt', field: 'Backend',
      watch: 'Check request validation, streaming and compatibility with Python.',
      lab: 'Send one valid and one malformed request to a practice endpoint. Add a test for each status code and response shape.', min: 20 },
    { id: 'pytorch', name: 'PyTorch', repo: 'pytorch/pytorch', icon: 'fire', field: 'Deep learning',
      watch: 'Look for changes to tensor operations, memory use and inference speed.',
      lab: 'Time 20 CPU forward passes of a small model in evaluation mode, with and without inference_mode. Compare medians and output values.', min: 30 }
  ];
  const key = 'dn:radar:github:v1';
  const validTag = tag => typeof tag === 'string' && /^[a-z\d][\w.+-]{0,99}$/i.test(tag);
  const validDate = stamp => typeof stamp === 'string' && Number.isFinite(Date.parse(stamp));
  const displayDate = (stamp, withTime = false) => new Date(stamp).toLocaleString('en-GB', {
    day:'numeric', month:'short', year:'numeric', ...(withTime ? { hour:'2-digit', minute:'2-digit' } : {})
  });

  function readCache() {
    const result = {};
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      for (const {id} of projects) {
        const row = saved?.[id];
        if (validTag(row?.tag) && validDate(row.date) && validDate(row.checked) &&
            typeof row.name === 'string' && typeof row.note === 'string') result[id] = row;
      }
    } catch { /* Private browsing or invalid cache. The manual check still works. */ }
    return result;
  }

  let releases = readCache(), failures = {}, active = null, report = '';
  const clean = str => str.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
  function excerpt(body) {
    if (typeof body !== 'string') return '';
    const lines = body.slice(0, 24000).replace(/```[\s\S]*?```/g,'').split('\n');
    for (let line of lines) {
      line = clean(line.slice(0,600))
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/<[^>]*>|https?:\/\/\S+|[`*]/g, '')
        .replace(/^[#\s>+-]+|(\s+by)?\s+@\S+.*$/gi, '')
        .replace(/\s+/g, ' ').trim();
      if (line.length < 25 || /^(new contributors|thanks|full changelog|release notes|what.s (new|changed)|install\b|see (the )?changelog)/i.test(line)) continue;
      const words = line.split(' ');
      const text = words.slice(0, 23).join(' ');
      return text.slice(0,170) + (text.length > 170 || words.length > 23 ? '…' : '');
    }
    return '';
  }

  async function latest(project, signal) {
    const response = await fetch('https://api.github.com/repos/'+project.repo+'/releases/latest', {
      signal, credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', cache:'no-store'
    });
    if (!response.ok) throw Error(String(response.status));
    const row = await response.json();
    if (!validTag(row?.tag_name) || !validDate(row?.published_at)) throw Error('Incomplete release');
    return {
      tag: row.tag_name, date: row.published_at, checked: new Date().toISOString(),
      name: typeof row.name === 'string' ? clean(row.name).slice(0,90) : '',
      note: excerpt(row.body)
    };
  }

  async function check(ui) {
    if (active) return;
    const request = active = new AbortController();
    failures = {};
    report = 'Checking four public GitHub releases…';
    ui.refresh();
    const timeout = setTimeout(() => request.abort(), 8500);
    const results = await Promise.allSettled(projects.map(p => latest(p, request.signal)));
    clearTimeout(timeout);
    if (active !== request) return;
    active = null;
    let count = 0;
    results.forEach((result,i) => {
      const id = projects[i].id;
      if (result.status === 'fulfilled') {
        releases[id] = result.value;
        count++;
      } else {
        failures[id] = ['403','429'].includes(result.reason?.message) ? 'GitHub limit reached' :
          request.signal.aborted ? 'Request timed out' : 'Could not check';
      }
    });
    report = count + ' of 4 checked successfully.' + (count < 4 ? ' Try again later or open the release notes.' : '');
    if (count) {
      try { localStorage.setItem(key, JSON.stringify(releases)); }
      catch { report += ' New results are available for this session only.'; }
    }
    if (document.getElementById('radarDesk')) ui.refresh();
  }

  const task = p => p.name + ' · ' + p.lab;
  const added = (p,ui) => ui.data().custom.some(q => q.date === ui.ctx.todayStr() && q.title === task(p));
  function card(p,ui) {
    const {icon, button, link, esc} = ui;
    const r = releases[p.id];
    const source = 'https://github.com/'+p.repo+'/releases/'+(r?'tag/'+r.tag:'latest');
    const named = r?.name && ![r.tag, p.name+' '+r.tag].includes(r.name);
    return `<article class="ai-card rd-item rd-${p.id}">
      <header><span class="rd-glyph">${icon(p.icon)}</span>
        <div><small>${p.field}</small><h3>${p.name}</h3></div>
        ${r?`<code>${esc(r.tag)}</code>`:''}
      </header>
      ${failures[p.id]?`<small class="rd-warning">${failures[p.id]}${r?' · Showing saved notes':''}</small>`:''}
      ${r?`<div class="rd-stamp">Released ${displayDate(r.date)} · Checked ${displayDate(r.checked,true)}</div>
        ${named?`<strong class="rd-name">${esc(r.name)}</strong>`:''}
        <p>${r.note?esc(r.note):'Open the release notes for details.'}</p>`:`<p>${p.watch}</p>`}
      <div class="rd-source">${link(source,'Release notes')}</div>
      <div class="rd-practice"><small>Try it · ${p.min} min</small><p>${p.lab}</p>
        ${added(p,ui) ? button('go:home','Open Today',icon('check')+'In Today','ai-link') :
          button('radarAdd:'+p.id,'Add '+p.name+' experiment to Today',icon('plus')+'Add to Today','ai-link')}
      </div></article>`;
  }

  function page(ui) {
    return `<section id="radarDesk" aria-label="Tech radar">
      <div class="ai-card rd-banner"><div>
        <h2>Release watch</h2>
        <p>Check GitHub on demand. Pick one change to test in a practice project.</p>
        <small role="status">${report || (Object.keys(releases).length ? 'Showing the last successful checks on this device.' : 'No releases checked yet. Each check makes four public requests.')}</small>
      </div>
      ${active?'<button type="button" class="ai-soft" disabled>Checking…</button>':
        ui.button('radarCheck','Check releases on GitHub',ui.icon('reset')+'Check releases','ai-primary')}
      </div>
      <div class="rd-grid">${projects.map(p=>card(p,ui)).join('')}</div>
    </section>`;
  }
  function act(action,arg,ui) {
    if (action === 'radarCheck') { check(ui); return true; }
    if (action !== 'radarAdd') return false;
    const p = projects.find(x=>x.id===arg);
    if (p && !added(p,ui)) ui.addCustom(task(p),p.min);
    return true;
  }
  function reset() {
    active?.abort();
    active = null;
    failures = {};
    report = '';
    releases = readCache();
  }
  return {page,act,reset};
})();
