(() => {
  if (window.rzRestock) return;
  window.rzRestock = true;
  const preview = () => new URLSearchParams(location.search).has('restock'); // test with ?restock

  function update() {
    const info = document.querySelector('.product-info');
    if (!info) return;
    const buttons = [...info.querySelectorAll('button, a')].filter(el => el.getClientRects().length && !el.closest('.rz-restock'));
    const notify = buttons.find(el => /notify me/i.test(el.textContent));
    const soldOut = buttons.find(el => /sold ?out|out of stock/i.test(el.textContent));
    const anchor = notify || soldOut;
    let box = info.querySelector('.rz-restock');

    if (!anchor && !preview()) { box?.remove(); return; }
    const size = info.querySelector('.product-option--SIZE input:checked + label')?.textContent.trim() || '';
    const mode = (notify ? 'notify' : 'contact') + size;
    if (box?.dataset.mode === mode) return;
    box?.remove();

    if (!document.getElementById('rz-restock-css')) {
      const style = document.createElement('style');
      style.id = 'rz-restock-css';
      style.textContent = `
        .rz-restock{margin:12px 0;border:2px solid #FFD400;border-radius:10px;overflow:hidden;font:15px/1.5 system-ui,sans-serif}
        .rz-restock summary{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:52px;padding:8px 14px;cursor:pointer;font-weight:700;list-style:none}
        .rz-restock summary::-webkit-details-marker{display:none}
        .rz-restock summary::after{content:"+";font-size:26px;transition:transform .25s}
        .rz-restock[open] summary::after{transform:rotate(45deg)}
        .rz-restock div{padding:0 14px 16px}
        .rz-restock .rz-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border:0;border-radius:6px;background:#FFD400;color:#111;font-weight:700;cursor:pointer;text-decoration:none;transition:transform .2s}
        .rz-restock .rz-go:hover{transform:translateY(-2px)}
        @media (prefers-reduced-motion:no-preference){.rz-restock[open] div{animation:rz-drop .3s ease}@keyframes rz-drop{from{opacity:0;transform:translateY(-10px)}}}`;
      document.head.append(style);
    }

    box = document.createElement('details');
    box.className = 'rz-restock';
    box.dataset.mode = mode;
    box.open = true;
    box.innerHTML = '<summary>Rooterz is working to get your size…</summary><div><p></p></div>';
    const text = box.querySelector('p');
    text.textContent = (size ? 'Size ' + size + ' is sold out. ' : 'This item is sold out. ') + 'Where can we tell you when it’s back?';
    const go = document.createElement(notify ? 'button' : 'a');
    go.className = 'rz-go';
    if (notify) {
      go.type = 'button';
      go.textContent = 'Enter my email';
      go.addEventListener('click', event => { event.preventDefault(); notify.click(); });
    } else {
      go.href = '/contact';
      go.textContent = 'Send us your email';
    }
    box.querySelector('div').append(go);

    if (anchor) anchor.before(box); else info.append(box);
  }

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; update(); }, 200);
  };
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class', 'hidden', 'style']
  });
  document.addEventListener('change', schedule);
  schedule();
})();
