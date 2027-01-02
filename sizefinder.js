(() => {
  if (window.rzSize) return;
  window.rzSize = true;
  const num = t => { const m = t.trim().match(/^(\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+))?/); return m ? +m[1] + (m[2] ? m[2] / m[3] : 0) : NaN; };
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

  const css = `
    .rz-sf-open{width:100%;min-height:48px;margin:10px 0;border:2px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:700 15px system-ui,sans-serif;cursor:pointer}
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
    const state = { cm: 170, kg: 65, fit: 0, metric: false };
    const small = /one size larger|size up/i.test(document.querySelector('#main-content')?.textContent || '');
    const order = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];

    // Starting estimate from height and weight, adjusted for fit and small items
    function pick() {
      let i = 1 + [55, 68, 80, 92, 105, 118].filter(limit => state.kg >= limit).length;
      if (state.cm >= 188) i++;
      if (state.cm < 160) i--;
      i += state.fit + (small ? 1 : 0);
      return rows.find(r => order.indexOf(r.size) >= i) || rows[rows.length - 1];
    }
    const height = () => { const t = Math.round(state.cm / 2.54); return state.metric ? state.cm + ' cm' : Math.floor(t / 12) + "' " + (t % 12) + '"'; };
    const weight = () => state.metric ? state.kg + ' kg' : Math.round(state.kg * 2.2046) + ' lb';

    function render(step) {
      box.classList.remove('done');
      box.innerHTML = `<div class="top"><strong>Find my size</strong><span>Live estimate<span class="live"></span></span></div>
        <div class="bar"><i class="on"></i><i class="${step > 1 ? 'on' : ''}"></i></div><div class="step"></div>`;
      const body = box.querySelector('.step');
      const $ = q => body.querySelector(q);
      const live = () => { box.querySelector('.live').textContent = pick().size; };
      if (step === 1) {
        body.innerHTML = `<div class="row"><button type="button" class="us" aria-pressed="${!state.metric}">in · lb</button><button type="button" class="eu" aria-pressed="${state.metric}">cm · kg</button></div>
          <label>Height <span class="h"></span><input type="range" class="rh" min="140" max="205" value="${state.cm}"></label>
          <label>Weight <span class="k"></span><input type="range" class="rk" min="40" max="140" value="${state.kg}"></label>
          <button type="button" class="go wide">Continue</button>`;
        const show = () => { $('.h').textContent = height(); $('.k').textContent = weight(); live(); };
        $('.rh').oninput = e => { state.cm = +e.target.value; show(); };
        $('.rk').oninput = e => { state.kg = +e.target.value; show(); };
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
      const row = pick();
      box.classList.add('done');
      box.innerHTML = `<div class="step" role="status"><p>✓ Rooterz recommends</p><span class="big">${row.size}</span>
        <p>Garment width ${row.w}" · length ${row.l}"</p>
        <button type="button" class="go wide">Select size ${row.size}</button><button type="button" class="wide back">Start over</button>
        <small>This is an estimate. Compare with the size guide: we don’t accept sizing returns.</small></div>`;
      box.querySelector('.back').onclick = () => render(1);
      box.querySelector('.go').onclick = () => {
        labels().find(x => x.textContent.trim() === row.size)?.click();
        box.querySelector('.go').textContent = 'Size ' + row.size + ' selected ✓';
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
  }

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; mount(); }, 300);
  }).observe(document.documentElement, { childList: true, subtree: true });
  mount();
})();
