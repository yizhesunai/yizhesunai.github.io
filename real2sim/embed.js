// Ask for a context before loading the scene so a disabled GPU is an expected case.
function createMotionRenderer(canvas){
  const options={alpha:true,antialias:true};
  try{
    const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
    if(context)return new THREE.WebGLRenderer({canvas,context,...options});
  }catch(error){
    console.warn('Interactive 3D unavailable',error);
  }
  return null;
}

// Both views can play a local recording even when the GPU context is unavailable.
function showMotionPreview(){
  const cn=document.documentElement.lang==='zh-CN';
  const physics=document.body.classList.contains('physics');
  const canvas=document.querySelector('canvas');
  const clip=document.createElement('video');
  clip.className='motion-preview';
  clip.controls=clip.muted=clip.playsInline=true;
  clip.preload='metadata';
  clip.poster='../media/dac-sim.jpg';
  clip.src='../media/dac-sim.webm';
  clip.setAttribute('aria-label',cn?'装配过程动画':'Assembly animation');
  const note=document.createElement('p');
  note.className='preview-note';
  note.textContent=cn?'当前浏览器无法显示交互模型，以下为预先录制的动画。':'Interactive 3D is unavailable. This is a recorded animation.';
  if(!physics)note.textContent+=cn?'实机视频单独播放。':' The prototype video plays separately.';
  clip.onerror=()=>{
    note.textContent=cn?'当前浏览器无法播放动画，以下为模型预览图。':'Video playback is unavailable. Showing the model preview.';
    const still=new Image();
    still.src=clip.poster;
    still.alt=clip.getAttribute('aria-label');
    clip.replaceWith(still);
  };
  document.documentElement.classList.add('video-only');
  canvas.closest('section').querySelector('.top').after(note);
  canvas.replaceWith(clip);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clip.pause()});
  return clip;
}

// The project page uses the baseline animation as a visual aid only.
if(true){
  document.documentElement.classList.add('illustration');
  window.addEventListener('DOMContentLoaded',()=>{
    const cn=document.documentElement.lang==='zh-CN';
    const full=document.body.classList.contains('physics');
    const lang=cn?'zh':'en';
    const back=document.querySelector('#back');
    back.href='../assembly.html?lang='+lang+'#simulation';
    back.textContent=cn?'← 返回项目介绍':'← Project overview';
    document.querySelector('#home').href='../index.html?lang='+lang+'#projects';
    document.querySelector('#lang').href+='&illustration';
    document.querySelector('.title b').textContent=cn?'双工位装配台':'ASSEMBLY STATION';
    const title=full?(cn?'整机动作示意':'3D walkthrough'):(cn?'实机与动作示意对照':'Prototype and 3D view');
    document.querySelector('h1').textContent=title;
    document.title=title+' · Yizhe Sun';
    if(!full)document.querySelector('#model').textContent=cn?'三维动作示意':'3D illustration';
    const note=document.createElement('p');
    note.className='view-note';
    note.textContent=cn?'三维画面为项目结束后补做的动作示意，尺寸和时序为近似值。':'This 3D view was added after the course project to explain the motion. Dimensions and timing are approximate.';
    document.querySelector('.title').after(note);
  });
}
// Local file frames have opaque origins. Only exchange display state with the parent.
if(window.parent!==window && new URLSearchParams(location.search).has('embed')){
  const root=document.documentElement;
  root.classList.add('embedded');
  window.addEventListener('message',e=>{
    if(e.source!==window.parent)return;
    if(e.data?.type==='theme')root.classList.toggle('dark',!!e.data.dark);
    if(e.data?.type==='pause'){
      if(typeof pause==='function')pause();
      document.querySelector('.motion-preview')?.pause();
    }
  });
  const main=document.querySelector('main');
  new ResizeObserver(()=>{
    const height=Math.ceil(main.getBoundingClientRect().height);
    if(height)window.parent.postMessage({type:'lab-size',height},'*');
  }).observe(main);
  // Keep normal page scrolling available while the pointer crosses the model.
  const canvas=document.querySelector('canvas');
  canvas.addEventListener('wheel',e=>{if(!e.shiftKey)e.stopImmediatePropagation()},{capture:true,passive:true});
  window.addEventListener('DOMContentLoaded',()=>{
    const tip=document.querySelector('#tip');
    tip.textContent=root.lang==='en'?'Drag to orbit · + / − to zoom':'拖动旋转 · 点击 + / − 缩放';
  });
}
