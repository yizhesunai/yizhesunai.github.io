const paths = {
  linkedin: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M3.6 1h16.8A2.6 2.6 0 0 1 23 3.6v16.8a2.6 2.6 0 0 1-2.6 2.6H3.6A2.6 2.6 0 0 1 1 20.4V3.6A2.6 2.6 0 0 1 3.6 1ZM4.4 9.5h3.2V20H4.4ZM6 4a1.85 1.85 0 1 0 0 3.7A1.85 1.85 0 0 0 6 4Zm3.8 5.5h3.1v1.4h.05c.45-.82 1.52-1.7 3.14-1.7 3.3 0 3.91 2.14 3.91 4.96V20h-3.24v-5.22c0-1.25-.02-2.85-1.75-2.85-1.76 0-2.01 1.36-2.01 2.77V20H9.8Z"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  github: '<path stroke="none" fill="currentColor" d="M12 .7A11.6 11.6 0 0 0 8.34 23.3c.58.1.79-.25.79-.56v-2.16c-3.23.7-3.91-1.38-3.91-1.38-.53-1.35-1.29-1.7-1.29-1.7-1.06-.72.08-.7.08-.7 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.41-1.27.74-1.56-2.58-.3-5.29-1.29-5.29-5.74 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.47.12-3.07 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.83 0c2.22-1.5 3.2-1.19 3.2-1.19.64 1.6.24 2.78.12 3.07.75.82 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.18c0 .31.2.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
  file: '<path d="M14 2H5v20h14V7l-5-5v5h5M8.5 12h7m-7 4h5"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18"/>',
  moon: '<path d="M21 13A9.3 9.3 0 0 1 11 3a9.3 9.3 0 1 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  left: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  right: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  play: '<path d="M7 4.8v14.4L19 12Z" fill="currentColor" stroke-width="2"/>',
  cite: '<path d="M9 3H7a2 2 0 0 0-2 2v5l-2 2 2 2v5a2 2 0 0 0 2 2h2m6-18h2a2 2 0 0 1 2 2v5l2 2-2 2v5a2 2 0 0 1-2 2h-2"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>'
};
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const external = 'target="_blank" rel="noopener noreferrer"';

// Use the same navigation and page chrome on both project pages.
function projectHeader(home,language){
  return `<header><div class="wrap bar">
    <a class="brand" href="${pageUrl('index')}"><img src="sun.svg?v=m-plus" alt="">Yizhe Sun</a>
    <a class="back" href="${home}">${icon('left')}${t('Projects','返回项目')}</a>
    <div class="tools">
      <a class="language" href="${language}">${icon('globe')}${t('中文','EN')}</a>
      <button id="theme"></button>
    </div>
  </div></header>`;
}

function projectFooter(project,home){
  const other=projects.find(p=>p.page && p!==project);
  return `<footer class="wrap project-footer">
    <a href="${home}">${icon('left')}${t('All projects','全部项目')}</a>
    ${other?`<a href="${other.page}">${other.name}${icon('right')}</a>`:''}
    <a href="#">${t('Back to top','回到顶部')}${icon('up')}</a>
  </footer>`;
}

function setupTheme(){
  if(staticPage && location.protocol==='file:'){
    for(const a of $$('a[href^="./"]'))a.setAttribute('href',a.getAttribute('href').replace(/^\.\//,'index.html'));
  }
  function setDark(value) {
    document.documentElement.classList.toggle('dark',value);
    document.dispatchEvent(new CustomEvent('themechange',{detail:value}));
    $('#theme').innerHTML=icon(value?'sun':'moon');
    $('#theme').setAttribute('aria-label',value?t('Light theme','浅色模式'):t('Dark theme','深色模式'));
    try { localStorage.setItem('ys-dark', String(value)); } catch {}
  }
  let dark = false;
  try { dark = localStorage.getItem('ys-dark') === 'true'; } catch {}
  setDark(dark);
  $('#theme').onclick=()=>setDark(!document.documentElement.classList.contains('dark'));
}
