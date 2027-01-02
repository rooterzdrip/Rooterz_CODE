(() => {
  if (window.rzSize) return;
  window.rzSize = true;
  // Reads "26", "26.5", "26 1/2" or "261/2"; converts cm to inches
  const num = t => { const m = t.trim().match(/^(\d+?(?:\.\d+)?)\s*(?:(\d)\/(\d))?$/); if (!m) return NaN; const v = +m[1] + (m[2] ? m[2] / m[3] : 0); return v > 40 ? v / 2.54 : v; };
  const labels = () => [...document.querySelectorAll('.product-info .product-option--SIZE .radio-button__label')];

  // Reads the size guide that the product page already has (inches)
  function chart() {
    for (const table of document.querySelectorAll('table')) {
      const rows = [...table.rows].map(r => [...r.cells].map(c => c.textContent.trim()));
      const head = (rows[0] || []).map(h => h.toLowerCase());
      const w = head.indexOf('width'), l = head.indexOf('length');
      if (w < 0 || l < 0) continue;
      const offered = labels().map(x => x.textContent.trim());
      return rows.slice(1).map(r => ({ size: r[0], w: num(r[w]), l: num(r[l]) }))
        .filter(r => offered.includes(r.size) && r.w && r.l);
    }
    return [];
  }

  const KEY = 'rooterz.size.v2';
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  // Approximate chest (in) from height, weight and gender (rule of thumb)
  const chest = s => s.g === 'f' ? 36 + 0.28 * (s.kg - 60) - 0.03 * (s.cm - 163) : 38 + 0.26 * (s.kg - 70) - 0.03 * (s.cm - 175);

  // Compares that body with THIS product's size chart
  function pick(state, rows) {
    const runsSmall = /runs small|run a bit tight|one size larger/i.test(document.querySelector('#main-content')?.textContent || '');
    const ease = [2, 4, 8][state.fit + 1] + (runsSmall ? 1 : 0); // extra room around the chest
    const width = (chest(state) + ease) / 2;                       // flat garment width needed
    const length = state.cm / 2.54 * (state.g === 'f' ? 0.38 : 0.40);
    const sorted = [...rows].sort((a, b) => a.w - b.w);
    const row = sorted.find(r => r.w >= width - 0.25 && r.l >= length - 1.5);
    return row ? { ...row, fits: true } : { ...sorted[sorted.length - 1], fits: false };
  }
  const preselected = new Set();
  const isOut = size => { const l = labels().find(x => x.textContent.trim() === size); return !!(l?.control || l?.previousElementSibling)?.disabled; };
  function note(option, size) {
    let p = option.parentElement.querySelector('.rz-sf-note');
    if (!p) { p = document.createElement('div'); p.className = 'rz-sf-note'; p.setAttribute('role', 'status'); option.after(p); }
    p.textContent = '✓ Size ' + size + ' recommended by Rooterz · Find my size' + (isOut(size) ? ' (currently sold out)' : '');
  }

  const css = `
    .rz-sf-open{min-height:44px;margin-left:auto;padding:0 18px;border-radius:99px!important;border:2px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:700 15px system-ui,sans-serif;cursor:pointer}
    .rz-sf-note{margin:10px 0;padding:14px;border-radius:10px;background:#178a45;color:#fff;text-align:center;font:700 15px system-ui,sans-serif}
    .rz-sf-open,.rz-sf button{transition:transform .2s,background .2s,color .2s,border-color .2s}
    .rz-sf-open:hover,.rz-sf-open:focus-visible,.rz-sf button:hover,.rz-sf button:focus-visible,.rz-sf.done button:hover{transform:scale(1.05);background:#FFD400!important;color:#111!important;border-color:#FFD400!important}
    .rz-sf .gender{display:flex;align-items:center;justify-content:center;gap:12px;margin:8px 0;font-weight:700}
    .rz-sf .switch{width:64px;min-height:34px;height:34px;padding:3px;border:0;border-radius:99px;background:#111}
    .rz-sf .switch i{display:block;width:28px;height:28px;border-radius:50%;background:#fff;transition:transform .25s}
    .rz-sf .switch[aria-checked="true"] i{transform:translateX(30px)}
    @media (prefers-reduced-motion:reduce){.rz-sf-open,.rz-sf button,.rz-sf .switch i{transition:none}}
    .rz-sf{box-sizing:border-box;width:100%;margin-bottom:12px;padding:18px;border:2px solid #111;border-radius:14px;background:#fff;color:#111;font:15px/1.5 system-ui,sans-serif;text-align:center;transition:background .4s,border-color .4s,color .4s}
    .rz-sf .top{display:flex;justify-content:space-between;align-items:center;text-align:left}
    .rz-sf .live{display:block;font-size:44px;font-weight:900;line-height:1}
    .rz-sf .bar{display:flex;gap:6px;margin:12px 0}
    .rz-sf .bar i{flex:1;height:4px;border-radius:4px;background:#ddd}
    .rz-sf .bar i.on{background:#111}
    .rz-sf button{min-height:48px;border:1px solid #111;border-radius:8px;background:transparent;color:inherit;font:700 15px system-ui,sans-serif;cursor:pointer}
    .rz-sf .wide{width:100%;margin-top:10px}
    .rz-sf .go,.rz-sf button[aria-pressed="true"]{background:#111;color:#fff}
    .rz-sf .row{display:flex;gap:8px;margin:8px 0}.rz-sf .row button{flex:1}
    .rz-sf label{display:block;margin-top:12px;font-weight:700;text-align:left}
    .rz-sf input[type=range]{width:100%;min-height:36px;accent-color:#111}
    .rz-sf.done{background:#178a45;border-color:#178a45;color:#fff}
    .rz-sf.done button{border-color:#fff}.rz-sf.done .go{background:#fff;color:#11612f}
    .rz-sf .big{display:block;font-size:84px;font-weight:900;line-height:1.1}
    .rz-sf small{display:block;margin-top:12px}
    @media (prefers-reduced-motion:no-preference){.rz-sf{animation:rz-sf-open .35s ease}.rz-sf .step{animation:rz-sf-step .3s ease}
      @keyframes rz-sf-open{from{opacity:0;transform:translateY(-12px)}}@keyframes rz-sf-step{from{opacity:0;transform:translateX(24px)}}}`;

  const theme = `
    .rz-sf{border:3px solid #FFD400;background:linear-gradient(180deg,#fff8d1,#fff 45%);box-shadow:0 12px 30px #0002}
    .rz-sf .live{color:#111;background:#FFD400;border-radius:10px;padding:4px 14px;text-align:center}
    .rz-sf .figure{color:#2446d8}
    .rz-sf .bar i.on{background:#FFD400}
    .rz-sf button{border:2px solid #2446d8;color:#2446d8;border-radius:99px}
    .rz-sf button[aria-pressed="true"]{background:#2446d8;color:#fff}
    .rz-sf .go{background:#FFD400;border-color:#FFD400;color:#111}
    .rz-sf .switch{background:#2446d8;border:0}
    .rz-sf .switch[aria-checked="true"]{background:#d6337c}
    .rz-sf input[type=range]{accent-color:#2446d8}
    .rz-sf button:hover,.rz-sf button:focus-visible{background:#111!important;color:#FFD400!important;border-color:#111!important}
    .rz-sf button.cancel{border-color:#999;color:#555;background:#fff}
    .rz-sf button.cancel:hover,.rz-sf button.cancel:focus-visible{transform:scale(1.05);background:#d92d20!important;border-color:#d92d20!important;color:#fff!important}
    .rz-sf.done{background:#178a45;border-color:#178a45}
    .rz-sf.done button{color:#fff;border-color:#fff}
    .rz-sf.done .go{background:#fff;color:#11612f}
    .rz-sf.done button.cancel{background:transparent;color:#fff}`;

  function toggle(button) {
    const option = button.closest('.product-option--SIZE');
    const open = option.parentElement.querySelector('.rz-sf');
    if (open) { open.remove(); button.setAttribute('aria-expanded', 'false'); return; }
    const rows = chart();
    if (!rows.length) return;
    const box = document.createElement('div');
    box.className = 'rz-sf';
    // Keep the panel's controls from reaching the product form
    ['change', 'input'].forEach(t => box.addEventListener(t, e => e.stopPropagation()));
    const state = { g: 'm', cm: 170, kg: 65, fit: 0, metric: false, ...saved() };
    const height = () => { const t = Math.round(state.cm / 2.54); return state.metric ? state.cm + ' cm' : Math.floor(t / 12) + "' " + (t % 12) + '"'; };
    const weight = () => state.metric ? state.kg + ' kg' : Math.round(state.kg * 2.2046) + ' lb';

    function render(step) {
      box.classList.remove('done');
      box.innerHTML = `<div class="top"><strong>Find my size</strong><span>Live estimate<span class="live"></span></span></div>
        <svg viewBox="0 0 80 154" height="150" aria-hidden="true"><line x1="4" y1="151" x2="76" y2="151" stroke="currentColor"/>
          <g class="figure" fill="currentColor"><circle cx="40" cy="14" r="11"/><path class="torso"/></g></svg>
        <div class="bar">${[1, 2, 3, 4].map(n => `<i class="${n <= step ? 'on' : ''}"></i>`).join('')}</div><div class="step"></div><button type="button" class="wide cancel">✕ Cancel</button>`;
      const body = box.querySelector('.step');
      const $ = q => body.querySelector(q);
      const live = () => {
        box.querySelector('.torso').setAttribute('d', state.g === 'f'
          ? 'M32 28h16q8 0 9 8l8 42q-4 4-7 0l-10-31-2 14 9 24H45l-1 62q-4 4-8 0l-1-62H25l9-24-2-14-10 31q-3 4-7 0l8-42q1-8 9-8z'
          : 'M28 28h24q9 0 11 9l6 42q-4 4-8 0l-8-32-2 34-2 66q-5 4-9 0l-2-56-2 56q-4 4-9 0l-2-66-2-34-8 32q-4 4-8 0l6-42q2-9 11-9z');
        box.querySelector('.live').textContent = pick(state, rows).size;
        const wide = Math.min(1.5, Math.max(0.75, Math.sqrt(state.kg / (state.cm / 100) ** 2 / 22)));
        box.querySelector('.figure').setAttribute('transform', `translate(40 150) scale(${wide * state.cm / 205} ${state.cm / 205}) translate(-40 -150)`);
      };
      const units = `<div class="row"><button type="button" class="us" aria-pressed="${!state.metric}">in · lb</button><button type="button" class="eu" aria-pressed="${state.metric}">cm · kg</button></div>`;
      const next = '<button type="button" class="go wide">' + (step === 4 ? 'Find my size' : 'Continue') + '</button>' +
        (step > 1 ? '<button type="button" class="wide back">← Back</button>' : '');
      if (step === 1) {
        body.innerHTML = `<p><strong>What’s your gender?</strong></p>
          <div class="gender"><span>Male</span><button type="button" class="switch" role="switch" aria-checked="${state.g === 'f'}" aria-label="Female"><i></i></button><span>Female</span></div>` + next;
        $('.switch').onclick = () => { state.g = state.g === 'f' ? 'm' : 'f'; $('.switch').setAttribute('aria-checked', state.g === 'f'); live(); };
      } else if (step === 2 || step === 3) {
        const tall = step === 2;
        body.innerHTML = `<p><strong>${tall ? 'How tall are you?' : 'How much do you weigh?'}</strong></p>` + units +
          `<label><span class="value"></span><input type="range" min="${tall ? 140 : 40}" max="${tall ? 205 : 140}" value="${tall ? state.cm : state.kg}" aria-label="${tall ? 'Height' : 'Weight'}"></label>` + next;
        const show = () => { $('.value').textContent = tall ? height() : weight(); live(); };
        $('input').oninput = e => { state[tall ? 'cm' : 'kg'] = +e.target.value; show(); };
        $('.us').onclick = () => { state.metric = false; render(step); };
        $('.eu').onclick = () => { state.metric = true; render(step); };
        show();
      } else {
        body.innerHTML = '<p><strong>How do you like your clothes to fit?</strong></p><div class="row">' +
          [['Fitted', -1], ['Regular', 0], ['Oversized', 1]].map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="${state.fit === v}">${n}</button>`).join('') +
          '</div>' + next;
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { state.fit = +b.dataset.v; render(4); });
      }
      $('.go').onclick = () => (step === 4 ? result() : render(step + 1));
      if (step > 1) $('.back').onclick = () => render(step - 1);
      live();
    }

    function result() {
      const row = pick(state, rows);
      box.classList.add('done');
      box.innerHTML = `<div class="step" role="status"><p>✓ Rooterz recommends</p><span class="big">${row.size}</span>
        <p>Garment width ${+row.w.toFixed(1)}" · length ${+row.l.toFixed(1)}"</p>
        ${row.fits ? '' : '<p>This is the largest size, and it may fit tighter than you want.</p>'}
        <button type="button" class="go wide">Select size ${row.size}</button><button type="button" class="wide back">Start over</button>
        <small>Based on this product’s size chart and an estimate of your body. Check the chart: we don’t accept sizing returns.</small></div><button type="button" class="wide cancel">✕ Cancel</button>`;
      box.querySelector('.back').onclick = () => render(1);
      box.querySelector('.go').onclick = () => {
        labels().find(x => x.textContent.trim() === row.size)?.click();
        box.querySelector('.go').textContent = 'Size ' + row.size + (isOut(row.size) ? ' saved · sold out' : ' selected ✓');
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
        preselected.add(location.pathname);
        note(option, row.size);
        // Show the confirmation for a moment, then close with an animation
        box.style.pointerEvents = 'none';
        const done = () => { box.remove(); button.setAttribute('aria-expanded', 'false'); button.focus({ preventScroll: true }); };
        setTimeout(() => {
          if (!box.isConnected) return;
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
          box.style.overflow = 'hidden';
          box.animate([
            { height: box.offsetHeight + 'px', opacity: 1, transform: 'scale(1)' },
            { height: '0px', opacity: 0, transform: 'scale(.9)', paddingTop: 0, paddingBottom: 0, marginBottom: 0, borderWidth: 0 }
          ], { duration: 450, easing: 'ease-in-out', fill: 'forwards' }).onfinish = done;
        }, 700);
      };
    }

    box.addEventListener('click', e => {
      if (!e.target.closest('.cancel')) return;
      box.remove();
      button.setAttribute('aria-expanded', 'false');
      button.focus();
    });
    render(1);
    option.after(box);
    button.setAttribute('aria-expanded', 'true');
  }

  function mount() {
    const first = labels()[0];
    const option = first?.closest('.product-option--SIZE');
    if (!option || option.parentElement.querySelector('.rz-sf-open') || !chart().length) return;
    if (!document.getElementById('rz-sf-css')) {
      const style = document.createElement('style');
      style.id = 'rz-sf-css';
      style.textContent = css + theme;
      document.head.append(style);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rz-sf-open';
    button.textContent = '📏 Find my size';
    button.setAttribute('aria-expanded', 'false');
    button.onclick = () => toggle(button);
    let row = first.parentElement;
    while (row !== option && !labels().every(l => row.contains(l))) row = row.parentElement;
    row.style.cssText += ';display:flex;flex-wrap:wrap;align-items:center;gap:8px';
    row.append(button);

    // Pre-select the recommended size on other products
    const profile = saved();
    if (!profile) return;
    const size = pick(profile, chart()).size;
    const label = labels().find(x => x.textContent.trim() === size);
    const input = label?.control || label?.previousElementSibling;
    if (!label) return;
    if (input?.disabled) { note(option, size); return; }
    if (!preselected.has(location.pathname)) { preselected.add(location.pathname); label.click(); note(option, size); }
    else if (input?.checked) note(option, size);
  }

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; mount(); }, 300);
  }).observe(document.documentElement, { childList: true, subtree: true });
  mount();
})();
