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
  const NOTE = 'Size selected based on RZ SIZE FINDER';
  function note(option) {
    if (option.parentElement.querySelector('.rz-sf-note')) return;
    const p = document.createElement('p');
    p.className = 'rz-sf-note';
    p.setAttribute('role', 'status');
    p.textContent = '✓ ' + NOTE;
    option.after(p);
  }

  const css = `
    .rz-sf-open{width:100%;min-height:48px;margin:10px 0;border:2px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:700 15px system-ui,sans-serif;cursor:pointer}
    .rz-sf-note{margin:6px 0;color:#178a45;font:700 14px system-ui,sans-serif}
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

  function toggle(button) {
    const open = button.parentElement.querySelector('.rz-sf');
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
          <g class="figure" fill="currentColor"><circle cx="40" cy="14" r="11"/><path d="M30 28h20q8 0 10 8l6 42q-4 4-8 0l-7-32-1 34 3 68q-5 4-10 0l-3-56-3 56q-5 4-10 0l3-68-1-34-7 32q-4 4-8 0l6-42q2-8 10-8z"/></g></svg>
        <div class="bar"><i class="on"></i><i class="${step > 1 ? 'on' : ''}"></i></div><div class="step"></div>`;
      const body = box.querySelector('.step');
      const $ = q => body.querySelector(q);
      const live = () => {
        box.querySelector('.live').textContent = pick(state, rows).size;
        const wide = Math.min(1.5, Math.max(0.75, Math.sqrt(state.kg / (state.cm / 100) ** 2 / 22)));
        box.querySelector('.figure').setAttribute('transform', `translate(40 150) scale(${wide * state.cm / 205} ${state.cm / 205}) translate(-40 -150)`);
      };
      if (step === 1) {
        body.innerHTML = `<div class="row" role="group" aria-label="Gender"><button type="button" data-g="m" aria-pressed="${state.g === 'm'}">Male</button><button type="button" data-g="f" aria-pressed="${state.g === 'f'}">Female</button></div>
          <div class="row"><button type="button" class="us" aria-pressed="${!state.metric}">in · lb</button><button type="button" class="eu" aria-pressed="${state.metric}">cm · kg</button></div>
          <label>Height <span class="h"></span><input type="range" class="rh" min="140" max="205" value="${state.cm}"></label>
          <label>Weight <span class="k"></span><input type="range" class="rk" min="40" max="140" value="${state.kg}"></label>
          <button type="button" class="go wide">Continue</button>`;
        const show = () => { $('.h').textContent = height(); $('.k').textContent = weight(); live(); };
        $('.rh').oninput = e => { state.cm = +e.target.value; show(); };
        $('.rk').oninput = e => { state.kg = +e.target.value; show(); };
        body.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { state.g = b.dataset.g; render(1); });
        $('.us').onclick = () => { state.metric = false; render(1); };
        $('.eu').onclick = () => { state.metric = true; render(1); };
        $('.go').onclick = () => render(2);
        show();
      } else {
        body.innerHTML = '<p>How do you like it to fit?</p><div class="row">' +
          [['Fitted', -1], ['Regular', 0], ['Oversized', 1]].map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="${state.fit === v}">${n}</button>`).join('') +
          '</div><button type="button" class="go wide">Show my size</button><button type="button" class="wide back">Back</button>';
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { state.fit = +b.dataset.v; render(2); });
        $('.back').onclick = () => render(1);
        $('.go').onclick = result;
        live();
      }
    }

    function result() {
      const row = pick(state, rows);
      box.classList.add('done');
      box.innerHTML = `<div class="step" role="status"><p>✓ Rooterz recommends</p><span class="big">${row.size}</span>
        <p>Garment width ${+row.w.toFixed(1)}" · length ${+row.l.toFixed(1)}"</p>
        ${row.fits ? '' : '<p>This is the largest size, and it may fit tighter than you want.</p>'}
        <button type="button" class="go wide">Select size ${row.size}</button><button type="button" class="wide back">Start over</button>
        <small>Based on this product’s size chart and an estimate of your body. Check the chart: we don’t accept sizing returns.</small></div>`;
      box.querySelector('.back').onclick = () => render(1);
      box.querySelector('.go').onclick = () => {
        labels().find(x => x.textContent.trim() === row.size)?.click();
        box.querySelector('.go').textContent = 'Size ' + row.size + ' selected ✓';
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
        note(button.parentElement.querySelector('.product-option--SIZE'));
      };
    }

    render(1);
    button.after(box);
    button.setAttribute('aria-expanded', 'true');
  }

  function mount() {
    const first = labels()[0];
    const option = first?.closest('.product-option--SIZE');
    if (!option || option.parentElement.querySelector('.rz-sf-open') || !chart().length) return;
    if (!document.getElementById('rz-sf-css')) {
      const style = document.createElement('style');
      style.id = 'rz-sf-css';
      style.textContent = css;
      document.head.append(style);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rz-sf-open';
    button.textContent = '📏 Find my size';
    button.setAttribute('aria-expanded', 'false');
    button.onclick = () => toggle(button);
    option.after(button);

    // Pre-select the recommended size on other products
    const profile = saved();
    if (!profile) return;
    const size = pick(profile, chart()).size;
    const label = labels().find(x => x.textContent.trim() === size);
    const input = label && (label.control || label.previousElementSibling);
    if (!label || input?.disabled || option.querySelector('input:checked')) return;
    label.click();
    note(option);
  }

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; mount(); }, 300);
  }).observe(document.documentElement, { childList: true, subtree: true });
  mount();
})();
