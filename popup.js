(() => {
  // Direct .mp4 URLs. Empty = reuse the page's banner video
  const VIDEO_DESKTOP = '';   // horizontal, 1920x1080
  const VIDEO_MOBILE = '';    // vertical, 720x1280
  const CODE = 'FIRST10OFF';
  const KEY = 'rooterz.popup.v1';
  const preview = new URLSearchParams(location.search).has('popup'); // test with ?popup
  if (window.rzPopup) return;
  window.rzPopup = true;

  const seen = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const remember = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
  if (!preview && (seen() || /^\/(supporters|cart)/.test(location.pathname))) return;

  const css = `
  #rz-pop{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#000;color:#fff;font-family:system-ui,sans-serif;overflow:auto}
  #rz-pop video{position:fixed;inset:0;width:100%;height:100%;object-fit:cover}
  #rz-pop .shade{position:fixed;inset:0;background:rgb(0 0 0/.55)}
  #rz-pop .box{position:relative;box-sizing:border-box;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:80px 24px 40px;text-align:center}
  #rz-pop img{width:110px;height:auto;filter:brightness(0) invert(1)}
  #rz-pop h2{margin:0;color:#fff;font-size:clamp(34px,8vw,72px);font-weight:900;line-height:1}
  #rz-pop p{margin:0;font-size:17px}
  #rz-pop input,#rz-pop .btn{box-sizing:border-box;width:min(340px,100%);min-height:48px;border:1px solid #fff;border-radius:6px;font:700 16px system-ui,sans-serif}
  #rz-pop input{padding:0 14px;background:#fff;color:#111}
  #rz-pop .btn{display:flex;align-items:center;justify-content:center;background:#FFD400;border-color:#FFD400;color:#111;cursor:pointer;text-decoration:none}
  #rz-pop .alt{background:transparent;border-color:#fff;color:#fff}
  #rz-pop .x{position:fixed;top:max(14px,env(safe-area-inset-top));right:14px;z-index:2;width:44px;height:44px;border:0;background:#0009;color:#fff;font-size:28px;cursor:pointer;border-radius:50%}
  #rz-pop .code{font-size:clamp(28px,7vw,56px);font-weight:900}
  #rz-pop [hidden]{display:none}
  #rz-pop small{opacity:.8}
  #rz-pop h2{letter-spacing:.04em;text-shadow:0 2px 18px #0008}
  #rz-pop .btn{text-transform:uppercase;letter-spacing:.08em;transition:transform .2s,background .2s,color .2s}
  #rz-pop .btn:hover{transform:translateY(-2px)}
  #rz-pop .alt:hover{background:#fff;color:#111}
  #rz-pop input:focus{outline:3px solid #FFD400;outline-offset:2px}
  #rz-pop .code{padding:14px 22px;border:2px dashed #FFD400;border-radius:8px}
  @media (prefers-reduced-motion:no-preference){
  #rz-pop .box{animation:rz-in .6s ease both}
  @keyframes rz-in{from{opacity:0;transform:translateY(24px)}}}`;

  function open() {
    const style = document.createElement('style');
    style.textContent = css;
    const pop = document.createElement('dialog');
    pop.id = 'rz-pop';
    pop.setAttribute('aria-label', 'Join Rooterz');
    pop.innerHTML = `
      <video muted loop autoplay playsinline></video><div class="shade"></div>
      <button type="button" class="x" aria-label="Close">×</button>
      <div class="box">
        <img alt="Rooterz">
        <form class="box1" style="display:contents">
          <h2>JOIN ROOTERZ</h2>
          <p>JOIN for free and get 10% off your first purchase</p>
          <input type="email" required autocomplete="email" placeholder="Your email" aria-label="Email">
          <button class="btn">GET MY CODE</button>
          <small>By joining, you agree to receive Rooterz emails.</small>
          <a class="btn alt" href="/supporters/pricing">Become a Rooterz Member</a>
        </form>
        <div class="step2" hidden style="display:contents">
          <h2 class="code">USE CODE: ${CODE}</h2>
          <button type="button" class="btn copy">COPY CODE</button>
          <p class="note"></p>
          <a class="btn alt" href="/supporters/sign_up">Create your free account</a>
        </div>
      </div>`;
    const $ = s => pop.querySelector(s);
    const form = $('form'), step2 = $('.step2');
    step2.style.display = 'none';

    const logo = document.querySelector('.header__logo-image');
    if (logo) $('img').src = logo.currentSrc || logo.src; else $('img').remove();
    const banner = document.querySelector('video.section-background__video');
    const chosen = matchMedia('(max-width: 767px)').matches ? VIDEO_MOBILE : VIDEO_DESKTOP;
    const src = chosen || (banner && (banner.currentSrc || banner.querySelector('source')?.src));
    if (src) $('video').src = src; else $('video').remove();

    const close = () => { remember(); pop.close(); pop.remove(); };
    $('.x').onclick = close;
    pop.addEventListener('cancel', remember);
    pop.querySelectorAll('a').forEach(a => a.addEventListener('click', remember));
    document.addEventListener('turbo:before-cache', () => pop.remove(), { once: true });

    form.addEventListener('submit', event => {
      event.preventDefault();
      const email = $('input').value.trim();
      // Send the email through the store's own Newsletter form
      const field = [...document.querySelectorAll('form input[type="email"]')].find(i => !pop.contains(i));
      let sent = false;
      if (field) {
        field.value = email;
        field.dispatchEvent(new Event('input', { bubbles: true }));
        if (field.form.checkValidity()) { field.form.requestSubmit(); sent = true; }
      }
      $('.note').textContent = sent
        ? 'Enter it at checkout. Create your account with the same email.'
        : 'Enter it at checkout. Create your free account to join Rooterz.';
      remember();
      form.style.display = 'none';
      step2.hidden = false;
      step2.style.display = 'contents';
    });
          $('.copy').onclick = async event => {
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(CODE);
        button.textContent = 'COPIED ✓';
        setTimeout(close, 600);
      } catch {
        button.textContent = 'Press and hold the code to copy';
      }
    };
  
    };

    document.head.append(style);
    document.body.append(pop);
    pop.showModal();
  }

  function waitForLoader() {
    if (document.documentElement.hasAttribute('data-rz-loading')) return setTimeout(waitForLoader, 200);
    setTimeout(open, 700);
  }
  if (document.readyState === 'complete') waitForLoader();
  else addEventListener('load', waitForLoader, { once: true });
})();
