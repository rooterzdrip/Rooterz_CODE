(() => {
 const root = document.documentElement;
 if (root.dataset.rzTheme !== undefined) return;
 const storageKey = 'rooterz.theme.v1';
 const controls = [];
 try {
  root.dataset.rzTheme = localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light';
 } catch {
  root.dataset.rzTheme = 'light';
 }
 function setTheme(theme) {
  root.dataset.rzTheme = theme;
  controls.forEach(button => button.setAttribute('aria-checked', String(theme === 'dark')));
 }
 function addSwitch(list, mobile) {
  if (!list) return;
  const item = document.createElement('li');
  item.className = mobile
   ? 'mobile-menu__list-item rz-theme-mobile'
   : 'header__list-item rz-theme-desktop';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'rz-theme-switch';
  button.title = 'Dark mode';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-label', 'Dark mode');
  if (mobile) {
   const label = document.createElement('span');
   label.textContent = 'Dark mode';
   button.append(label);
  }
  const track = document.createElement('span');
  track.className = 'rz-theme-switch__track';
  track.setAttribute('aria-hidden', 'true');
  track.innerHTML =
   '<svg class="rz-theme-switch__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" focusable="false"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>' +
   '<svg class="rz-theme-switch__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" focusable="false"><path d="M21.2 15.8A9 9 0 0 1 8.2 2.8a9 9 0 1 0 13 13Z"/></svg>';
  button.append(track);
  item.append(button);
  list.append(item);
  controls.push(button);
  button.addEventListener('click', () => {
   const next = root.dataset.rzTheme === 'dark' ? 'light' : 'dark';
   setTheme(next);
   try { localStorage.setItem(storageKey, next); } catch {}
  });
 }
 function mount() {
  const icons = document.querySelector('#fw-section-header .header__icons .header__list');
  const mobile = document.querySelector('[data-drawer="mobile-menu"] .mobile-menu__nav .mobile-menu__list, .mobile-menu__nav .mobile-menu__list');
  addSwitch(icons, false);
  addSwitch(mobile, true);
  setTheme(root.dataset.rzTheme);
 }
 if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true });
 } else {
  mount();
 }
 window.addEventListener('storage', event => {
  if (event.key === storageKey) setTheme(event.newValue === 'dark' ? 'dark' : 'light');
 });
})();
;
(() => {
 if (window.rooterzTierEffectsInstalled) return;
 window.rooterzTierEffectsInstalled = true;
 const groupSelector = '.pricing__plans .plans';
 const cardSelector = groupSelector + ' > [data-custom-css-selector="Plan.Root"]';
 const controlSelector = 'a, button, input, select, textarea, label, summary, [role="button"]';
 function locateCard(target) {
  return target instanceof Element ? target.closest(cardSelector) : null;
 }
 function highlight(group, card = null) {
  const previous = group.querySelector(':scope > [data-rz-tier-active]');
  if (previous === card) return;
  previous?.removeAttribute('data-rz-tier-active');
  card?.setAttribute('data-rz-tier-active', '');
  group.toggleAttribute('data-rz-tier-highlight', Boolean(card));
 }
 document.addEventListener('pointerover', event => {
  if (event.pointerType !== 'mouse') return;
  const card = locateCard(event.target);
  if (card) highlight(card.parentElement, card);
 });
 document.addEventListener('pointerout', event => {
  if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
  const group = event.target.closest(groupSelector);
  if (!group || group.contains(event.relatedTarget)) return;
  const focused = document.activeElement;
  if (group.contains(focused) && focused.matches(':focus-visible')) {
   highlight(group, locateCard(focused));
  } else {
   highlight(group);
  }
 });
 document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const card = locateCard(event.target);
  if (card) {
   if (!event.target.closest(controlSelector)) highlight(card.parentElement, card);
   return;
  }
  document.querySelectorAll(groupSelector + '[data-rz-tier-highlight]')
   .forEach(group => highlight(group));
 }, true);
 document.addEventListener('focusin', event => {
  const card = locateCard(event.target);
  if (card && event.target.matches(':focus-visible')) highlight(card.parentElement, card);
 });
 document.addEventListener('focusout', event => {
  const card = locateCard(event.target);
  if (card && !card.parentElement.contains(event.relatedTarget)) highlight(card.parentElement);
 });
})();
;
(() => {
 function addMobileAccount() {
  const header = document.getElementById('fw-section-header');
  const menu = header?.querySelector('.header__mobile-menu');
  const account = header?.querySelector('.header__icons a.header__icon[aria-label="Account"]');
  if (!menu || !account || menu.querySelector('.rz-mobile-account')) return;
  const mobileAccount = account.cloneNode(true);
  mobileAccount.classList.add('rz-mobile-account');
  menu.append(mobileAccount);
 }
 if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addMobileAccount, { once: true });
 } else {
  addMobileAccount();
 }
})();
;
(()=>{if(!/^\/supporters(?:\/|$)/i.test(location.pathname))return;const root=document.documentElement;if(root.dataset.rzLoaderReady==="true")return;root.dataset.rzLoaderReady="true";const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");const storeVisit="rooterz.loader-visited.v1";const loaderPages=new Set(["/","/cart","/supporters","/supporters/sign_in","/supporters/sign_up"]);const shouldLoad=path=>loaderPages.has(path.replace(/\/+$/,"")||"/")||/^\/(?:[a-z]{2}(?:-[a-z]{2,3})?\/)?collections(?:\/|$)/i.test(path);let shownAt=0;let completionTimer;let safetyTimer;let fadeTimer;function reset(){clearTimeout(completionTimer);clearTimeout(safetyTimer);clearTimeout(fadeTimer);delete root.dataset.rzLoading}function fadeOut(){clearTimeout(completionTimer);clearTimeout(safetyTimer);if(root.dataset.rzLoading!=="active")return;if(reducedMotion.matches){reset();return}root.dataset.rzLoading="exit";fadeTimer=setTimeout(reset,170)}function show(){reset();try{sessionStorage.setItem(storeVisit,"yes")}catch{}shownAt=performance.now();root.dataset.rzLoading="active";safetyTimer=setTimeout(fadeOut,reducedMotion.matches?850:1200)}function contentReady(){if(root.dataset.rzLoading!=="active")return;clearTimeout(completionTimer);const minimum=reducedMotion.matches?300:800;const remaining=Math.max(0,minimum-(performance.now()-shownAt));completionTimer=setTimeout(fadeOut,remaining)}if(shouldLoad(location.pathname)){show();if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",contentReady,{once:true})}else{contentReady()}}document.addEventListener("turbo:visit",event=>{if(!event.detail?.url)return;const target=new URL(event.detail.url,location.href);if(target.origin!==location.origin)return;if(shouldLoad(target.pathname))show();else reset()});document.addEventListener("turbo:load",contentReady);window.addEventListener("pagehide",reset);window.addEventListener("pageshow",event=>{if(event.persisted&&shouldLoad(location.pathname)){show();contentReady()}})})();
;
(()=>{
const sel="#fw-section-hero-video-570f99ac-ce67-4f03-ba70-00f863055a27,#fw-section-hero-video-a0085f32-a7e4-4cc3-ae07-b04f3937f72d";
const mobile=matchMedia("(max-width:767px)"),done=new WeakSet;
const canvas=document.createElement("canvas");
const ctx=canvas.getContext("2d",{willReadFrequently:true});
if(!ctx)return;
function setup(section){
 const video=section.querySelector("video.section-background__video");
 const title=section.querySelector("h2.heading-block");
 if(!video||!title||done.has(video))return;
 done.add(video);
 if(video.crossOrigin!=="anonymous"){const loading=!!video.currentSrc;video.crossOrigin="anonymous";if(loading){video.load();video.play().catch(()=>{})}}
 let busy=false,prev,keep=[];
 const timer=setInterval(async()=>{
  if(!section.isConnected)return clearInterval(timer);
  if(busy||!mobile.matches||document.hidden||video.readyState<2||!video.videoWidth)return;
  const v=video.getBoundingClientRect(),t=title.getBoundingClientRect();
  if(t.bottom<0||t.top>innerHeight||!v.width||!t.width)return;
  const k=Math.max(v.width/video.videoWidth,v.height/video.videoHeight);
  const w=Math.min(180,Math.ceil(t.width)),h=Math.max(1,Math.round(w*t.height/t.width));
  busy=true;
  try{
   canvas.width=w;canvas.height=h;
   ctx.drawImage(video,(t.left-v.left+(video.videoWidth*k-v.width)/2)/k,(t.top-v.top+(video.videoHeight*k-v.height)/2)/k,t.width/k,t.height/k,0,0,w,h);
   const overlay=section.querySelector(".section-background__overlay");
   if(overlay){const c=getComputedStyle(overlay);ctx.globalAlpha=+c.opacity;ctx.fillStyle=c.backgroundColor;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
   ctx.globalCompositeOperation="difference";ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation="source-over";
   const url=canvas.toDataURL("image/jpeg",.85),img=new Image();
   img.src=url;await img.decode();
   const next='url("'+url+'")';
   title.style.setProperty("--rz-b",prev||next);
   title.style.setProperty("--rz-a",next);
   title.setAttribute("data-rz-video-contrast","");
   prev=next;keep=[keep[1],img];
  }catch{title.removeAttribute("data-rz-video-contrast")}
  busy=false;
 },120);
}
const mount=()=>document.querySelectorAll(sel).forEach(setup);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
document.addEventListener("turbo:load",mount);
})();
;
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1572778264674836');
fbq('track', 'PageView');
