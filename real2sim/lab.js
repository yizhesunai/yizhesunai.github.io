'use strict';
const zh=new URLSearchParams(location.search).get('lang')==='zh';
const t=(en,cn)=>zh?cn:en;
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const site='../index.html?lang='+(zh?'zh':'en')+'#projects';
document.documentElement.lang=zh?'zh-CN':'en';
$('#home').href=$('#back').href=site;
$('#back').textContent=t('← Projects','← 返回项目');
$('#lang').textContent=t('中文','English');
$('#lang').href='?lang='+t('zh','en');
$('.tabs').insertAdjacentHTML('beforeend',`<a href="physics.html?lang=${t('en','zh')}" style="font-size:14px;padding:0 10px">MuJoCo ↗</a>`);
const names={
  h1:t('Vision-guided assembly station','视觉引导智能装配台'),
  '#sync':t('Video comparison','原片对照'), '#trial':t('Trial run','仿真试运行'),
  '#model':t('Kinematic model','三维运动学模型'), '#footage':true?t('Group 2 · Prototype','工程二组 · 实机演示'):t('Reference footage','参考片段'),
  '#cycle':t('Stage durations','阶段用时'), '#defaults':t('Restore defaults','恢复默认'),
  '#tip':t('Drag to orbit · Scroll to zoom','拖动旋转 · 滚轮缩放'),
  summary:t('How the model was built · Data & limitations','重建方法、数据与局限')
};
for(const [key,value] of Object.entries(names))$(key).textContent=value;
document.title=names.h1+' · Real2Sim';
const label=(key,name)=>{$(key).setAttribute('aria-label',name);$(key).title=name};
for(const [key,name] of Object.entries({
  '#prev':t('Previous frame','上一帧'),'#next':t('Next frame','下一帧'),
  '#speed':t('Playback speed','播放速度'),'#repeat':t('Loop','循环'),
  '#scrub':t('Timeline','时间轴'),'#view':t('Camera','视角'),
  '#plus':t('Zoom in','放大'),'#minus':t('Zoom out','缩小'),'#reset':t('Reset camera','重置视角'),
  canvas:names['#model'],video:names['#footage']
}))label(key,name);
$('#view').innerHTML=Object.entries({full:t('Overview','整机视角'),close:t('Press detail','压装特写'),side:t('Side','侧视图'),top:t('Top','俯视图')})
  .map(([id,s])=>`<option value="${id}">${s}</option>`).join('');
const station=createStation($('canvas'));
const preview=station?null:showMotionPreview();
$('#view').onchange=e=>station?.view(e.target.value);
$('#reset').onclick=()=>{$('#view').value='full';station?.view('full')};
$('#plus').onclick=()=>station?.zoom(.83);
$('#minus').onclick=()=>station?.zoom(1.2);

const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const ramp=(x,a,b)=>clamp((x-a)/(b-a));
const ease=x=>x*x*(3-2*x);
function sample(values,i){
  const x=clamp(i,0,values.length-1),k=Math.floor(x);
  return values[k]+(values[Math.min(k+1,values.length-1)]-values[k])*(x-k);
}
// Source-frame coordinates. Positive lever travel tips the part toward the table.
// During transfer the plug moves only after contact, and stays seated on withdrawal.
function pose(f){
  if(teamFootage){
    // Hand-marked events in the edited Group 2 clip, separate from the reference tracks.
    const s=f/30;
    return {
      feed:ramp(s,47,54.68),
      angle:Math.PI*(ease(ramp(s,54.82,55.19))-ease(ramp(s,60.85,61.35))),
      ram:ease(ramp(s,55.55,55.88))-ease(ramp(s,58.62,59.02)),
      seated:s>=55.88,
      turn:Math.PI*ease(ramp(s,62.02,62.8))
    };
  }
  return {
    feed:sample(tracks.feed,f-tracks.first),
    angle:Math.PI*(ease(ramp(f,974,986))-ease(ramp(f,1057,1066))),
    ram:ease(ramp(f,992,998))-ease(ramp(f,1024,1030)),
    seated:f>=998,
    turn:Math.PI*sample(tracks.turn,f-1087)
  };
}
const stages=t(['Feed','Flip','Press','Return','Index'],['滑台送料','翻转对位','下压停留','机构回位','转台换位']);
const teamFootage=true;
const keyframes=teamFootage?[47,54.8,55.5,58.6,62,64.6].map(s=>Math.round(s*30)):[834,974,992,1024,1087,1122];
const sourceSpans=stages.map((_,i)=>keyframes[i+1]-keyframes[i]);
const spans=[...sourceSpans];
const video=$('#film video'),bar=$('#scrub');
if(preview){
  preview.onplay=pause;
  video.onplay=()=>preview.pause();
}
video.src='../media/dac-team.mp4';
let trial=false,playing=false,loop=false,frame=0,speed=1,total=keyframes.at(-1)-keyframes[0];
let epoch=0,base=0,request=0,revision=0;
const activeSpans=()=>trial?spans:sourceSpans;
function mapFrame(n){
  let start=0;
  const durations=activeSpans();
  for(let i=0;i<durations.length;i++){
    const end=start+durations[i];
    if(n<end||i===durations.length-1)
      return {stage:i,src:keyframes[i]+sourceSpans[i]*ramp(n,start,end)};
    start=end;
  }
}
function stageStart(i){return activeSpans().slice(0,i).reduce((a,b)=>a+b,0)}
function clock(n){return (n/tracks.fps).toFixed(2)}
const bearings=t(['Slide travel','Flip arm','Press stroke','Rotary table'],['可见滑台行程','翻转臂角度','压杆行程','转台角度']);
$('#metrics').innerHTML=bearings.map(s=>`<div><span>${s}</span><output></output><i></i></div>`).join('');
const gauges=all('#metrics div');
$('#phases').innerHTML=stages.map((s,i)=>`<button><small>0${i+1}</small>${s}</button>`).join('');
const buttons=all('#phases button');
buttons.forEach((b,i)=>b.onclick=()=>seek(stageStart(i)));
$('#tuners').innerHTML=stages.map((s,i)=>`<label>${s}<input type="range" min="${Math.floor(sourceSpans[i]*.4)}" max="${sourceSpans[i]*2}" step="1" value="${spans[i]}"><output></output></label>`).join('')+
  `<p>${t('This changes timing only. Simulated durations are not machine settings.','只改变模型各阶段用时，不代表实机可用的控制参数。')}</p>`;
