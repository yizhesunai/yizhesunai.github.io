const modes = [
  ['index.html',t('Side-by-side video','实机对照')],
  ['physics.html',t('3D walkthrough','整机动作')]
];
const simulation = `<section id="simulation">
  <h2>${t('The assembly sequence','装配过程演示')}</h2>
  <p>${t('Follow the blue part as the tray flips it into position and the ram presses it into the fixture. Rotate the model or select a stage to see the motion from a different angle.',
    '留意蓝色工件如何随托盘翻转，再由压杆压入夹具。拖动模型可以改变视角，点击下方的步骤可以单独查看每个动作。')}</p>
  <p class="visual-note">${t('The footage is from the original course project. The 3D views were added later to illustrate motion that is hard to see on camera. Dimensions and timing are approximate.',
    '实机视频拍摄于课程项目期间。三维演示是后来为说明画面中不易看清的动作而补做的，尺寸和时序仅供示意。')}</p>
  <div class="sim-toolbar">
    <div role="group" aria-label="${t('Assembly views','装配演示视图')}">${modes.map(([,label],i)=>`<button data-mode="${i}" aria-pressed="false">${label}</button>`).join('')}</div>
    <a id="open-lab" ${external}>${t('Open full view','独立查看')} ↗</a>
  </div>
  <div id="sim-frames"></div>
</section>`;
function setupSimulation(){
  const host=$('#sim-frames');
  const frames=new Map();
  document.addEventListener('themechange',e=>{
    for(const frame of frames.values())frame.contentWindow.postMessage({type:'theme',dark:e.detail},'*');
  });
  let active=0;
  const theme=()=>document.documentElement.classList.contains('dark');
  const stop=()=>frames.get(active)?.contentWindow.postMessage({type:'pause'},'*');
  window.addEventListener('message',e=>{
    for(const frame of frames.values()){
      if(e.source!==frame.contentWindow || e.data?.type!=='lab-size')continue;
      const height=e.data.height;
      if(Number.isFinite(height) && height>0 && height<4000)frame.style.height=height+'px';
    }
  });
  function select(i){
    $('#demo').pause();
    if(active!==i)stop();
    active=i;
    const [file,label]=modes[i];
    const link='real2sim/'+file+'?lang='+(zh?'zh':'en')+'&illustration';
    $('#open-lab').href=link;
    $$('[data-mode]').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));
    for(const [key,frame] of frames)frame.hidden=key!==i;
    if(frames.has(i))return;
    const frame=document.createElement('iframe');
    frames.set(i,frame);
    frame.title=label;
    frame.loading='lazy';
    frame.src=link+'&embed';
    frame.addEventListener('load',()=>frame.contentWindow.postMessage({type:'theme',dark:theme()},'*'));
    host.append(frame);
  }
  $$('[data-mode]').forEach(btn=>btn.onclick=()=>select(Number(btn.dataset.mode)));
  select(0);
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(host);
  return stop;
}

