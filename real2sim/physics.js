'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const zh=new URLSearchParams(location.search).get('lang')!=='en',t=(en,cn)=>zh?cn:en;
const lang=t('en','zh');
document.documentElement.lang=t('en','zh-CN');
$('#home').href='../index.html?lang='+lang+'#projects';
$('#back').href='index.html?lang='+lang;
$('#lang').href='?lang='+t('zh','en');
for(const [id,name] of Object.entries({
  '#back':t('← Video comparison','← 原片对照'),'#lang':t('中文','English'),
  h1:t('Assembly dynamics','装配台物理仿真'),
  '#tip':t('Drag to orbit · Scroll to zoom','拖动旋转 · 滚轮缩放'),
  '#legend':t('Simulated tip force · 20 ms peaks · 0–40 N','模拟压杆接触力 · 每 20 ms 峰值 · 0–40 N'),
  '#note':t('Offline playback of three MuJoCo '+sim.version+' runs. Timing follows the STM32 program. The force values have not been calibrated against hardware.',
      '离线回放 MuJoCo '+sim.version+' 的三组求解结果。动作时序来自 STM32 源码，接触力尚未经过实机标定。'),
  summary:t('Model assumptions and evaluation','模型假设与判定方法'),
  '#method':t('The model uses machining drawings, three STL parts and the delay sequence in task(). The press drives a free rigid part after an assumed 0.5 N release threshold. Position drives approximate the pneumatic actuators. Geometry, masses, friction and motion rates are partly estimated. A pass requires the cap to load the seat before ram retraction, with less than 2 mm center error during indexing and at the end. This is an exploratory criterion.',
  '依据加工图、三份 STL 和 task() 延时序列重建。采用位置驱动近似气缸，假设压杆接触力超过 0.5 N 后解除工件抓持约束，随后由刚体接触决定工件运动。部分尺寸、质量、摩擦与速度为估算值。演示判据为压杆回撤前工件肩部接触座面，换位期间和最终的工件中心偏差均小于 2 mm。该阈值仅用于模型测试。')
}))$(id).textContent=name;
all('.stat span').forEach((el,i)=>el.textContent=t(['First seat contact','Current center error','Peak tip force'],['首次接触座面','当前工件中心偏差','压杆接触力峰值'])[i]);
const phases=t(['Feed','Flip','Press','Retract','Index','Return'],['送料','翻转','压装','回撤','换位','转台复位']);
const scenarios=t(['Baseline','Press off','4 mm offset'],['正常对位','关闭压杆','偏移 4 mm']);
$('.tabs').innerHTML=scenarios.slice(0,sim.runs.length).map(s=>'<button>'+s+'</button>').join('');
$('#phases').innerHTML=phases.map(s=>'<button>'+s+'</button>').join('');
$('#view').innerHTML=t(['Overview','Press detail','Side view'],['整机视角','压装特写','侧视图']).map(s=>'<option>'+s+'</option>').join('');
for(const [key,txt] of Object.entries({prev:t('Previous','上一帧'),next:t('Next','下一帧'),repeat:t('Loop','循环'),view:t('View','视角'),scrub:t('Time','时间'),speed:t('Speed','速度'),reset:t('Reset','恢复视角'),plus:t('Zoom in','放大'),minus:t('Zoom out','缩小')}))$('#'+key).setAttribute('aria-label',txt);

const canvas=$('canvas'),renderer=createMotionRenderer(canvas);
if(renderer)startPlayback(renderer);
else{
  $('#heading').textContent=t('Assembly animation','装配过程动画');
  showMotionPreview();
}

function startPlayback(renderer){
const T=THREE;
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.003,5);
camera.up.set(0,0,1);
const groups=sim.scene.names.map(()=>{const g=new T.Group();scene.add(g);return g});
const colors={dark:0x293542,alloy:0xc1c9cf,steel:0x687888,blue:0x13518c,part:0x0083dd,red:0xc63c2a};
for(const g of sim.scene.geoms){
  let geo;
  const [x,y,z]=g.size;
  if(g.kind==='box')geo=new T.BoxGeometry(x*2,y*2,z*2);
  if(g.kind==='cylinder')geo=new T.CylinderGeometry(x,x,2*y,48).rotateX(Math.PI/2);
  if(g.kind==='mesh'){
    geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.verts,3));geo.setIndex(g.faces);
    geo=geo.toNonIndexed();geo.computeVertexNormals();
  }
  if(g.kind==='ring'){
    const s=new T.Shape(),hole=new T.Path();
    s.absarc(0,0,y,0,2*Math.PI,false);hole.absarc(0,0,x,0,2*Math.PI,true);s.holes.push(hole);
    geo=new T.ExtrudeGeometry(s,{depth:z,bevelEnabled:false,curveSegments:30}).center();
  }
  const obj=new T.Mesh(geo,new T.MeshPhongMaterial({color:colors[g.material],shininess:32,specular:0x555555}));
  obj.castShadow=obj.receiveShadow=true;obj.position.fromArray(g.pos);
  const [w,a,b,c]=g.quat;obj.quaternion.set(a,b,c,w);groups[g.body].add(obj);
}
const grid=new T.GridHelper(1.5,60,0xb4babc,0xb4babc);grid.rotation.x=Math.PI/2;
grid.material.transparent=true;grid.material.opacity=.38;scene.add(grid);
const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShadowMaterial({opacity:.16}));
plane.position.z=-.0005;plane.receiveShadow=true;scene.add(plane);
scene.add(new T.HemisphereLight(0xeef6ff,0xfff0de,1.65));
const light=new T.DirectionalLight(0xfff7f0,2.15);light.position.set(-.3,-.6,1);
light.castShadow=true;light.shadow.mapSize.set(1024,1024);
Object.assign(light.shadow.camera,{left:-.34,right:.34,top:.4,bottom:-.31,near:.05,far:2});
light.shadow.normalBias=.00035;scene.add(light);
const rim=new T.DirectionalLight(0xe4f2ff,1.3);rim.position.set(.3,.6,.7);scene.add(rim);
let yaw,pitch,dist,center,anchor;
function paint(){
  const d=dist*Math.max(1,1.22/camera.aspect);
  camera.position.set(d*Math.cos(pitch)*Math.sin(yaw),-d*Math.cos(pitch)*Math.cos(yaw),d*Math.sin(pitch)).add(center);
  camera.lookAt(center);renderer.render(scene,camera);
}
function view(){
  const idx=$('#view').selectedIndex;
  [yaw,pitch,dist]=[[.52,.46,.79],[.29,.52,.28],[1.52,.23,.45]][idx];
  center=idx?new T.Vector3(.042,-.024,.08):new T.Vector3(0,0,.103);
  paint();
}
$('#view').onchange=view;
$('#reset').onclick=()=>{$('#view').selectedIndex=0;view()};
function zoom(v){dist=Math.max(.12,Math.min(1.4,dist*v));paint()}
$('#plus').onclick=()=>zoom(.8);$('#minus').onclick=()=>zoom(1.25);
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(.001*e.deltaY))};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);anchor=[e.clientX,e.clientY,yaw,pitch]};
canvas.onlostpointercapture=()=>anchor=null;
canvas.onpointermove=e=>{
  if(!anchor)return;
  yaw=anchor[2]-.009*(e.clientX-anchor[0]);pitch=Math.max(.03,Math.min(1.56,anchor[3]+.009*(e.clientY-anchor[1])));paint();
};
new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();paint();
}).observe(canvas);

