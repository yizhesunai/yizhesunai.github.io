// Relative model coordinates. Y points up, Z toward the operator. No metric scale.
function createStation(canvas) {
  const T=THREE, V=(...xyz)=>new T.Vector3(...xyz);
  const renderer=createMotionRenderer(canvas);
  if(!renderer)return null;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.04;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,1,2500);
  // A procedural studio environment keeps polished surfaces readable at all angles.
  const sky=document.createElement('canvas');
  sky.width=512; sky.height=256;
  const c=sky.getContext('2d');
  const g=c.createLinearGradient(0,0,0,256);
  ['#f9fbff','#96a6b5','#354453','#eff4ff','#88847a','#f5eee5'].forEach((s,i)=>g.addColorStop([0,.36,.5,.55,.68,1][i],s));
  c.fillStyle=g;c.fillRect(0,0,512,256);c.fillStyle='#fff';
  for (const x of [16,94,221,246,375,450]) c.fillRect(x,12,19,108);
  const env=new T.CanvasTexture(sky);
  env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;
  scene.environment=env;
  scene.add(new T.HemisphereLight(0xfffaff,0xf7efe6,1.04));
  function light(x,y,z,power,color){
    const l=new T.DirectionalLight(color,power); l.position.set(x,y,z);scene.add(l);return l;
  }
  const key=light(-160,400,220,2.25,0xfff5ea);
  light(130,160,-180,1.7,0xe1eeff);
  key.castShadow=true; key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-225,right:225,top:242,bottom:-205,near:10,far:880});
  key.shadow.normalBias=.5;key.shadow.bias=-.00025;
  const mat=(color,metalness=.45,roughness=.33)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const al=mat(0xc1c9d1,.77),steel=mat(0x8796a4,.88,.2),dark=mat(0x192633,.52),
    blue=mat(0x075da3,.56),capBlue=mat(0x0084e3,.5,.23),red=mat(0xc22e25,.55,.23),
    orange=mat(0xe74a16,.1,.35),brass=mat(0xc98a38,.72),pcb=mat(0x163e41,.15),
    white=mat(0xf3eee3,.15), black=mat(0x15191d,.15);
  const meshes=new Map();
  function geometry(id,fn){if(!meshes.has(id))meshes.set(id,fn());return meshes.get(id)}
  function add(parent,node,x=0,y=0,z=0){
    parent.add(node);node.position.set(x,y,z);return node;
  }
  const group=(parent,...args)=>add(parent,new T.Group(),...args);
  function mesh(p,geo,m,...pos){
    const o=add(p,new T.Mesh(geo,m),...pos);o.castShadow=o.receiveShadow=true;return o;
  }
  function box(p,m,w,h,d,...pos){
    const o=mesh(p,geometry('box',()=>new T.BoxGeometry()),m,...pos);
    o.scale.set(w,h,d);return o;
  }
  function cyl(p,m,r,h,x,y,z,axis='y',n=36){
    const o=mesh(p,geometry('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),m,x,y,z);
    o.scale.set(r,h,r);
    if(axis==='x')o.rotation.z=-Math.PI/2;
    if(axis==='z')o.rotation.x=Math.PI/2;
    return o;
  }
  function ring(p,m,outer,inner,h,x,y,z){
    const shape=new T.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);
    const hole=new T.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);
    const geo=new T.ExtrudeGeometry(shape,{depth:h-.6,bevelSize:.3,bevelThickness:.3,bevelSegments:2,curveSegments:28});
    geo.center();const o=mesh(p,geo,m,x,y,z);o.rotation.x=-Math.PI/2;return o;
  }
  function hose(p,m,r,...coords){
    const curve=new T.CatmullRomCurve3(coords.map(pt=>V(...pt)));
    mesh(p,new T.TubeGeometry(curve,44,r,9,false),m);
  }
  function bolt(p,x,y,z,r=1.9){
    cyl(p,steel,r,1.5,x,y+.75,z,'y',12);
    cyl(p,dark,r*.56,.22,x,y+1.5,z,'y',6);
  }
  const floor=new T.Mesh(new T.PlaneGeometry(1500,1500),new T.ShadowMaterial({opacity:.14}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const grid=new T.GridHelper(780,39,0x979ca1,0xb2b3b0);
  grid.material.transparent=true;grid.material.opacity=.26;scene.add(grid);
  const base=group(scene);
  box(base,al,334,6,254,0,10,0);
  for(const x of [-151,151])for(const z of [-112,112]){
    cyl(base,black,10,7,x,3.5,z);bolt(base,x,13,z,3);
  }
  // Linear axis, guide rails, motor, coupler and lead screw.
  box(base,steel,246,9,54,-2,17.5,-25);
  for(const z of [-45,-5]){
    box(base,dark,242,4,7,-2,24,z);
    cyl(base,steel,3,240,-2,28,z,'x');
    for(const x of [-112,-88,-64,-40,-16,8,32,56,80,104])bolt(base,x,22,z+(z===-45?7:-7),1.3);
  }
  for(const x of [-114,113]){
    box(base,dark,10,24,35,x,34,-25);
    cyl(base,steel,8,14,x,35,-25,'x');
  }
  const screw=group(base,0,35,-25);
  cyl(screw,steel,3.5,232,0,0,0,'x');
  const helix=[];
  for(let i=0;i<=900;i++)helix.push(V(-108+i*.24,3.54*Math.sin(i*.4),3.54*Math.cos(i*.4)));
  mesh(screw,new T.TubeGeometry(new T.CatmullRomCurve3(helix),900,.88,6,false),al);
  box(base,dark,32,35,36,-149,34,-25);
  for(const x of [-163,-134]) box(base,steel,4,36,37,x,34,-25);
  cyl(base,al,8,14,-125,35,-25,'x');
  for(let i=0;i<4;i++)cyl(base,dark,8.1,.65,-130+3*i,35,-25,'x');
  const slide=group(base,42,0,-25);
  for(const z of [-20,20])box(slide,dark,72,14,11,0,37,z);
  cyl(slide,brass,9,20,0,35,0,'x');
  box(slide,al,98,7,58,0,47.5,0);
  for(const x of [-42,42]){
    box(slide,al,10,51,20,x,76,0);
    box(slide,steel,10,4,42,x,53,0);
    for(const z of [-16,16])bolt(slide,x,55,z);
    cyl(slide,dark,8,11,x,91,0,'x');
  }
  const flip=group(slide,0,91,0);
  cyl(flip,steel,5.6,102,0,0,0,'x');
  cyl(flip,al,10,35,0,0,0,'x');
  box(flip,al,31,12,46,0,0,26);
  ring(flip,al,17.5,14.65,26,0,0,64);
  cyl(flip,steel,2.6,2,0,0,81.5,'z',10);
  cyl(flip,dark,13,11,-27,0,0,'x');
  for(let i=0;i<20;i++){
    const tooth=group(flip,-27,0,0);tooth.rotation.x=i*Math.PI/10;
    box(tooth,steel,11,3.4,2.45,0,13.6,0);
  }
  // Pneumatic rack on the carriage, mechanically linked to the pinion above.
  cyl(slide,al,10,49,-27,75,-78,'z');
  for(const z of [-100,-55])box(slide,dark,24,24,5,-27,75,z);
  const rack=group(slide,-27,75,0);
  cyl(rack,steel,3.1,54,0,0,-49,'z');
  box(rack,steel,11,5,54,0,0,1);
  for(let i=-6;i<=6;i++)box(rack,al,10,2,2,0,3,i*4);
  // Two receivers on a rotary pneumatic table.
  box(base,al,85,13,65,42,19.5,63);
  cyl(base,steel,31,4,42,28,63);
  const table=group(base,42,0,63);
  box(table,blue,41,5,90,0,32.5,0);
  for(const z of [-24,24]){
    cyl(table,blue,19,5,0,37.5,z);
    ring(table,z>0?red:blue,17.4,10.8,15,0,47.5,z);
    for(const x of [-15,15])bolt(table,x,35,z>0?5:-5);
  }
  function part(parent,m,x,y,z){
    const p=group(parent,x,y,z);
    cyl(p,m,14,21.6,0,0,0);
    cyl(p,m,13.7,.4,0,11,0);
    cyl(p,m,9.9,12,0,-16.8,0);return p;
  }
  part(table,red,0,65.8,24);
  const plug=part(flip,capBlue,0,0,64);
  const installed=part(table,capBlue,0,65.8,-24);
  // Press frame, cylinder, guide rods, press tip and end fittings.
  for(const x of [-24,108]){
    box(base,al,15,176,15,x,101,39);
    box(base,steel,29,5,32,x,15.5,39);
    for(const dx of [-10,10])bolt(base,x+dx,18,49,2);
  }
  box(base,al,156,7,64,42,192.5,39);
  for(const x of [-24,108])for(const z of [24,54])bolt(base,x,196,z,2.6);
  cyl(base,steel,15,9,42,185,39);
  cyl(base,al,19,62,42,231,39);
  for(const y of [201,261])box(base,dark,44,10,44,42,y,39);
  for(const x of [24,60])for(const z of [21,57]){
    cyl(base,steel,1.7,62,x,230,z);bolt(base,x,266,z,2.5);
  }
  const press=group(base,42,0,39);
  cyl(press,steel,6.7,104,0,159.8,0);
  cyl(press,dark,8.3,10.6,0,102.5,0);
  for(const y of [201,261])cyl(base,brass,4,10,16,y,39,'x',6);
  // Low-pressure regulator, valve bank, tubing and control board.
  box(base,steel,94,4,58,-100,15,73);
  for(const x of [-101,-82,-63]){
    box(base,dark,16,23,49,x,28.5,73);
    box(base,blue,16,16,17,x,25,48);
    for(const z of [69,86]){
      cyl(base,brass,4,6,x,43,z,'y',6);cyl(base,white,4.4,4,x,48,z);
    }
  }
  cyl(base,dark,17,48,-134,41,75);cyl(base,black,11,20,-134,74,75);
  cyl(base,red,12,4,-134,68,75);
  cyl(base,dark,16,12,-134,49,95,'z');cyl(base,white,14,1,-134,49,101,'z');
  box(base,red,1.2,14,1,-134,49,102).rotation.z=-.62;
  for(const [n,x,y] of [[0,-101,201],[1,-82,261]]){
    hose(base,orange,1.7,[x,50,69],[x,62,68],[-46,76,50],[-38,140,42+n*6],[-33,y,34],[12,y,39]);
  }
  for(const z of [46,78]) {
    cyl(base,brass,3,9,88,19,z,'x',6);
    hose(base,orange,1.65,[92,19,z],[103,24,z+6],[97,21,110],[-35,20,111],[-63,42,100],[-63,50,z===46?69:86]);
  }
  const board=group(base,41,214,70);
  box(board,pcb,114,40,2,0,0,0);
  box(board,dark,17,17,2,0,3,2).rotation.z=Math.PI*.25;
  for(let i=0;i<12;i++)box(board,brass,1,4,2,i*2-11,-12,2);
  for(const x of [-46,-32,31,45]){
    box(board,blue,12,14,9,x,4,5);
    box(board,orange,11,7,7,x,-12,4);
    for(const dx of [-3,0,3])cyl(board,steel,.9,1,x+dx,-12,8,'z',8);
  }
  for(let i=0;i<6;i++)box(board,steel,1.2,12,6,14+i*2,5,4);
  const led=mat(0xe84417);led.emissive.setHex(0xff2904);
  for(const x of [-21,-17,14])cyl(board,led,1.45,2,x,-6,2,'z');
  // Vision sensor above the pickup side.
  cyl(base,steel,4,147,-99,86,-82);
  box(base,dark,86,8,10,-60,158,-82);
  box(base,dark,25,26,27,-23,142,-82);
  cyl(base,black,10,14,-23,123,-82);cyl(base,blue,7,1,-23,116,-82);
  hose(base,black,1.8,[-24,154,-83],[-28,180,-88],[-96,179,-88],[-110,108,-90],[-122,27,-68],[-148,21,-45]);

  let yaw=.49,pitch=.41,dist=530,target=V(0,104,0);
  function paint(){
    const v=V(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw));
    camera.position.copy(target).addScaledVector(v,dist*Math.max(1,1.23/camera.aspect));
    camera.lookAt(target);renderer.render(scene,camera);
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);paint();
  }
  new ResizeObserver(resize).observe(canvas);
  let anchor=null;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);anchor=[e.clientX,e.clientY,yaw,pitch];
  };
  canvas.onpointermove=e=>{
    if(!anchor)return;
    yaw=anchor[2]-(e.clientX-anchor[0])*.009;
    pitch=Math.max(.04,Math.min(1.56,anchor[3]+(e.clientY-anchor[1])*.009));paint();
  };
  canvas.onlostpointercapture=()=>anchor=null;
  function zoom(by){dist=Math.max(128,Math.min(940,dist*by));paint()}
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))};
  function view(name){
    const views={
      full:[.49,.41,672,0,96,0],
      close:[.32,.68,254,42,76,38],
      side:[1.43,.24,427,41,92,2],
      top:[.01,1.55,630,0,42,0]
    };
    const [a,b,d,...point]=views[name];yaw=a;pitch=b;dist=d;target.set(...point);paint();
  }
  function setPose({feed,angle,ram,seated,turn}){
    slide.position.x=42-21*(1-feed);
    screw.rotation.x=-feed*21*2*Math.PI/3.77;
    flip.rotation.x=angle-Math.PI;
    rack.position.z=19-angle*13;
    table.rotation.y=turn;
    press.position.y=60-80.2*ram;
    plug.position.y=-Math.max(0,80.2*ram-55);
    plug.visible=!seated;installed.visible=seated;
    paint();
  }
  resize();view('full');return {setPose,view,zoom};
}