const project=projects.find(p=>p.video==='dac');
const home=pageUrl('index')+'#projects';
const chapters=[
  [0,t('Hardware','样机')],[10,t('Vision','视觉识别')],
  [29,t('Serial link','串口通信')],[47,t('Assembly','送料与压装')]
];
const exhibits=[
  ['design.jpg',t('Mechanical design','机械设计'),t('CAD model of the slide, tray and press.','滑台、翻转托盘和压装机构的三维设计。')],
  ['prototype.jpg',t('Pneumatic assembly','气动机构'),t('The regulator, tubing and valves on the assembled base.','底板上安装的调压装置、气管和阀组。')],
  ['press.jpg',t('Press in operation','实机压装'),t('The ram descends through the red tray after it flips.','红色托盘翻转到位，压杆穿过托盘孔下压。')],
  ['circuit.png',t('Revised schematic','第二版电路原理图'),t('Power regulation, motor driver and four MOSFET outputs.','稳压电源、步进电机驱动和四路 MOS 开关。')],
  ['pcb.png',t('PCB layout','第二版 PCB 布线'),t('Traces between the controller, driver and connectors.','主控、驱动电路与接线端子之间的走线。')],
  ['board-model.png',t('Board design','第二版控制板设计'),t('Component layout with the STM32 and four output channels.','主控芯片、按键和四路输出端子的布局。')],
  ['board.jpg',t('Assembled board','第一版控制板实物'),t('The first revision with a stepper driver and relay outputs.','第一版控制板上的步进驱动模块与继电器。')],
  ['ui.png',t('Camera and serial controls','上位机主界面'),t('The operator can start detection and connect to the controller.','操作员可以启动相机检测并打开串口。')],
  ['detection.png',t('Detection and transmission','识别与指令发送'),t('The camera detects the blue part. The status line confirms that the software sent a signal.','相机框出蓝色工件，状态栏提示已向下位机发送信号。')]
];
function exhibit(i){
  const [file,name,caption]=exhibits[i];
  return `<figure><button type="button" data-image="${i}" aria-label="${t('Enlarge','放大查看')} · ${name}">
    <img src="media/dac-${file}" alt="${name}" loading="lazy"><span aria-hidden="true">${icon('expand')}</span>
  </button><figcaption><strong>${name}</strong>${caption}</figcaption></figure>`;
}
const commands=[
  ['01',t('Home','复位'),t('Move to the forward limit, then return to the home switch.','前进至限位开关，再反向退回原点。')],
  ['02',t('Stop feed','停止送料'),t('Disable the stepper pulse output.','关闭步进电机的脉冲输出。')],
  ['03',t('Assemble','装配'),t('Feed to the limit, flip the tray, press, retract and rotate the fixture.','送料至限位，依次执行翻转、下压、回撤和换位。')]
];
document.documentElement.lang=zh?'zh-CN':'en';
if(!staticPage)document.title=project.name+' · Yizhe Sun';
if(!document.body.querySelector('main'))document.body.innerHTML=`
  ${projectHeader(home,pageUrl('assembly',!zh))}
  <main class="wrap assembly">
    <div class="project-title">
      <div class="venue">${t('Tianjin University of Science and Technology · 2022–23','天津科技大学 · 设计与建造 · 2022–23')}</div>
      <h1>${project.name}</h1>
    </div>
    <section id="prototype">
      <div>
        <video id="demo" src="media/dac-team.mp4" poster="media/dac-team.jpg" controls playsinline muted preload="metadata" aria-label="${project.name}"></video>
        <div class="chapters">${chapters.map(([s,name])=>`<button data-time="${s}"><span>${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</span>${name}</button>`).join('')}</div>
      </div>
      <div class="overview">
        <p>${t('Our team built a two-station assembly machine. The camera identifies a part in the tray, the desktop application sends a command, and the STM32 coordinates the slide and pneumatic cylinders to press the part into place.',
          '我们做了一台双工位装配样机。相机识别托盘上的工件后，上位机通过串口发出指令，STM32 控制滑台送料，再协调气缸完成翻转、压装和换位。')}</p>
        <h3>${t('My role','我的工作')}</h3>
        <p>${t('I helped model the parts and prepare machining drawings. I designed and soldered the STM32 control board, wrote the C firmware and tested each actuator before connecting the controller to our team’s vision software.',
          '我参与了机械建模和加工图绘制，设计并焊接 STM32 控制板，用 C 编写嵌入式程序。我先用板载按键逐个测试执行机构，再通过串口与团队的视觉上位机联调。')}</p>
        <div class="jump-links">
          <a class="action" href="#hardware">${t('Hardware','硬件成果')}${icon('down')}</a>
          <a class="action" href="#software">${t('Software','软件成果')}${icon('down')}</a>
          <a class="action" href="#simulation">${t('3D walkthrough','动作演示')}${icon('down')}</a>
        </div>
      </div>
    </section>
    <section id="hardware">
      <h2>${t('Hardware','硬件成果')}</h2>
      <h3>${t('From CAD to a working machine','从图纸到可运行的样机')}</h3>
      <p>${t('I prepared the baseplate and workpiece drawings. On the assembled machine, a stepper motor drives the lead screw. When the slide reaches the limit switch, a pneumatic cylinder moves the rack and turns the tray over the fixture.',
        '我负责底板和两种工件的图纸。样机上，步进电机通过丝杠带动滑台。滑台触发限位开关后停止，气缸推动齿条，带动齿轮将托盘翻转至夹具上方。')}</p>
      <div class="exhibits mechanical">${[0,1,2].map(exhibit).join('')}</div>
      <h3>${t('STM32 control board','STM32 控制板')}</h3>
      <p>${t('I drew the schematic, routed the PCB and soldered and tested the board. The first version used relays. In the revised design, four MOSFET outputs switch the pneumatic valves, while a separate driver controls the stepper motor.',
        '我绘制原理图、完成 PCB 布线，并焊接和测试控制板。第一版使用继电器。第二版设计采用四路 MOS 开关控制气阀，另设步进电机驱动电路。')}</p>
      <div class="exhibits boards">${[6,3,4,5].map(exhibit).join('')}</div>
    </section>
    <section id="software">
      <h2>${t('Software','软件成果')}</h2>
      <h3>${t('Vision and serial communication','视觉识别与串口通信')}</h3>
      <p>${t('Our team built a PyQt interface for the camera and serial port. I wrote the controller-side serial code and tested it with the application. In this run the software identified the blue part, then sent the command to the board.',
        '团队用 PyQt 开发了相机检测与串口控制界面。我编写下位机串口程序，并配合上位机联调。这次演示中，软件识别出蓝色工件，随后提示已向控制板发送信号。')}</p>
      <div class="software-grid">
        <div class="exhibits screens">${[7,8].map(exhibit).join('')}</div>
        <div class="firmware"><h3>${t('STM32 firmware','STM32 嵌入式程序')}</h3>
          <div class="meta">STM32F103C8 · C · USART1 · 9600 baud</div>
          <dl>${commands.map(([code,name,desc])=>`<div><dt><code>0x${code}</code>${name}</dt><dd>${desc}</dd></div>`).join('')}</dl>
          <details>
            <summary>${t('View firmware excerpt','查看固件代码片段')}</summary>
            <pre lang="en">PWM_OFF();
qigang_state(ZHIXIAN,ON);
Delay_s(3);
qigang_state(CHONGYA,ON);
Delay_s(3);
qigang_state(CHONGYA,OFF);
Delay_s(1);
qigang_state(ZHIXIAN,OFF);
Delay_s(1);
qigang_state(XUANZHUAN,ON);
Delay_s(3);
qigang_state(XUANZHUAN,OFF);</pre>
            <small>${t('From task() in qigang.c. The delays set the intervals between valve commands.','节选自 qigang.c 的 task()。延时表示阀门指令之间的间隔。')}</small>
          </details>
        </div>
      </div>
      <div class="jump-links evidence">
        <button class="action" data-seek="29">${icon('play')} 0:29 · ${t('See the command sent','查看指令发送')}</button>
        <button class="action" data-seek="47">${icon('play')} 0:47 · ${t('Watch the hardware respond','查看实机执行')}</button>
      </div>
    </section>
    ${simulation}
  </main>
  <dialog id="gallery" aria-labelledby="image-name">
    <div class="dialog-head"><h3 id="image-name"></h3><span id="image-index"></span><button id="close" aria-label="${t('Close','关闭')}">${icon('close')}</button></div>
    <img id="large-image" alt="">
    <div class="gallery-controls">
      <button id="previous" aria-label="${t('Previous image','上一张')}">${icon('left')}</button>
      <p id="image-caption" aria-live="polite"></p>
      <button id="next" aria-label="${t('Next image','下一张')}">${icon('right')}</button>
    </div>
  </dialog>
  ${projectFooter(project,home)}`;
setupTheme();
const stopSimulation=setupSimulation();
const demo=$('#demo');
demo.onplay=stopSimulation;
const chapterButtons=$$('.chapters button');
for(const btn of [...chapterButtons,...$$('[data-seek]')])btn.onclick=()=>{
  demo.currentTime=Number(btn.dataset.time??btn.dataset.seek);
  demo.play().catch(()=>{ /* The native controls remain available. */ });
  if(btn.hasAttribute('data-seek'))demo.scrollIntoView({block:'center'});
};
const gallery=$('#gallery');
const images=$$('[data-image]');
let currentImage=0;
function inspectImage(n){
  currentImage=(n+images.length)%images.length;
  const [file,title,caption]=exhibits[images[currentImage].dataset.image];
  $('#large-image').src='media/dac-'+file;
  $('#large-image').alt=title;
  $('#image-name').textContent=title;
  $('#image-index').textContent=(currentImage+1)+' / '+images.length;
  $('#image-caption').textContent=caption;
}
images.forEach((btn,i)=>btn.onclick=()=>{
  demo.pause();stopSimulation();inspectImage(i);gallery.showModal();
});
$('#previous').onclick=()=>inspectImage(currentImage-1);
$('#next').onclick=()=>inspectImage(currentImage+1);
$('#close').onclick=()=>gallery.close();
gallery.onkeydown=e=>{
  if(e.key==='ArrowLeft')inspectImage(currentImage-1);
  if(e.key==='ArrowRight')inspectImage(currentImage+1);
};
gallery.onclick=e=>{
  if(e.target!==gallery)return;
  const r=gallery.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)gallery.close();
};
demo.ontimeupdate=demo.onloadedmetadata=()=>{
  const time=demo.currentTime;
  chapterButtons.forEach((btn,i)=>{
    const start=chapters[i][0], end=chapters[i+1]?.[0]??demo.duration;
    const percent=Math.max(0,Math.min(100,(time-start)/(end-start)*100));
    btn.style.setProperty('--done',percent+'%');
    btn.setAttribute('aria-current',String(time>=start && time<end));
  });
};
const switchLanguage=$('.language').href;
function keepSection(){
  const section=['hardware','software','simulation'].filter(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.4).at(-1);
  $('.language').href=switchLanguage+(section?'#'+section:'');
}
window.addEventListener('scroll',keepSection,{passive:true});
keepSection();

