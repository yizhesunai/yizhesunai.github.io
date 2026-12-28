const paper=papers.find(p=>p.id==='humanoidexo');
const project=projects.find(p=>p.name==='HumanoidExo');
const home=pageUrl('index')+'#projects';
const contributions=[
  [t('Whole-body teleoperation','全身遥操作'),
   t('I built a Meta Quest 3S teleoperation system for the Unitree G1. I used it to collect demonstrations of how to lower the torso, reach into a basket and move a garment into the washer.',
     '我用 Meta Quest 3S 搭建了宇树 G1 全身遥操作系统，采集机器人降低身体重心、伸手探入衣篮、将衣物送进洗衣机的连续动作。')],
  [t('Exoskeleton demonstrations','外骨骼示教采集'),
   t('I helped develop the wearable system and validate whole-body policies on the robot. Our team converted recordings of the operator’s torso, arm and leg movements into demonstrations for training.',
     '我参与了可穿戴外骨骼系统的研发和全身操作策略的真机验证。团队把穿戴者躯干、上肢和下肢的动作转换为可用于训练的示教数据。')],
  [t('Training and deployment','策略训练与部署'),
   t('I prepared the demonstration data, trained a vision-language-action policy and deployed it on the G1. In the laundry task, I tested the policy with real garments that changed shape as the robot grasped them.',
     '我整理示教数据，训练视觉语言动作策略，并把推理程序部署到 G1 上。我在真实洗衣机场景中测试衣物取放，观察抓取后衣物形状变化对操作的影响。')]
];
const mainClips=['17','07','04','18'];
const remaining=library.filter(key=>!mainClips.includes(key));
const brief={'17':t('Laundry','装载衣物'),'07':t('Replay','真机回放'),'04':t('Capture','动作采集'),'18':t('Recovery','自主纠错')};
function clipButton(key){
  const [name,duration]=clips[key];
  return `<button data-clip="${key}" aria-label="${name} · ${duration}" title="${name}">
    <img src="media/${key}.jpg" alt=""><span>${brief[key]||name}</span></button>`;
}
const experiments=[[5,0,5,5],[5,195,80,75],[200,0,80,80]];
const resultsTitle=t('Team results · Real-robot success rates','团队实验结果 · 真机任务成功率');
const garmentLabels=t(['Seen garments','Unseen garments'],['训练中见过','训练中未见过']);
function resultChart(){
  const rows=experiments.map(([robot,exo,...scores])=>{
    const label=t(robot+' robot demos'+(exo?' + '+exo+' exoskeleton demos':''),robot+' 条真机示教'+(exo?' + '+exo+' 条外骨骼示教':''));
    return `<li>
      <div>${label}</div>
      ${scores.map((score,i)=>`<div class="bar-line">
        <span class="visually-hidden">${garmentLabels[i]}</span>
        <div class="rail" aria-hidden="true"><i style="width:${score}%"></i></div>
        <strong>${score}%</strong>
      </div>`).join('')}
    </li>`;
  }).join('');
  return `<div id="result-chart">
    <div class="legend" aria-hidden="true">${garmentLabels.map(label=>`<span>${label}</span>`).join('')}</div>
    <ul>${rows}</ul>
  </div>`;
}
document.documentElement.lang=t('en','zh-CN');
if(!staticPage)document.title=project.name+' · Yizhe Sun';
if(!document.body.querySelector('main'))document.body.innerHTML=`
  ${projectHeader(home,pageUrl('humanoidexo',!zh))}
  <main class="wrap exo">
    <div class="project-title">
      <div class="venue">${project.meta} &nbsp; / &nbsp; ${paper.venue}</div>
      <div class="title-line"><h1>${project.name}</h1>
        <div class="links">
          <a href="${paper.url}" ${external}>${icon('file')}${t('Paper','论文')}</a>
          <a href="${paper.project}" ${external}>${icon('globe')}${t('Project website','项目官网')}</a>
        </div>
      </div>
      <p>${t('How can a humanoid learn to load a washing machine with only a few demonstrations on the robot? We used a wearable exoskeleton to collect the rest directly from people.',
        '只有少量真机示教，怎样让人形机器人学会把衣物放进洗衣机？我们用可穿戴外骨骼直接记录人的动作，补充训练所需的示教。')}</p>
    </div>
    <section class="story" id="work">
      <div class="contributions">
        <h2>${t('My contributions','我的工作')}</h2>
        <ol>${contributions.map(([heading,copy])=>`<li><h3>${heading}</h3><p>${copy}</p></li>`).join('')}</ol>
      </div>
      <div class="gallery">
        <video id="player" controls playsinline muted preload="metadata" poster="media/17.jpg" aria-label="${clips['17'][0]}"></video>
        <div class="caption"><strong id="playing" aria-live="polite"></strong><a href="${paper.project}" ${external}>${t('Team demo','团队演示')} ↗</a></div>
        <div class="strip">${mainClips.map(clipButton).join('')}</div>
        <details class="more">
          <summary>${t('More team demos','更多团队演示')} (${remaining.length}) ${icon('down')}</summary>
          <div class="extra">${remaining.map(clipButton).join('')}</div>
        </details>
      </div>
    </section>
    <section id="laundry">
      <h2>${t('Laundry loading on the G1','G1 衣物装载实验')}</h2>
      <div class="results">
        <div class="observation">
          <h3>${t('What I learned','我的观察')}</h3>
          <p>${t('When the G1 leans forward, its view changes and the washer door can hide part of a garment. Pulling one corner changes where the rest of the fabric lies. That makes the next grasp hard to predict.',
             'G1 俯身时视野会改变，洗衣机舱门可能挡住部分衣物。抓起衣角后，其余布料的位置也会跟着变化，下一次落手的位置就很难预判。')}</p>
          <p>${t('On familiar garments, the mixed dataset matched the 80% success rate of 200 robot demonstrations. On unseen garments, it fell five percentage points short. I want to understand which hand–fabric contacts are worth recording on the robot itself.',
             '在训练中见过的衣物上，混合示教和 200 条真机示教的成功率同为 80%。换成未见过的衣物，混合示教低了 5 个百分点。这让我想进一步弄清，哪些手与衣物的接触动作最值得用真机采集。')}</p>
          <button class="action" id="recovery">${icon('play')}${t('Watch the recovery at 0:39','查看 0:39 处的自主纠错')}</button>
        </div>
        <div class="evidence">
          <div class="result-head">
            <h3 id="result-title">${resultsTitle}</h3>
            <div role="group" aria-label="${t('Results format','结果展示方式')}">
              <button aria-pressed="true" aria-controls="result-chart">${t('Chart','图表')}</button>
              <button aria-pressed="false" aria-controls="result-table">${t('Table','表格')}</button>
            </div>
          </div>
          ${resultChart()}
          <table id="result-table" aria-labelledby="result-title" hidden>
            <thead><tr><th scope="colgroup" colspan="2">${t('Training demonstrations','训练示教数量')}</th><th scope="colgroup" colspan="2">${t('Test garments','测试衣物')}</th></tr>
            <tr>${t(['Robot','Exoskeleton','Seen','Unseen'],['真机','外骨骼','见过','未见过']).map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
            <tbody>${experiments.map(row=>`<tr>${row.map((v,i)=>`<td>${v}${i>1?'%':''}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
          <a class="source" href="https://arxiv.org/pdf/2510.03022#page=8" ${external}>${t('HumanoidExo · Table 1, p. 8','HumanoidExo · 第 8 页，表 1')} ↗</a>
        </div>
      </div>
    </section>
  </main>
  ${projectFooter(project,home)}`;
setupTheme();
const views=$$('.result-head button');
for(const btn of views)btn.onclick=()=>{
  for(const item of views){
    item.setAttribute('aria-pressed',String(btn===item));
    document.getElementById(item.getAttribute('aria-controls')).hidden=btn!==item;
  }
};
const player=$('#player');
const urlOptions=new URLSearchParams(location.search);
function selectClip(key,time=0,play=true){
  const [name,duration,speed]=clips[key];
  player.poster='media/'+key+'.jpg';
  player.src='media/'+key+'.mp4';
  player.setAttribute('aria-label',name);
  $('#playing').textContent=[name,duration,speed].filter(Boolean).join(' · ');
  $$('[data-clip]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.clip===key)));
  if(remaining.includes(key))$('.more').open=true;
  const nextLang=new URL(pageUrl('humanoidexo',!zh),location.href);
  if(key!=='17')nextLang.searchParams.set('clip',key);
  $('.language').href=nextLang.href;
  if(time)player.currentTime=time;
  if(play){
    player.play().catch(()=>{ /* Native controls allow manual playback. */ });
    const bounds=player.getBoundingClientRect();
    if(bounds.top<$('header').offsetHeight || bounds.bottom>innerHeight)player.scrollIntoView({block:'center'});
  }
}
for(const button of $$('[data-clip]'))button.onclick=()=>selectClip(button.dataset.clip);
$('#recovery').onclick=()=>selectClip('18',39);
const initial=urlOptions.get('clip');
selectClip(library.includes(initial)?initial:'17',0,false);