function adjust(){
  total=stageStart(5);bar.max=total;
  all('#tuners output').forEach((o,i)=>o.textContent=clock(spans[i])+' s');
  seek(0);
}
all('#tuners input').forEach((el,i)=>el.oninput=()=>{spans[i]=Number(el.value);adjust()});
$('#defaults').onclick=()=>{
  all('#tuners input').forEach((el,i)=>el.value=spans[i]=sourceSpans[i]);adjust();
};
function draw(n){
  frame=clamp(n,0,total);
  const {stage,src}=mapFrame(frame),p=pose(src);
  station?.setPose(p);
  buttons.forEach((el,i)=>el.setAttribute('aria-current',String(i===stage)));
  [p.feed,p.angle/Math.PI,p.ram,p.turn/Math.PI].forEach((value,i)=>{
    const degrees=i===1||i===3;
    gauges[i].querySelector('output').textContent=degrees?Math.round(value*180)+'°':Math.round(value*100)+'%';
    gauges[i].querySelector('i').style.setProperty('--pct',value*100+'%');
  });
  bar.value=Math.round(frame);
  bar.style.setProperty('--pct',frame/total*100+'%');
  $('#time').textContent=clock(frame)+' / '+clock(total)+' s';
  $('#stamp').textContent=String(Math.floor(src/(60*tracks.fps))).padStart(2,'0')+':'+clock(src%(60*tracks.fps)).padStart(5,'0');
}
function updateButton(){
  $('#play').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8Z"/></svg>';
  label('#play',playing?t('Pause','暂停'):t('Play','播放'));
}
function pause(){
  playing=false;revision++;video.pause();cancelAnimationFrame(request);updateButton();
}
function seek(n){
  pause();draw(n);
  if(!trial)video.currentTime=(keyframes[0]+frame+.01)/tracks.fps;
}
function animate(now){
  if(!playing)return;
  const n=trial?base+(now-epoch)*speed*.03:video.currentTime*tracks.fps-keyframes[0];
  if(n>=total){
    const again=loop;seek(again?0:total);
    if(again)play();return;
  }
  draw(n);request=requestAnimationFrame(animate);
}
async function play(){
  if(frame>=total-.01)seek(0);
  base=frame;epoch=performance.now();playing=true;updateButton();
  const id=++revision;
  if(!trial){
    video.playbackRate=speed;
    try{await video.play()}catch(e){if(id===revision)pause();return}
  }
  if(playing&&id===revision)request=requestAnimationFrame(animate);
}
$('#play').onclick=()=>playing?pause():play();
$('#prev').onclick=()=>seek(Math.round(frame)-1);
$('#next').onclick=()=>seek(Math.round(frame)+1);
$('#speed').onchange=e=>{
  base=frame;epoch=performance.now();video.playbackRate=speed=parseFloat(e.target.value);
};
$('#repeat').onclick=()=>$('#repeat').setAttribute('aria-pressed',String(loop=!loop));
bar.oninput=()=>seek(+bar.value);
function mode(sim){
  trial=sim;$('#film').hidden=sim;$('#settings').hidden=!sim;
  $('#sync').setAttribute('aria-pressed',String(!sim));$('#trial').setAttribute('aria-pressed',String(sim));
  adjust();
}
$('#sync').onclick=()=>mode(false);$('#trial').onclick=()=>mode(true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,button,summary,a,video'))return;
  const id={' ':'#play',ArrowLeft:'#prev',ArrowRight:'#next'}[e.key];
  if(id){e.preventDefault();$(id).click()}
});
mode(false);
