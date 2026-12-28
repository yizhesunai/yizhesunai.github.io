const cv = staticPage ? staticPage==='cv' : options.has('cv');
const url = (chinese, resume = false) => pageUrl(resume?'cv':'index',chinese);
const labels = {about:t('About','关于我'), publications:t('Publications','论文'), projects:t('Projects','项目'), experience:t('Experience','经历')};
const team = t('Team demo','团队演示');
const interactions = key => `<button class="thumb" data-video="${key}" aria-haspopup="dialog" aria-label="${t('Watch','播放')} ${clips[key][0]}">
    <img src="media/${key}.jpg" alt=""><span>${icon('play')}${clips[key][1]}</span></button>`;
const authors = paper => paper.authors.map(name => (name === 'Yizhe Sun' ? '<strong>'+name+'</strong>' : name).replaceAll(' ', '&nbsp;') + (paper.equal?.includes(name) ? '<sup>*</sup>' : '')).join(', ');
const nav = Object.entries(labels).map(([id,name]) => `<a href="#${id}">${name}</a>`).join('');
const hero = `<section id="about">
  <div class="introduction">
    <div class="profile-name">
      <img src="media/yizhe.png" width="80" height="80" alt="">
      <h1>${t('Yizhe Sun','孙祎喆')} <span lang="${t('zh-CN','en')}">${t('孙祎喆','Yizhe Sun')}</span></h1>
    </div>
    <div class="position">${profile.role} ${t('at','·')} <a href="#experience">${profile.company}</a></div>
    ${profile.bio.map(p=>'<p>'+p+'</p>').join('')}
    <div class="contacts">
      <a href="mailto:${profile.email}" title="${profile.email}">${icon('mail')}${t('Email','邮箱')}</a>
      <a href="${profile.github}" ${external}>${icon('github')}GitHub</a>
      <a href="${profile.linkedin}" ${external}>${icon('linkedin')}LinkedIn</a>
      <a href="${url(zh,true)}" ${external}>${icon('file')}${t('CV','简历')}</a>
    </div>
  </div>
  <div class="showcase" role="group" aria-label="${t('Featured videos','精选视频')}">
    <button class="cover" aria-haspopup="dialog">
      <img src="media/${featured[0]}.jpg" alt="${clips[featured[0]][0]}" fetchpriority="high">
      <video class="teaser" preload="none" playsinline muted aria-hidden="true"></video>
      <span class="overlay">
        <span class="play">${icon('play')}</span>
        <span class="caption" aria-live="polite" aria-atomic="true"></span>
      </span>
    </button>
    <div class="frames" aria-hidden="true">${featured.map(()=>'<i></i>').join('')}</div>
    <div class="switch">
      <button aria-label="${t('Previous video','上一段')}">${icon('left')}</button>
      <button aria-label="${t('Next video','下一段')}">${icon('right')}</button>
    </div>
  </div>
</section>`;

function paperCard(p,index) {
  return `<article id="${p.id}" class="paper">
    ${p.video ? interactions(p.video) : `<div class="illustration"><img src="media/board.svg" alt="STM32"><small>${t('Illustration','示意图')}</small></div>`}
    <div>
      <div class="venue">${p.venue}</div>
      <h3><a href="${p.url}" ${external}>${p.title}</a></h3>
      <p class="authors">${authors(p)} ${p.equal? '<span class="note">* '+t('Equal contribution','共同第一作者')+'</span>':''}</p>
      <div class="links">
        <a href="${p.url}" ${external}>${icon('file')}${t('Paper','论文')}</a>
        ${p.project ? `<a href="${p.project}" ${external}>${icon('globe')}${t('Project page','项目主页')}</a>` : ''}
        <button data-bib="${index}" aria-haspopup="dialog">${icon('cite')}BibTeX</button>
        <button aria-controls="${p.id}-summary" aria-expanded="false">${t('Summary','简介')}${icon('down')}</button>
      </div>
      <p hidden id="${p.id}-summary" class="summary">${p.summary}</p>
    </div>
  </article>`;
}
function projectPreview(p){
  if(p.video!=='dac')return interactions(p.video);
  return `<div class="thumb sim-preview">
    <a href="${p.page}#simulation" aria-label="${t('Open the interactive assembly walkthrough','打开装配过程交互演示')}">
      <video id="assembly-loop" poster="media/dac-sim.jpg" preload="none" muted playsinline loop aria-hidden="true">
        <source src="media/dac-sim.webm" type="video/webm">
      </video>
    </a>
    <button id="assembly-toggle" aria-controls="assembly-loop">${icon('play')}${t('3D demo','三维示意')}</button>
  </div>`;
}
const projectCards = projects.map(p=>`<article>
  ${projectPreview(p)}
  <h3>${p.page?`<a href="${p.page}">${p.name}</a>`:p.name}</h3><div class="meta">${p.meta}</div>
  <p>${p.summary || p.text}</p>
  <div class="project-actions">
    ${p.page
      ? `<a class="action" href="${p.page}">${t('View project','项目详情')} ${icon('right')}</a>`
      : `<button class="action" data-video="${p.video}">${p.action} ${icon('right')}</button>`}
  </div>
</article>`).join('');
const timeline = historyItems.map(([date,name,role,text])=>`<article>
  <div class="date">${date}</div><div><h3>${name}</h3><div class="role">${role}</div>${text? '<p>'+text+'</p>':''}</div>
</article>`).join('');
const main = `${hero}
  <section id="publications"><h2>${labels.publications}</h2>${papers.map(paperCard).join('')}</section>
  <section id="projects"><h2>${labels.projects}</h2><div class="projects">${projectCards}</div></section>
  <section id="experience"><h2>${t('Experience & Education','工作与教育经历')}</h2>${timeline}</section>`;
