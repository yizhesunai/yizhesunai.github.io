// Edit the two languages together. The file works without a web server.
const options = new URLSearchParams(location.search);
// In the Pages build each language has its own HTML. Local source files
// continue to work directly from disk with the original query parameters.
const staticPage = document.documentElement.dataset.page;
const zh = staticPage ? document.documentElement.lang.startsWith('zh') : options.get('lang') === 'zh';
const t = (english, chinese) => zh ? chinese : english;
function pageUrl(page, chinese=zh) {
  if (!staticPage) {
    const file=page==='cv'?'index':page;
    return file+'.html?lang='+(chinese?'zh':'en')+(page==='cv'?'&cv':'');
  }
  if (page==='index') return chinese?'zh.html':(location.protocol==='file:'?'index.html':'./');
  return page+(chinese?'-zh':'')+'.html';
}
// Preserve old links, including the two CV variants, project anchors and video IDs.
if (staticPage && (options.has('lang') || options.has('cv'))) {
  const lang=options.has('lang')?options.get('lang')==='zh':zh;
  const page=staticPage==='index'&&options.has('cv')?'cv':staticPage;
  const target=new URL(pageUrl(page,lang),location.href);
  const remaining=new URLSearchParams(options);
  remaining.delete('lang');remaining.delete('cv');
  target.search=remaining.toString();
  target.hash=location.hash;
  location.replace(target.href);
}
const profile = {
  email: 'yizhe.sun.ai@gmail.com',
  github: 'https://github.com/yizhesunai',
  linkedin: 'https://www.linkedin.com/in/yizhe-undefined-4b319842b/',
  role: t('Algorithm Engineer', '算法工程师'),
  company: 'Current Robotics',
  bio: [
    t('I study how humanoid robots learn from human demonstrations. My work focuses on dexterous manipulation, from tracking finger motion to testing grasps on real robots.',
      '我研究人形机器人如何从人的示范中学习。现在，我主要关注灵巧操作，从追踪手指运动到在真机上验证抓取效果。'),
    t(`At the Midea Group AI Research Institute, I worked on whole-body teleoperation and co-authored <a href="${pageUrl('humanoidexo')}">HumanoidExo</a>.`,
      `此前，我在美的集团 AI 研究院研究人形机器人的全身遥操作，是 <a href="${pageUrl('humanoidexo')}">HumanoidExo</a> 论文的作者之一。`)
  ]
};

