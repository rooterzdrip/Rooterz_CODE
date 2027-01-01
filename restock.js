(() => {
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzVBDzl6UmgiunDK2aadi33BjTD9EDFPJzEqpQq3t0DiWuB9dNjU0hyhcRVR5-E67HF/exec';

  if (window.rzRestock) return;
  window.rzRestock = true;

  const preview = () => new URLSearchParams(location.search).has('restock');

  const style = document.createElement('style');
  style.textContent = `
    .rz-rs{margin:12px 0;padding:16px;border:2px solid #FFD400;border-radius:10px;text-align:center;font:15px/1.5 system-ui,sans-serif;transition:background .35s,border-color .35s}
    .product-info__cta.rz-rs-active{display:block!important}
    .product-info__cta.rz-rs-active > :not(.rz-rs){display:none!important}
    .product-info__cta.rz-rs-active > .rz-rs{box-sizing:border-box;width:100%;max-width:none;margin:0}
    .rz-rs p{margin:6px 0 12px}
    .rz-rs button,.rz-rs input{box-sizing:border-box;width:100%;min-height:48px;border-radius:6px;font:700 16px system-ui,sans-serif}
    .rz-rs button{border:0;background:#FFD400;color:#111;cursor:pointer}
    .rz-rs input{margin-bottom:10px;padding:0 14px;border:1px solid #888;background:#fff;color:#111}
    .rz-rs [hidden]{display:none}
    .rz-rs.done{background:#178a45;border-color:#178a45;color:#fff}
    .rz-rs .check{display:block;font-size:44px;line-height:1.2}
    @media (prefers-reduced-motion:no-preference){
      .rz-rs form{animation:rz-down .4s ease}
      .rz-rs .check{animation:rz-pop-in .45s ease}
      @keyframes rz-down{from{opacity:0;transform:translateY(-14px)}}
      @keyframes rz-pop-in{from{opacity:0;transform:scale(.2)}70%{transform:scale(1.3)}}
    }`;

  function build(data) {
    const box = document.createElement('div');
    box.className = 'rz-rs';
    box.dataset.key = data.url + data.size;

    box.innerHTML = `
      <strong>Rooterz is working to get your size…</strong>
      <p class="msg" role="status"></p>
      <button type="button" class="start">Send us your email</button>
      <form hidden>
        <input type="email" required autocomplete="email"
          placeholder="Your email" aria-label="Email">
        <button type="submit">Send</button>
      </form>`;

    const $ = selector => box.querySelector(selector);
    $('.msg').textContent =
      (data.size ? 'Size ' + data.size + ' is sold out. ' : 'This item is sold out. ') +
      'Where can we tell you when it’s back?';

    $('.start').onclick = () => {
      $('.start').hidden = true;
      $('form').hidden = false;
      $('input').focus();
    };

    $('form').addEventListener('submit', async event => {
      event.preventDefault();
      event.stopPropagation();

      const button = $('form button');
      button.disabled = true;
      button.textContent = 'Sending…';

      try {
        const body = new URLSearchParams({
          email: $('input').value.trim(),
          ...data
        });

        const response = await fetch(ENDPOINT, { method: 'POST', body });
        const reply = await response.text();
        if (reply !== 'OK') throw new Error();

        box.classList.add('done');
        box.innerHTML =
         '<span class="check">✓</span><strong role="status" style="color:#fff!important">We’ll be in touch</strong>';
      } catch {
        button.disabled = false;
        button.textContent = 'Send';
        $('.msg').textContent = 'We couldn’t save your email. Please try again.';
      }
    });

    return box;
  }

  function update() {
    const info = document.querySelector('.product-info');
    const cta = info?.querySelector('[data-product="cta"]');
    if (!cta) return;

    const buyButton = cta.querySelector('[data-product="add"]');
    const label = buyButton?.textContent || '';
    const soldOut = /sold\s*out|out\s+of\s+stock|notify\s+me/i.test(label);
    const box = cta.querySelector(':scope > .rz-rs');

    if (!soldOut && !preview()) {
      box?.remove();
      cta.classList.remove('rz-rs-active');
      return;
    }

    const data = {
      product: document.querySelector('#main-content h1')?.textContent.trim() || document.title,
      size: info.querySelector('.product-option--SIZE input:checked + label')?.textContent.trim() || '',
      url: location.origin + location.pathname
    };

    if (box?.dataset.key !== data.url + data.size) {
      box?.remove();
      if (!style.isConnected) document.head.append(style);
      cta.prepend(build(data));
    }

    cta.classList.add('rz-rs-active');
  }

  let queued = false;

  const schedule = () => {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      update();
    }, 300);
  };

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['disabled', 'class', 'hidden']
  });

  document.addEventListener('change', schedule);
  schedule();
})();