let frames,step=0,playing=false,request,epoch,base,loop=false;
const bar=$('#scrub'),play=$('#play'),secs=i=>(i*sim.period).toFixed(2);
function show(i){
  step=Math.max(0,Math.min(Math.round(i),frames.length-1));
  const f=frames[step];
  for(let j=1;j<groups.length;j++){
    const k=4+7*(j-1);groups[j].position.fromArray(f,k);
    groups[j].quaternion.set(f[k+4],f[k+5],f[k+6],f[k+3]).normalize();
  }
  const illustrated=document.documentElement.classList.contains('illustration');
  $('#heading').textContent=(illustrated?t('3D illustration','三维动作示意'):t('Simulation','仿真回放'))+' · '+phases[f[0]];
  $('#time').textContent=secs(step)+' / '+secs(frames.length-1)+' s';
  bar.value=step;bar.style.setProperty('--pct',step*100/(frames.length-1)+'%');
  $('#marker').setAttribute('transform','translate('+step*600/(frames.length-1)+',0)');
  $('#delta').textContent=f[3].toFixed(2)+' mm';
  all('#phases button').forEach((b,j)=>b.setAttribute('aria-current',String(f[0]===j)));paint();
}
function pause(){
  playing=false;cancelAnimationFrame(request);play.textContent='▶';play.setAttribute('aria-label',t('Play','播放'));
}
function seek(i){pause();show(i)}
function choose(n){
  const [r,data]=sim.runs[n];frames=data;bar.max=frames.length-1;
  all('.tabs button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
  $('#result').textContent=t(['Seated before retraction','No seat contact','Delayed seat contact'],['回撤前已入座','未接触座面','回撤后才接触座面'])[n];
  $('#result').style.color=r.pass?'var(--good,#266257)':'var(--warn,#aa401c)';
  $('#desc').textContent=t(['The part remains in the fixture through indexing.','The arm takes the part back without inserting it.','The pin catches on the rim. The cap settles only after the press retracts.'],
    ['工件压入夹具，换位时随转台一起运动。','压杆未下行，翻转臂将工件带回。','工件下端受孔口阻挡，压杆回撤后才落入夹具。'])[n];
  $('#force').textContent=r.peak_tip_N.toFixed(2)+' N';
  $('#seat').textContent=r.first_seat_s?r.first_seat_s.toFixed(3)+' s':'—';
  $('#chart polyline').setAttribute('points',frames.map((f,i)=>[600*i/bar.max,117-2.85*f[1]].join(',')).join(' '));
  seek(step);
}
function tick(now){
  if(!playing)return;
  const i=base+(now-epoch)*parseFloat($('#speed').value)/(1000*sim.period);
  show(i);
  if(step===frames.length-1){
    if(!loop){pause();return}
    base=0;epoch=now;
  }
  request=requestAnimationFrame(tick);
}
play.onclick=()=>{
  if(playing){pause();return}
  if(step===frames.length-1)show(0);
  playing=true;epoch=performance.now();base=step;play.textContent='Ⅱ';play.setAttribute('aria-label',t('Pause','暂停'));
  request=requestAnimationFrame(tick);
};
$('#speed').onchange=()=>{base=step;epoch=performance.now()};
$('#prev').onclick=()=>seek(step-1);$('#next').onclick=()=>seek(step+1);
$('#repeat').onclick=()=>$('#repeat').setAttribute('aria-pressed',String(loop=!loop));
bar.oninput=()=>seek(+bar.value);
$('#chart').onclick=e=>{const r=$('#chart').getBoundingClientRect();seek(bar.max*(e.clientX-r.left)/r.width)};
all('.tabs button').forEach((el,i)=>el.onclick=()=>choose(i));
all('#phases button').forEach((el,i)=>el.onclick=()=>seek(frames.findIndex(f=>f[0]===i)));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.pause=pause;
view();choose(0);
}