// Video IDs correspond to the numbered files in the original project archive.
const clips = {
  '20': [t('Bimanual T-shirt folding','双手折叠 T 恤'), '0:45', '3×'],
  '15': [t('Walk 8 m, then pick and place','行走 8 米后抓放玩具'), '0:11', '3×'],
  '17': [t('Loading a washing machine','家庭场景装载衣物'), '0:38', '3×'],
  '04': [t('Exoskeleton data collection','穿戴外骨骼采集动作'), '0:07'],
  '07': [t('Demonstration and replay','动作采集与真机回放'), '0:18'],
  '08': [t('Tabletop pick and place','桌面玩具抓放'), '0:17', '2×'],
  '09': [t('Picking up an unfamiliar bottle','抓放未见过的瓶子'), '0:08', '2×'],
  '16': [t('Recovery after a disturbance','受干扰后恢复操作'), '0:27', '3×'],
  '18': [t('Laundry with error recovery','连续装载与自主纠错'), '0:57', '3×'],
  '19': [t('Outdoor walking','户外自主行走'), '0:11', '2×'],
  '01': [t('Project highlights','项目集锦'), '0:11'],
  'dac': [t('Vision-guided assembly station','视觉引导智能装配台'), '1:07']
};
const featured = ['20','15','17','04'];
const library = [...featured,'07','09','08','16','18','19','01'];
const projectURL = 'https://humanoid-exo.github.io/';
const papers = [
  {
    id: 'humanoidexo',
    title: 'HumanoidExo: Scalable Whole-Body Humanoid Manipulation via Wearable Exoskeleton',
    authors: ['Rui Zhong', 'Yizhe Sun', 'Junjie Wen', 'Jinming Li', 'Chuang Cheng', 'Wei Dai', 'Zhiwen Zeng', 'Huimin Lu', 'Yichen Zhu', 'Yi Xu'],
    equal: ['Rui Zhong','Yichen Zhu'], venue: 'ICRA 2026', video: '17',
    url: 'https://arxiv.org/abs/2510.03022', project: projectURL,
    summary: t('We collected whole-body demonstrations with a wearable exoskeleton. In the laundry task, adding 195 exoskeleton demonstrations to five robot demonstrations raised success from 5% to 80% on familiar garments and from 5% to 75% on unseen garments.',
      '我们用可穿戴外骨骼采集全身动作。在装载衣物任务中，向 5 条真机遥操作示教中加入 195 条外骨骼示教后，见过的衣物上成功率从 5% 提升到 80%，未见过的衣物上从 5% 提升到 75%。'),
    bib: `@inproceedings{zhong2026humanoidexo,
  booktitle = {IEEE International Conference on Robotics and Automation (ICRA)},
  year = {2026},
  eprint = {2510.03022},
  archivePrefix = {arXiv}`
  }
];
const projects = [
  {
    video: '09', name: 'HumanoidExo', meta: t('Midea Group AI Research Institute · 2025','美的集团 AI 研究院 · 2025'),
    page: pageUrl('humanoidexo'),
    summary: t('We used a wearable exoskeleton to teach humanoid robots whole-body tasks. I built the G1 teleoperation system and deployed a policy for loading laundry.',
      '我们用可穿戴外骨骼采集示教，让人形机器人学习全身操作。我搭建了宇树 G1 全身遥操作系统，并在真机上部署了衣物装载策略。'),
    text: t('I worked on whole-body teleoperation and trained and deployed a vision-language-action policy on the Unitree G1. Our team tested how the robot handles tasks such as walking up to a table, picking up toys and loading laundry.',
      '我参与全身遥操作系统搭建，在宇树 G1 上训练和部署视觉语言动作策略。团队用行走抓放、装载衣物等任务测试机器人在真实环境中的表现。')
  },
  {
    video: 'dac', name: clips.dac[0], meta: t('TUST · Design and Construction · 2022–23','天津科技大学 · 设计与建造 · 2022–23'),
    page: pageUrl('assembly'),
    summary: t('Our two-station prototype sorts parts by pattern and color before pressing them into place. I designed the STM32 board and wrote the firmware that controls the slide and pneumatic cylinders.',
      '团队制作的双工位样机按图案和颜色分拣工件，再完成压装。我设计了 STM32 控制板，并编写了控制滑台和气缸的程序。'),
    text: t('Our two-station prototype sorts parts by pattern and color, then presses them into place. I designed and soldered the STM32 board, programmed the slide and pneumatic cylinders in C, and connected the board to the vision software.',
      '团队制作的双工位样机按图案和颜色分拣工件，再完成压装。我设计并焊接 STM32 控制板，用 C 语言控制滑台和气缸，并通过串口与视觉上位机联调。'),
    action: t('Watch demo','观看演示')
  }
];
const historyItems = [
  [t('Feb 2026 – Present','2026.02 至今'), 'Current Robotics', profile.role,
   t('I develop methods for mapping human hand motion to robot hands and evaluate grasps in simulation and on physical hardware.','研究人手到灵巧手的动作重定向，在仿真环境和真实硬件上评估抓取效果。')],
  [t('Mar 2025 – Jan 2026','2025.03 – 2026.01'), t('Midea Group AI Research Institute','美的集团 AI 研究院'), t('Algorithm Engineer, Embodied AI','具身智能算法工程师'),
   t('I joined as an intern and moved into a full-time role in July 2025. My work spanned robot teleoperation, imitation learning and real-world deployment.','实习后于 2025 年 7 月转为全职，从事机器人遥操作、模仿学习与真机部署。')],
  [t('Sep 2021 – Jun 2025','2021.09 – 2025.06'), t('Tianjin University of Science and Technology','天津科技大学'), t('Bachelor’s degree in Artificial Intelligence','人工智能专业本科'), '']
];
