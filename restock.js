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
    const mode = notify ? 'notify' : 'contact';
    if (box?.dataset.mode === mode) return;
    box?.remove();

    box = document.createElement('div');
    box.className = 'rz-restock';
    box.dataset.mode = mode;
    box.setAttribute('role', 'status');
    box.style.cssText = 'margin:12px 0;padding:14px;border:1px solid currentColor;border-radius:6px;font:15px/1.5 system-ui,sans-serif';
    box.innerHTML = '<strong>Rooterz is working to get your size…</strong><br>' + (notify
      ? 'Tap “Notify me” and leave your email. We’ll let you know when it’s back.'
      : 'Want to know when it’s back? <a href="/contact" style="text-decoration:underline">Send us your email, product and size.</a>');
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