const resume = `<div class="cv-head">
    <div><h1>Yizhe Sun <span>孙祎喆</span></h1>
    <p>${profile.role} · ${profile.company}</p><div class="cv-links"><a href="mailto:${profile.email}">${profile.email}</a><a href="${profile.github}" ${external}>GitHub</a><a href="${profile.linkedin}" ${external}>LinkedIn</a></div></div>
    <img src="media/yizhe.png" alt="Yizhe Sun" width="96" height="96">
  </div>
  <h2>${t('Research Interests','研究方向')}</h2>
  <p>${t('Robot learning, whole-body humanoid manipulation, dexterous hands and teleoperation.','机器人学习、人形机器人全身操作、灵巧手与遥操作。')}</p>
  <h2>${t('Experience & Education','工作与教育经历')}</h2>${timeline}
  <h2>${labels.publications}</h2>
  ${papers.map(p=>`<article><b><a href="${p.url}">${p.title}</a></b><p>${authors(p)}. <i>${p.venue}</i>${p.equal?' · * '+t('Equal contribution','共同第一作者'):''}</p></article>`).join('')}
  <h2>${labels.projects}</h2>${projects.map(p=>`<article><b>${p.name}</b><p>${p.text}</p></article>`).join('')}`;

document.documentElement.lang = zh ? 'zh-CN' : 'en';
if(!staticPage)document.title = (cv ? t('CV','简历') : t('Robotics','机器人研究')) + ' · Yizhe Sun 孙祎喆';
if(!document.body.querySelector('main'))document.body.innerHTML = `
  <header><div class="wrap bar">
    <a class="brand" href="${cv?url(zh):'#about'}"><img src="sun.svg?v=m-plus" width="53" height="53" alt="">Yizhe Sun</a>
    ${cv?`<button id="print">${t('Print / Save PDF','打印 / 保存 PDF')}</button>`:`<nav id="sections" aria-label="${t('Page sections','页面导航')}">${nav}</nav>`}
    <div class="tools">
      <a class="language" href="${url(!zh,cv)}">${icon('globe')}${t('中文','EN')}</a>
      <button id="theme"></button>
      ${cv?'':`<button id="menu" aria-controls="sections" aria-label="${t('Menu','菜单')}" aria-expanded="false">${icon('menu')}</button>`}
    </div>
  </div></header>
  <main class="wrap ${cv?'cv':'home'}">${cv?resume:main}</main>
  <footer class="wrap"><span>© 2026 Yizhe Sun</span>
    <div class="address"><a href="mailto:${profile.email}">${profile.email}</a><button id="copy-email" aria-label="${t('Copy email address','复制邮箱地址')}" title="${t('Copy email address','复制邮箱地址')}">${icon('copy')}</button><span role="status"></span></div>
    <a href="#">${t('Back to top','回到顶部')}${icon('up')}</a>
  </footer>
  <dialog aria-labelledby="modal-title">
    <div class="dialog-head"><h3 id="modal-title"></h3><button id="close" aria-label="${t('Close','关闭')}">${icon('close')}</button></div>
    <div id="panel"></div>
  </dialog>`;

