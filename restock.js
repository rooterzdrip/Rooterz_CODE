(() => {
  const ENDPOINT = 'https://docs.google.com/spreadsheets/d/10w1N_LOlsA1dk1zR1CuAprH2wY6TQuDehkhPi6ioqO8/edit?usp=sharing'; // Google Apps Script URL (ends in /exec)
  if (window.rzRestock) return;
  window.rzRestock = true;
  const preview = () => new URLSearchParams(location.search).has('restock'); // test with ?restock
  const shown = new Set();
  let item = {};

  const style = document.createElement('style');
  style.textContent = `
    .rz-rs-open{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin:12px 0;border:2px solid #FFD400;border-radius:8px;background:#111;color:#fff;font:700 15px system-ui,sans-serif;cursor:pointer}
    #rz-rs{box-sizing:border-box;width:min(440px,calc(100% - 24px));max-height:90dvh;padding:32px 22px;border:2px solid #FFD400;border-radius:14px;background:#0d0d0f;color:#fff;text-align:center;font:16px/1.5 system-ui,sans-serif}
    #rz-rs::backdrop{background:#000b}
    #rz-rs h2{margin:0 0 10px;color:#fff;font-size:24px;font-weight:900;line-height:1.2}
    #rz-rs input,#rz-rs .go{box-sizing:border-box;width:100%;min-height:48px;margin-top:10px;border:0;border-radius:6px;font:700 16px system-ui,sans-serif}
    #rz-rs input{padding:0 14px;background:#fff;color:#111}
    #rz-rs .go{background:#FFD400;color:#111;cursor:pointer}
    #rz-rs .x{position:absolute;top:6px;right:6px;width:44px;height:44px;border:0;background:none;color:#fff;font-size:28px;cursor:pointer}
    @media (prefers-reduced-motion:no-preference){#rz-rs[open]{animation:rz-rs-in .35s ease}@keyframes rz-rs-in{from{opacity:0;transform:translateY(40px)}}}`;

  function openMenu() {
    if (document.getElementById('rz-rs') || document.getElementById('rz-pop')) return false;
    if (!style.isConnected) document.head.append(style);
    const box = document.createElement('dialog');
    box.id = 'rz-rs';
    box.innerHTML = `<button type="button" class="x" aria-label="Close">×</button>
      <h2>Rooterz is working to get your size…</h2>
      <p class="what"></p><p class="msg" role="status">Leave your email and we’ll tell you when it’s available.</p>
      <form><input type="email" name="email" required autocomplete="email" placeholder="Your email" aria-label="Email">
      <button class="go">NOTIFY ME</button></form>`;
    const $ = s => box.querySelector(s);
    const data = { ...item };
    $('.what').textContent = data.product + (data.size ? ' · Size ' + data.size : '');
    const close = () => { box.close(); box.remove(); };
    $('.x').onclick = close;
    box.addEventListener('close', () => box.remove());
    $('form').addEventListener('submit', async event => {
      event.preventDefault();
      const button = $('.go');
      button.disabled = true;
      button.textContent = 'SENDING…';
      try {
        const body = new URLSearchParams({ email: $('input').value.trim(), ...data });
        const reply = await (await fetch(ENDPOINT, { method: 'POST', body })).text();
        if (reply !== 'OK') throw new Error();
        $('form').remove();
        $('.msg').textContent = 'You’re on the list ✓';
      } catch {
        button.disabled = false;
        button.textContent = 'TRY AGAIN';
        $('.msg').textContent = 'We couldn’t save your email. Please try again.';
      }
    });
    document.body.append(box);
    box.showModal();
    return true;
  }

  function update() {
    const info = document.querySelector('.product-info');
    if (!info) return;
    const soldOut = [...info.querySelectorAll('button, a')].find(el =>
      !el.classList.contains('rz-rs-open') && el.getClientRects().length && /sold ?out|out of stock|notify me/i.test(el.textContent));
    let opener = info.querySelector('.rz-rs-open');
    if (!soldOut && !preview()) { opener?.remove(); return; }

    item = {
      product: document.querySelector('#main-content h1')?.textContent.trim() || document.title,
      size: info.querySelector('.product-option--SIZE input:checked + label')?.textContent.trim() || '',
      url: location.origin + location.pathname
    };
    if (!opener) {
      if (!style.isConnected) document.head.append(style);
      opener = document.createElement('button');
      opener.type = 'button';
      opener.className = 'rz-rs-open';
      opener.textContent = 'Notify me when it’s back';
      opener.onclick = openMenu;
      if (soldOut) soldOut.before(opener); else info.append(opener);
    }
    const key = item.url + item.size;
    if (!shown.has(key) && openMenu()) shown.add(key); // opens once per product and size
  }

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; update(); }, 300);
  };
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class', 'hidden']
  });
  document.addEventListener('change', schedule);
  schedule();
})();