setupTheme();
let copyTimer;
$('#copy-email').onclick=async()=>{
  const status=$('.address [role="status"]');
  try {
    await navigator.clipboard.writeText(profile.email);
    $('#copy-email').innerHTML=icon('check');
    status.textContent=t('Copied','已复制');
  } catch {
    const range=document.createRange();
    range.selectNodeContents($('.address a'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    status.textContent=t('Select Copy','请选择复制');
  }
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>{$('#copy-email').innerHTML=icon('copy');status.textContent=''},2200);
};
if (cv) $('#print').onclick=()=>window.print();
else setupHome();

function setupPreview(){
  const clip=$('#assembly-loop'),btn=$('#assembly-toggle');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=!motion.matches, visible=false;
  function update(){
    const playing=!clip.paused;
    const label=playing?t('Pause the 3D preview','暂停三维预览'):t('Play the 3D preview','播放三维预览');
    btn.setAttribute('aria-label',label);
    btn.title=label;
    btn.innerHTML=(playing?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>':icon('play'))+t('3D demo','三维示意');
  }
  function sync(){
    if(enabled && visible && !document.hidden && !$('dialog').open)clip.play().catch(update);
    else clip.pause();
  }
  clip.onplay=clip.onpause=update;
  btn.onclick=()=>{enabled=clip.paused;sync()};
  motion.addEventListener('change',()=>{enabled=!motion.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe($('dialog'),{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.25;sync()},{threshold:.25}).observe(clip);
  update();
}

function setupHome(){
  setupPreview();
  const menu = $('#menu');
  const sections=$$('main > section');
  const navigation=$('nav');
  const navLinks=$$('nav a');
  function toggle(open) {
    navigation.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.innerHTML=icon(open?'close':'menu');
    if(open)navLinks[0].focus({preventScroll:true});
  }
  menu.onclick=()=>toggle(!navigation.classList.contains('open'));
  document.addEventListener('click', e=>{
    if (navigation.classList.contains('open') && !e.composedPath().includes(menu)) toggle(false);
  });
  document.addEventListener('focusin',e=>{
    if(navigation.classList.contains('open') && !navigation.contains(e.target) && !menu.contains(e.target))toggle(false);
  });
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape' && navigation.classList.contains('open')) {toggle(false);menu.focus()}
  });
  matchMedia('(max-width:860px)').addEventListener('change',()=>toggle(false));
  let activeId='';
  function updateNav() {
    const atEnd = scrollY+innerHeight >= document.documentElement.scrollHeight-4;
    const current=atEnd?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=125).at(-1)||sections[0];
    if(activeId===current.id)return;
    activeId=current.id;
    navLinks.forEach(link=>{
      if (link.hash==='#'+current.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    $('.language').href=url(!zh)+'#'+current.id;
  }
  addEventListener('scroll',updateNav,{passive:true});
  addEventListener('resize',updateNav);
  addEventListener('pageshow',updateNav);
  updateNav();

  let slide=0;
  const cover=$('.cover'),teaser=$('.teaser');
  const hoverPreview=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  let hoverTimer;
  function cancelTeaser(){
    clearTimeout(hoverTimer);
    teaser.pause();
    teaser.classList.remove('visible');
  }
  function preview(){
    if(!hoverPreview.matches||document.hidden||$('dialog').open)return;
    clearTimeout(hoverTimer);
    hoverTimer=setTimeout(()=>{
      const key=featured[slide];
      const start={'20':22,'15':3,'17':21,'04':0}[key]||0;
      if(teaser.dataset.clip!==key){
        teaser.dataset.clip=key;
        teaser.src='media/'+key+'.mp4';
      }
      teaser.currentTime=start;
      teaser.play().catch(cancelTeaser);
    },260);
  }
  teaser.onplaying=()=>{if(cover.matches(':hover')&&!$('dialog').open)teaser.classList.add('visible')};
  teaser.onended=cancelTeaser;
  cover.onpointerenter=preview;
  cover.onpointerleave=cancelTeaser;
  document.addEventListener('visibilitychange',cancelTeaser);
  hoverPreview.addEventListener('change',e=>{if(!e.matches)cancelTeaser()});
  function showSlide(step){
    cancelTeaser();
    slide=(slide+step+featured.length)%featured.length;
    const key=featured[slide];
    $('.cover img').src='media/'+key+'.jpg';
    $('.cover img').alt=clips[key][0];
    $('.caption').innerHTML=`${clips[key][0]}<small>HumanoidExo · ${team}<span class="duration"> · ${clips[key][1]}</span></small>`;
    $$('.frames i').forEach((item,i)=>item.classList.toggle('selected',slide===i));
    cover.setAttribute('aria-label',t('Play','播放')+' '+clips[key][0]+', '+(slide+1)+' / '+featured.length);
  }
  let swipeX,swiped=false;
  cover.onpointerdown=e=>{
    swiped=false;
    if(e.pointerType==='touch'&&e.isPrimary)swipeX=e.clientX;
  };
  cover.onpointercancel=()=>{swipeX=undefined};
  cover.onpointerup=e=>{
    if(swipeX===undefined||!e.isPrimary)return;
    const distance=e.clientX-swipeX;
    swipeX=undefined;
    if(Math.abs(distance)>45){
      swiped=true;
      showSlide(distance<0?1:-1);
    }
  };
  cover.onclick=e=>{
    if(!swiped||!e.detail)watch(featured[slide]);
    swiped=false;
  };
  showSlide(0);
  $$('.switch button').forEach((button,i)=>button.onclick=()=>showSlide(i?1:-1));
  $('.showcase').onkeydown=e=>{
    if(e.key==='ArrowRight') showSlide(1);
    if(e.key==='ArrowLeft') showSlide(-1);
  };
  $$('[data-video]').forEach(btn=>btn.onclick=()=>watch(btn.dataset.video));
  $$('[data-bib]').forEach(btn=>btn.onclick=()=>cite(papers[btn.dataset.bib]));
  $$('.links [aria-controls]').forEach(btn=>btn.onclick=()=>{
    const summary=document.getElementById(btn.getAttribute('aria-controls'));
    summary.hidden=!summary.hidden;
    btn.setAttribute('aria-expanded',String(!summary.hidden));
  });

  const modal=$('dialog'),panel=$('#panel');
  $('#close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
  }};
  modal.onclose=()=>{
    const file=panel.querySelector('[download]');
    if(file)URL.revokeObjectURL(file.href);
    panel.querySelector('video')?.pause();
    panel.replaceChildren();
  };
  function watch(key){
    cancelTeaser();
    modal.className='cinema';
    panel.innerHTML=`<div class="screen">
        <video controls playsinline muted></video>
        <div class="credit"></div>
      </div>
      <div class="playlist" role="group" aria-label="${t('Team demonstrations','团队演示列表')}">
        ${library.map(k=>`<button data-clip="${k}"><img alt="" src="media/${k}.jpg"><span>${clips[k][0]}<small>${clips[k][1]}</small></span></button>`).join('')}
      </div>`;
    const video=panel.querySelector('video');
    const list=$('.playlist'),items=$$('[data-clip]');
    function loadClip(k){
      const [name,,speed]=clips[k];
      $('#modal-title').textContent=name;
      video.setAttribute('aria-label',name);
      $('.credit').innerHTML=`<a href="${projectURL}" ${external}>HumanoidExo</a> · ${team}${speed?' · '+t('Source video ','原片标注 ')+speed:''}`;
      video.poster='media/'+k+'.jpg';
      video.src='media/'+k+'.mp4';
      video.play().catch(()=>{ /* Native controls remain available. */ });
      items.forEach(btn=>btn.setAttribute('aria-pressed', String(btn.dataset.clip===k)));
    }
    items.forEach((btn,i)=>{
      btn.onclick=()=>loadClip(btn.dataset.clip);
      btn.onkeydown=e=>{
        if(!['ArrowDown','ArrowUp'].includes(e.key))return;
        e.preventDefault();
        items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
      };
    });
    loadClip(key);
    modal.showModal();
    const selected=list.querySelector('[aria-pressed=true]');
    list.scrollTop=selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2;
  }
  function cite(p){
    modal.className='citation';
    $('#modal-title').textContent='BibTeX';
    panel.innerHTML=`<pre tabindex="0"></pre><div class="links">
      <button aria-live="polite">${icon('copy')}${t('Copy citation','复制引用')}</button>
      <a download="${p.id}.bib">${icon('download')}${t('Save .bib','保存 .bib')}</a>
    </div>`;
    const [start,...fields]=p.bib.split('\n');
    const code=[start,'  title = {{'+p.title+'}},','  author = {'+p.authors.join(' and ')+'},',...fields,'}'].join('\n');
    $('pre').textContent=code;
    $('#panel [download]').href=URL.createObjectURL(new Blob([code+'\n'],{type:'text/plain;charset=utf-8'}));
    $('#panel button').onclick=async e=>{
      const btn=e.currentTarget;
      try {await navigator.clipboard.writeText(code);btn.textContent=t('Copied','已复制');}
      catch {
        const range=document.createRange(); range.selectNodeContents($('pre'));
        getSelection().removeAllRanges(); getSelection().addRange(range);
        btn.textContent=t('Press Ctrl+C to copy','请按 Ctrl+C 复制');
      }
    };
    modal.showModal();
  }
}
