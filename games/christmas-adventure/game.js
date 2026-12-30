const $=s=>document.querySelector(s)
const snowPartNames=['Large bottom snowball','Middle snowball','Head snowball','Top hat','Coals']
let playing=false
let hurtTime=0
let health=100,swingStart=-Infinity,swingPending=false,nextBite=0,biteStart=null
let caveReveal=null
let miloScene=-1,miloRefused=false
let snowmanScene=-1
let snowmanStrike=null
let parthScene=null
let lakeAction=null
const neoQuestStages=['lake-tools','lake-drilled','neo-return','neo-done',...forgeStages]
const parthQuestStages=['tower-pen','return-pen','parth-done',...neoQuestStages]
let rollTime=0,rollCooldown=0,rollYaw=0
const rollDuration=.43
const rollSpeed=21
let inside=null
let jumpHeight=0,jumpVelocity=0
let cutsceneActive=false,cutsceneStep=0,cutsceneTimer=0
const developerMode=new URLSearchParams(location.search).has('developer')
let treeQuest=(!developerMode&&localStorage.getItem('starfallTreeQuest'))||'find-tree'
let berryProgress={stage:'meet-mira',picked:[],wolves:0,snowParts:[]}
const snowmanFinishedStages=['snowman-done','smash-snowmen','snowmen-return','snowmen-done',...parthQuestStages]
const rollUnlocked=()=>['dojo-done','snowman',...snowmanFinishedStages].includes(berryProgress.stage)
if(!developerMode&&treeQuest==='find-alvin'){
 try{
  const saved=JSON.parse(localStorage.getItem('starfallBerryQuest'))
  if(saved&&['meet-mira','berries','meet-ivar','met-ivar','wolves','ginger','rescue','return-berry','done','milo-done','dojo-done','snowman',...snowmanFinishedStages].includes(saved.stage)&&Array.isArray(saved.picked)){
   berryProgress={stage:saved.stage==='met-ivar'?'meet-ivar':saved.stage,picked:[...new Set(saved.picked.filter(i=>Number.isInteger(i)&&i>=0&&i<10))],wolves:Math.min(3,Math.max(0,Number(saved.wolves)||0))}
   berryProgress.snowParts=Array.isArray(saved.snowParts)?[...new Set(saved.snowParts.filter(i=>Number.isInteger(i)&&i>=0&&i<5))]:[]
   berryProgress.smashed=Array.isArray(saved.smashed)?[...new Set(saved.smashed.filter(i=>Number.isInteger(i)&&i>=0&&i<6))]:[]
   berryProgress.lakeGear=(Number(saved.lakeGear)||0)&3
   berryProgress.forgeBits=(Number(saved.forgeBits)||0)&31
  }
 }catch{}
}
let treeSceneTime=-1
// Future quest endings can call completeChapter(number).
function completeChapter(n){
 if(n===unlocked && n<4){
  unlocked++
  if(!developerMode)localStorage.winterbell=unlocked
  menu()
 }
}
let unlocked=developerMode?1:Number(localStorage.winterbell)||1
const inventoryItems=['','','','','']
const backpackItems=Array.from({length:20},(_,i)=>i<5?inventoryItems[i]:'')
let selectedSlot=0
function inventorySlot(label,index,selected=false){
 const name=label.startsWith('Evil ornament ')?guardianCharms[Number(label.split(' ').pop())-1][1]:label
 return `<button aria-label="${name||'Empty slot'}" class="slot${selected?' selected':''}" data-slot="${index}" title="${name||'Empty slot'}"><small>${index+1}</small><span>${itemArt(label)}</span></button>`
}
function renderInventory(){
 const stage=berryProgress.stage
 const axeStages=['wolves','ginger','rescue','return-berry']
 inventoryItems[0]=axeStages.includes(stage)?'Battle axe':''
 inventoryItems[1]=stage==='return-berry'?'Berry':''
 inventoryItems[2]=(berryProgress.lakeGear&1)?'Ice drill':''
 inventoryItems[3]=(berryProgress.lakeGear&2)?'Fishing rod':''
 backpackItems[0]=['meet-mira','berries'].includes(stage)?'':'Evil ornament 1'
 backpackItems[1]=['done','milo-done'].includes(stage)||rollUnlocked()?'Evil ornament 2':''
 backpackItems[2]=stage==='milo-done'||rollUnlocked()?'Evil ornament 3':''
 backpackItems[3]=rollUnlocked()?'Evil ornament 4':''
 backpackItems[4]=snowmanFinishedStages.includes(stage)?'Evil ornament 5':''
 backpackItems[10]=['snowmen-done',...parthQuestStages].includes(stage)?'Evil ornament 6':''
 backpackItems[11]=['parth-done',...neoQuestStages].includes(stage)?'Evil ornament 7':stage==='return-pen'?'Parth’s pen':''
 inventoryItems[4]=stage==='forge-done'?'Rimebrand':''
 backpackItems[14]=stage==='forge-done'?'Evil ornament 9':''
 backpackItems[15]=stage==='forge-done'?'Evil ornament 10':''
 for(let i=2;i<5;i++)backpackItems[14+i]=stage==='forge-hunt'&&(berryProgress.forgeBits&(1<<i))?forgeNames[i]:''
 backpackItems[12]=['neo-return','neo-done',...forgeStages].includes(stage)?'Evil ornament 8':''
 backpackItems[13]=stage==='neo-return'?'Fish-shaped pen':''
 for(let i=0;i<5;i++)backpackItems[5+i]=stage==='snowman'&&berryProgress.snowParts.includes(i)?snowPartNames[i]:''
 $('#hotbar').innerHTML=inventoryItems.map((item,i)=>inventorySlot(item,i,i===selectedSlot)).join('')
 $('#backpack-grid').innerHTML=backpackItems.map((item,i)=>inventorySlot(item,i)).join('')
 document.querySelectorAll('#hotbar .slot').forEach(button=>button.onclick=()=>{selectedSlot=Number(button.dataset.slot);renderInventory()})
}
function toggleBackpack(force){
 const panel=$('#backpack');const open=force===undefined?!panel.classList.contains('show'):force
 panel.classList.toggle('show',open)
 if(playing){keys={};jx=jz=0}
 if(open&&document.pointerLockElement)document.exitPointerLock()
 if(!open&&playing&&!developerMode&&!document.body.classList.contains('touch'))capture()
}
renderInventory()
function menu(){
 previewHell=false
 $('main').classList.remove('hell')
 moveVelocity.set(0,0);gait=0
 hurtTime=0
 $('#damage-flash').style.opacity=0
 pickupFilm=null
 if(forgeFilm){if(forgeFilm.fx)world.remove(forgeFilm.fx);forgeFilm=null}
 parthScene=null
 if(lakeAction)hideLakeProps()
 lakeAction=null
 snowmanStrike=null
 if(snowmanScene>=0)oldManOutside.visible=droppedOrnament.visible=false
 snowmanScene=-1
 rollTime=rollCooldown=0
 $('#dojo').close()
 caveReveal=null
 if(miloScene>=0)santa.visible=sleighAlvin.visible=false
 miloScene=-1
 $('#milo-choice').close()
 $('#tree-dialogue').hidden=true
 if(inside)leaveHouse()
 health=100;refreshHealth();swingPending=false;swingStart=-Infinity;biteStart=null
 playing=false
 jumpHeight=jumpVelocity=0
 if(document.pointerLockElement)document.exitPointerLock()
 $('main').hidden=false;$('main').style.display='flex';$('nav').hidden=true
 document.body.classList.remove('gameplay');toggleBackpack(false)
 $('section').innerHTML=''
 ;['One','Two','Three','Four'].forEach((name,i)=>{
 let b=document.createElement('button')
 b.disabled=i>=unlocked
 const chapterTitle=b.disabled?'':['Starfall Hollow','Frozen Hell'][i]
 b.innerHTML='<b>0'+(i+1)+'</b><div><label>Chapter '+name+'</label><strong>'+chapterTitle+'</strong></div>'+(b.disabled?'<i aria-label="Locked"></i>':'<span>→</span>')
 b.onclick=e=>{
 if(i===1){
  if(previewHell)return beginFinale(true)
  previewHell=true
  $('main').classList.add('hell')
  b.querySelector('span').textContent='Enter →'
  return
 }
 if(previewHell){
  previewHell=false
  $('main').classList.remove('hell')
  $('section button:nth-child(2) span').textContent='→'
  return
 }
 if(i)return alert('This chapter is still in development.')
 document.body.classList.toggle('touch',e.pointerType==='touch'||!!e.sourceCapabilities?.firesTouchEvents)
 if(treeQuest!=='find-tree'){
 $('main').style.display='none'
 endArrivalCutscene()
 return
 }
 startArrivalCutscene()}
 $('section').append(b)
 })
}
menu()
$('#back').onclick=menu
$('#bag-button').onclick=()=>toggleBackpack()
if(location.hash==='#live'){
 window.rev=59
 $('#build').textContent='Live • 59'
 setInterval(()=>{let s=document.createElement('script');s.src='revision.js?'+Date.now();s.onload=()=>s.remove();document.head.append(s)},2000)
}
const T=THREE,canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true}),world=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.16,550)
const mapPanel=$('#minimap')
const mapRenderer=new T.WebGLRenderer({canvas:$('#minimap-view'),antialias:true})
mapRenderer.setSize(272,272,false)
mapRenderer.setClearColor(0x275887)
const mapCamera=new T.OrthographicCamera(-51,51,51,-51,1,145)
let mapX,mapZ,mapYaw
function drawMinimap(){
 const visible=playing&&!inside
 mapPanel.hidden=!visible
 if(!visible){mapX=undefined;return}
 if(x===mapX&&z===mapZ&&yaw===mapYaw&&!routeChanged)return
 routeChanged=false
 mapX=x;mapZ=z;mapYaw=yaw
 mapCamera.position.set(x,85,z)
 mapCamera.up.set(-sin(yaw),0,-cos(yaw))
 mapCamera.lookAt(x,0,z)
 const fog=world.fog
 world.fog=null
 try{mapRenderer.render(world,mapCamera)}
 finally{world.fog=fog}
}
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize()
world.fog=new T.FogExp2(0x94b3dc,.009)
world.add(new T.HemisphereLight(0xe1edff,0x9894ba,1.65))
let sun=new T.DirectionalLight(0xffe1bb,1.65);sun.position.set(50,65,25);world.add(sun)
const sky=new T.Mesh(new T.SphereGeometry(410,40,32),new T.ShaderMaterial({
 side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;void main(){vec3 d=normalize(v);float m=distance(d,normalize(vec3(.32,.36,-1.)));gl_FragColor=vec4(mix(vec3(.99,.66,.62),mix(vec3(.25,.42,.73),vec3(.025,.056,.2),smoothstep(.05,.64,d.y)),smoothstep(-.06,.16,d.y))+vec3(1.,.92,.68)*(1.-smoothstep(.064,.067,m)+.32*exp(-8.*m)),1.);}'
}));world.add(sky)
let seed=412,r=()=> (seed=seed*16807%2147483647)/2147483647
const {sin,cos,PI,hypot}=Math,tau=2*PI,ice=0xcfe5ff,white=0xffffff,wood=0x63333a,gold=0xffca50
// Four vertices along each edge leave broad flat faces and a small curved rim.
function softBox(){
 const geo=new T.BoxGeometry(1,1,1,3,3,3)
 const pos=geo.attributes.position,norm=geo.attributes.normal
 const point=new T.Vector3(),core=new T.Vector3(),direction=new T.Vector3()
 for(let i=0;i<pos.count;i++){
  point.fromBufferAttribute(pos,i)
  for(const axis of ['x','y','z'])if(Math.abs(point[axis])<.4)point[axis]=Math.sign(point[axis])*.447
  core.copy(point).clampScalar(-.448,.448)
  direction.copy(point).sub(core).normalize()
  point.copy(core).addScaledVector(direction,.052)
  pos.setXYZ(i,point.x,point.y,point.z);norm.setXYZ(i,direction.x,direction.y,direction.z)
 }
 return geo
}
let shapes=[softBox(),new T.CylinderGeometry(1,1,1,16),new T.ConeGeometry(1,1,14),new T.IcosahedronGeometry(1,1)],batches={},walls=[]
function put(k,c,x,y,z,w,h,d,a=0,l=false,b=0){
 let o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(b,0,a);o.updateMatrix()
 ;(batches[k+' '+Number(l)]??=[]).push([o.matrix,new T.Color(c)])
}
const box=(...p)=>put(0,...p),disc=(c,x,y,z,w,h)=>put(1,c,x,y,z,w,h,w),ball=(c,x,y,z,w,l)=>put(3,c,x,y,z,w,w,w,0,l)
function shadow(x,z,s){put(1,0xa6bfdf,x-s*.17,.017,z,s*1.23,.012,s*.85)}
function pine(x,z,s,festive=false){
 walls.push([x,z,festive?5.9:s*.29]);shadow(x,z,s*.9)
 disc(wood,x,s*.5,z,s*.14,s)
 for(let j=0;j<3;j++){
 let w=s*(1-j*.21),y=s*(1.28+j*.78)
 const lean=festive?0:Math.sin(x*.48+z)*s*.07*j
 put(2,festive?0x075048:[0x235b60,0x28665e,0x315d70][Math.abs(Math.floor(x+z))%3],x+lean,y,z,w,1.85*s,w)
 put(2,j===2?0xeaf5ff:ice,x+lean,y+s*(festive?.52:.27),z,w*.81,s*1.64,w*.81)
 if(festive)for(let i=0;i<32;i++){
 let a=i*tau/32
 ball([gold,0xff4655,0x69ffd0,0xffedab][i%4],x+sin(a)*w*.946,y-s*(.77+.085*cos(a*5)),z+cos(a)*w*.946,.135,true)
 }
 }
 if(!festive&&Math.abs(Math.floor(x*3+z))%7===0){
  put(3,0x9cbace,x+s*.62,.16,z+s*.47,.85,.42,.6)
  put(3,0xe8f5fc,x+s*.62,.37,z+s*.47,.84,.27,.61)
  for(let i=0;i<4;i++)put(3,i%2?0xa53750:0xc95165,x+s*.71+i*.12,.48+.13*Math.sin(i),z+s*.48+Math.cos(i)*.13,.095,.103,.095)
 }
}
disc(0x275887,0,-2.5,0,360,1);disc(0x94badc,0,-1.3,0,164,2.56)
put(1,ice,0,-.25,0,164,.5,164)
for(let i=0;i<65;i++){
 let a=tau*i/65,s=15+r()*65
 put(2,0x7186ad,208*sin(a),0,208*cos(a),40,s*2,40)
 put(2,white,208*sin(a),s*.57,208*cos(a),18,s*.91,18)
}
const buildings=[],houses=[]
const cave={x:73,z:39}
function house(x,z,c){
 houses.push({x,z,color:c})
 walls.push([x,z,5.4]);if(houses.length!==10)shadow(x,z,6)
 flush()
 box(c,x,2.5,z,8,5,7)
 box(0xf1dbc3,x,.23,z,8.15,.38,7.15)
 for(const side of [-1,1])box(0xe6c8aa,x+side*3.82,2.5,z,.23,5.05,7.12)
 box(0x956448,x,1.77,z+3.82,1.65,3.48,.16)
 ball(gold,x+.53,1.62,z+3.94,.11)
 const style=houses.length-1
 if(style===1){
  for(const side of [-1,1]){
   box(0x52342c,x+side*2.85,2.25,z+3.87,.24,4.5,.5)
   put(1,0xb0854d,x+side*2.04,2.35,z+3.98,.58,.16,.58,0,false,Math.PI/2)
   ball(0xd2c8bb,x+side*2.04,2.35,z+4.08,.17)
  }
 }
 if(style===2)for(const side of [-1,1]){
  box(0x545160,x+side*2.7,.27,z+4.2,.85,.54,.68)


 }
 if(style===3){
  for(const side of [-1,1])box(0x6f252e,x+side*1.6,2.1,z+4.2,.22,4.2,.25)
  box(0x4d2830,x,4.2,z+4.2,4.5,.28,.65)
  box(0xedd4a0,x,3.75,z+4.17,2.1,.46,.16)
 }
 if(style===1){
  // Longhouse facade with crossed ridge beams and oversized painted shields.
  for(const side of [-1,1]){
   box(0x3e2928,x+side*2.1,6.3,z+3.95,6.9,.46,.65,side*-.77)
   box(0x9d6c42,x+side*.31,8.45,z+4.07,1.9,.22,.3,side*.82)
   box(0x244d6b,x+side*3.25,3.28,z+3.93,1.18,2.9,.12)
   box(gold,x+side*3.25,4.76,z+4.08,1.49,.12,.17)
   put(1,side<0?0x53959e:0xa54d45,x+side*3.25,3.5,z+4.08,.53,.14,.53,0,false,PI/2)
   ball(0xcbd8df,x+side*3.25,3.5,z+4.21,.16)
  }
  box(0x623c2e,x,4.02,z+4.15,3.4,.46,.55)
  for(let i=-2;i<=2;i++)box(0xe4bc72,x+i*.52,4.02,z+4.45,.12,.25,.05,i*.24)
 }
 if(style===2){
  // Embers and soot make the fire visible from the street.
  for(const side of [-1,1]){
   box(0x44303a,x+side*3.15,1.24,z+3.83,1.2,2.48,.12)



  }
  put(3,0x675865,x+2.84,9.05,z-1,.49,.57,.46)
  put(3,0x817382,x+3.17,9.85,z-1,.6,.66,.54)
  put(3,0xa294a0,x+3.65,10.66,z-1,.69,.65,.58)
 }
 if(style===3){
  // Layered eaves and tall red columns give the dojo its own silhouette.
  for(const side of [-1,1]){
   box(0x862e37,x+side*3.15,2.26,z+4.47,.43,4.52,.43)
   box(0xf4dfaf,x+side*2.51,2.55,z+3.95,1.45,2.42,.09,0,true)
   for(let rail=-1;rail<=1;rail++)box(0x6e3931,x+side*2.51,2.55+rail*.55,z+4.03,1.46,.065,.06)
   box(0x6e3931,x+side*2.51,2.55,z+4.03,.07,2.42,.06)
   box(0x263644,x+side*4.15,4.85,z+4.33,1.65,.25,1.75,side*.18)
   ball(0xffa959,x+side*2.65,3.63,z+4.93,.27,true)
  }
  box(0x293947,x,4.73,z+4.33,8.4,.32,1.74)
  box(0xe3edf9,x,4.96,z+4.33,8.35,.16,1.59)
  box(0x672f37,x,5.22,z+3.68,6.6,.25,.73)
  box(0x2c2631,x,4.21,z+4.65,2.7,.61,.14)
  put(3,gold,x,4.21,z+4.75,.28,.23,.08)
 }
 box(wood,x,5.1,z,5.6,5.6,6.94,PI/4)
 for(let j of [-1,1]){
 box(wood,x+j*2.36,5.94,z,6.95,.5,8.6,-j*.77)
 box(white,x+j*2.36,6.63,z,7,.54,8.7,-j*.77)
 box(0xffc369,x+j*2.55,2.55,z+3.52,1.65,1.95,.14,0,true)
 box(wood,x+j*2.55,2.55,z+3.63,.14,2,.14)
 box(wood,x+j*2.55,2.55,z+3.63,1.8,.14,.14)
 box(white,x+j*2.55,1.5,z+3.65,2,.17,.44)


 }
 box(wood,x,.99,z+3.54,1.8,3.8,.16)
 box(0x994841,x+2.7,7,z-1,1.1,3,1.1)
 box(white,x+2.7,8.55,z-1,1.4,.3,1.4)
 for(let i=-8;i<=8;i++)ball(i%2?gold:0xff5757,x+i*.5,4.22+i*i*.006,z+3.91,.135,true)
 if(style!==8){
  for(const side of [-1,1]){
   box(0x714b48,x+side*2.55,1.45,z+3.84,2.13,.34,.53)
   for(let i=-1;i<=1;i++){
    put(3,0x38685d,x+side*2.55+i*.53,1.68,z+3.96,.43,.24,.28)
    ball(0xb93b50,x+side*2.55+i*.53,1.7,z+4.18,.091)
   }
   for(let i=0;i<4;i++)put(2,0xc2dfef,x+side*(1.85+i*.58),4.17-.1*(i%2),z+4.12,.072,.34+i%2*.19,.072,Math.PI)
  }
 }
 forgeExterior(style,x,z)
 finishBuilding(x,z,style===3?6.2:5.8)
}
for(let i=-2;i<=2;i++)for(let j of [-1,1])house(j*(16+r()*6),i*16,[0xb53a3d,0x286768,0x925139][Math.floor(r()*3)])
pine(0,0,5,true)
for(let j=0;j<5;j++){
 let a=tau*j/5
 put(2,gold,.62*sin(a),19.7+.62*cos(a),0,.52,1.62,.52,-a,true)
}
for(let i=0;i<24;i++){
 let x=sin(i*2.4)*5,z=cos(i*2.4)*5,w=.65+r()*.85
 box([0xe93743,0x117d74,0xffa527][i%3],x,w/2,z,w,w,w)
 box(gold,x,w/2,z,.22,w+.05,w+.05)
}
for(let i=0;i<820;i++){
 let x=r()*300-150,z=r()*300-150
 if(hypot(x,z)<148&&Math.abs(x)>6&&Math.abs(z)>6&&(Math.abs(x)>30||Math.abs(z)>45)&&hypot(x+70,z+44)>36&&hypot(x-95,z+56)>22){
  const size=1+r()*2.5
  if(hypot(x-cave.x,z-cave.z)>12)pine(x,z,size)
 }
}
function finishBuilding(x,z,radius){
 const group=new T.Group()
 flush(group)
 world.add(group)
 buildings.push({x,z,radius,group,opacity:1})
}
function flush(parent=world){
 for(let key in batches){
 let [k,l]=key.split(' '),arr=batches[key],mesh=new T.InstancedMesh(shapes[k],+l?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.86}),arr.length)
 if(parent===world&&k!=='1')softenObstruction(mesh)
 arr.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});parent.add(mesh)
 }
 batches={}
}
flush()
function draw(){sky.position.copy(cam.position);renderer.render(miloScene>=2.8?world:inside?.scene||world,cam)}
cam.position.set(0,5,27);cam.lookAt(-9,8,0);draw()
// Frozen lake, fishing cabins, and lighthouse
put(1,0x78c7ea,-70,.025,-44,32,.04,26)
for(let i=0;i<75;i++)box(0xc7efff,-93+r()*46,.05,-60+r()*32,r()*4,.01,.13)
house(-80,-77,0xa94439);house(-62,-80,0x266377)
function paveVillage(){
 const street=[0,-48,0,48,2.9]
 const routes=[street]
 for(const house of houses.slice(0,10)){
  const approach=house.z+5.8
  routes.push([0,approach,house.x,approach,1.35],[house.x,approach,house.x,house.z+3.85,1.15])
 }
 const cabins=houses.slice(10)
 for(const house of cabins)routes.push([house.x,house.z+3.85,house.x,-68,1.15])
 routes.push([cabins[0].x,-68,cabins[1].x,-68,1.35])
 const nearRoute=(x,z,[ax,az,bx,bz,width])=>{
  const dx=bx-ax,dz=bz-az
  const t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1)
  return hypot(x-ax-t*dx,z-az-t*dz)<width
 }
 const colors=[0x73839a,0x8e9cb0,0x9fabbc,0x61748c,0xb4bfcc]
 for(let row=-146;row<=85;row++){
  const z=row*.56
  for(let column=-120;column<=42;column++){
   const x=column*.69+(row%2)*.345
   const radius=hypot(x,z)
   const plaza=radius>=6.2&&radius<=10.3
   if(!plaza&&(radius<6.2||!routes.some(route=>nearRoute(x,z,route))))continue
   const tint=Math.abs((row*107+column*41)^(row*column))%colors.length
   box(colors[tint],x,.021,z,.625,.05,.505)
  }
 }
}
paveVillage()
// Seat the benches just beyond the paved ring, facing the Christmas tree.
for(const side of [-1,1]){
 const bx=side*11.4
 box(0x855b51,bx,.65,0,.72,.16,2.65)
 box(0xb97864,bx+side*.33,1.08,0,.13,.57,2.65)
 box(0xe4f1fa,bx+side*.33,1.39,0,.17,.09,2.72)
 for(const end of [-1,1])box(0x445963,bx,.32,end*.96,.51,.62,.16)
}
for(let j=0;j<6;j++)disc(j%2?white:0xc43036,95,2+j*4,-56,5-j*.46,4)
walls.push([95,-56,5.6]);disc(wood,95,24,-56,4,.7)
put(1,0xffdb81,95,26,-56,2.4,4,2.4,0,true)
put(2,0xb62335,95,30,-56,4,4,4)
finishBuilding(95,-56,5.8)
for(let j of [-1,1])for(let i=-5;i<=5;i++){
 let x=j*8,z=i*12
 disc(wood,x,2,z,.15,4);ball(0xffdb87,x,4,z,.54,true);put(2,wood,x,4.67,z,.75,.65,.75)
 walls.push([x,z,.66]);shadow(x,z,.65)
}
for(let i=0;i<48;i++){
 let a=tau*i/48,d=166+r()*12
 disc(ice,d*sin(a),-1.9,d*cos(a),1+r()*4,1)
}
flush()
let flakes=new Float32Array(5400)
for(let i=0;i<flakes.length;i++)flakes[i]=r()*60-30
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(flakes,3))
let snow=new T.Points(geo,new T.PointsMaterial({size:.092,color:white,transparent:true,opacity:.83}));world.add(snow)
// Weather belongs to the gameplay camera only. Terrain stays on the shared layer.
snow.layers.set(1)
cam.layers.enable(1)
const hero=new T.Group()
world.add(hero)
const red=0x93416e,navy=0x202842,trim=0xffedcd
function part(parent,k,color,x,y,z,w,h,d){
 const mesh=new T.Mesh(shapes[k],new T.MeshStandardMaterial({color,roughness:.81}))
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
 return mesh
}
const streetFires=[-1,1].map(side=>campfire(world,houses[2].x+side*3,.52,houses[2].z+4.48))
const limbs=[]
for(let side of [-1,1]){
 const leg=new T.Group(),arm=new T.Group()
 hero.add(leg,arm)
 leg.position.set(side*.16,.67,0);arm.position.set(side*.39,1.22,0)
 part(leg,1,navy,0,-.26,0,.135,.54,.135)
 part(leg,0,0x452937,0,-.55,-.06,.29,.23,.43)
 part(leg,1,trim,0,-.4,0,.15,.09,.15)
 part(arm,1,red,0,-.19,0,.133,.46,.133)
 part(arm,1,trim,0,-.43,0,.143,.1,.143)
 part(arm,3,navy,0,-.54,0,.147,.17,.147)
 limbs.push({leg,arm,side})
}
part(hero,3,red,0,.96,0,.46,.56,.36)
part(hero,1,red,0,.73,0,.39,.26,.34)
part(hero,1,trim,0,.6,0,.4,.09,.35)
part(hero,3,0x101014,0,1.66,0,.385,.4,.36)
part(hero,3,0xe9ad82,0,1.62,-.15,.336,.308,.28)
for(let side of [-1,1])part(hero,3,navy,side*.115,1.63,-.4,.033,.05,.033)
for(const side of [-1,1]){
 part(hero,3,0xffe8cb,side*.115-.009,1.65,-.429,.011,.013,.009)
 part(hero,3,0xdb9281,side*.185,1.57,-.369,.046,.019,.018)
}
for(let i=0;i<9;i++){
 const a=i*tau/9
 part(hero,3,0xf4dac0,.423*sin(a),1.84,.412*cos(a),.031,.062,.031)
}
for(let side of [-1,1]){
 const braid=part(hero,3,0x101014,side*.33,1.38,.15,.125,.39,.14)
 braid.rotation.z=side*.17
 part(hero,3,0xf4bc7e,side*.375,1.12,.16,.09,.06,.09)
}
part(hero,1,0x218e92,0,1.36,0,.37,.19,.36)
part(hero,3,red,0,1.92,0,.427,.368,.42)
part(hero,1,trim,0,1.84,0,.431,.167,.42)
part(hero,3,trim,0,2.29,0,.159,.159,.159)
part(hero,0,0x794029,0,1,.34,.58,.58,.24)
part(hero,0,0xc67b46,0,1.16,.47,.6,.25,.085)
part(hero,0,gold,0,1.05,.53,.11,.14,.035)
// Character models face local -Z. The third-person camera sits behind Sydney
// on local +Z. For a downward-pointing arm, positive X rotation swings forward.
const axeHand=limbs.find(limb=>limb.side===1).arm
const heldAxe=new T.Group()
axeHand.add(heldAxe)
heldAxe.position.set(0,-.53,-.03)
heldAxe.rotation.x=-1.05
part(heldAxe,1,0x74442b,0,.25,0,.055,.91,.055)
part(heldAxe,1,0x342934,0,-.07,0,.072,.28,.072)
part(heldAxe,0,0x7292a6,0,.68,-.14,.16,.29,.43)
part(heldAxe,0,0xd8ecf8,0,.68,-.36,.09,.33,.065)
heldAxe.visible=false
const alvin=new T.Group()
const alvinLegs=[]
const alvinEyes=[]
for(const side of [-1,1]){
 const eye=part(alvin,3,0x271e29,side*.125,1.635,-.41,.041,.058,.026)
 alvinEyes.push(eye)
 part(alvin,3,0xfff6e5,side*.125-.01,1.655,-.435,.012,.014,.008)
 part(alvin,3,0x33232a,side*.129,1.733,-.388,.064,.015,.021).rotation.z=side*.1
 part(alvin,3,0xda8c74,side*.191,1.56,-.374,.053,.024,.014)
 part(alvin,3,0x202a4a,side*.39,.68,0,.14,.16,.14)
}
for(let i=-3;i<=3;i++)part(alvin,3,0x793e39,i*.022,1.518+i*i*.003,-.417,.016,.011,.012)
part(alvin,3,0xe19c74,0,1.592,-.43,.033,.028,.027)
for(const side of [-1,1]){
 const leg=new T.Group(),arm=new T.Group()
 alvin.add(leg,arm);leg.position.set(side*.16,.67,0);arm.position.set(side*.39,1.22,0)
 part(leg,1,0x202a4a,0,-.26,0,.135,.54,.135)
 part(leg,0,0x25283a,0,-.55,-.06,.29,.23,.43)
 part(arm,1,0x376aa3,0,-.2,0,.133,.48,.133)
 part(arm,1,trim,0,-.44,0,.143,.1,.143)
 alvinLegs.push({leg,arm,side})
}
part(alvin,3,0x376aa3,0,.96,0,.46,.56,.36)
part(alvin,1,0x376aa3,0,.73,0,.39,.26,.34)
part(alvin,1,0xe0494f,0,.6,0,.4,.09,.35)
part(alvin,3,0x101014,0,1.66,0,.385,.4,.36)
part(alvin,3,0xe9ad82,0,1.62,-.15,.336,.308,.28)
part(alvin,1,0x202a4a,0,1.36,0,.37,.19,.36)
part(alvin,3,0x101014,0,1.92,0,.427,.368,.42)
part(alvin,1,trim,0,1.84,0,.431,.167,.42)
part(alvin,0,0x794029,0,1,.34,.58,.58,.24)
part(alvin,0,0xc67b46,0,1.16,.47,.6,.25,.085)
part(alvin,0,gold,0,1.05,.53,.11,.14,.035)
alvin.position.set(-3,.04,7)
alvin.scale.set(.98,.98,.98)
alvin.position.set(-3,.04,7)
alvin.rotation.y=Math.PI*.15
world.add(alvin)
const cutscene=$('#cutscene'),cutsceneLine=$('#cutscene-line'),cutsceneNext=$('#cutscene-next')
const cutsceneSkip=$('#cutscene-skip')
$('#backpack-close').onclick=()=>toggleBackpack(false)
const arrivalLines=[
 ['WELCOME TO STARFALL HOLLOW','Sydney and Alvin step through the snowy gate, and the whole town glows like a Christmas card.'],
 ['A TOWN FULL OF LIGHT','Sydney pauses. “Wow… look at that tree.”'],
 ['BELL SQUARE','Alvin smiles. “Come on, Sydney. Let’s see what’s waiting for us.”']
]
function showArrivalStep(){
 const line=arrivalLines[cutsceneStep]
 cutsceneLine.textContent=line[1]
 $('#cutscene-kicker').textContent=line[0]
 cutsceneNext.textContent=cutsceneStep===arrivalLines.length-1?'Enter Starfall Hollow':'Continue'
 cutsceneTimer=0
}
function startArrivalCutscene(){
 playing=false;cutsceneActive=true;cutsceneStep=0
 $('main').style.display='none';$('nav').hidden=true;cutscene.classList.add('show')
 cutsceneSkip.textContent=localStorage.starfallIntroSeen?'Skip intro':'Skip'
 showArrivalStep()
}
function endArrivalCutscene(){
 if(!developerMode)localStorage.starfallIntroSeen='1'
 cutsceneActive=false;playing=true;cutscene.classList.remove('show');$('nav').hidden=false;document.body.classList.add('gameplay')
 keys={};jx=jz=0;canvas.focus({preventScroll:true})
 x=0;z=22;facing=yaw=0;pitch=.34;alvin.visible=false;hero.visible=true
alvin.position.set(x+sin(yaw)*3.4+cos(yaw)*2.05,.04,z+cos(yaw)*3.4-sin(yaw)*2.05)
 if(treeQuest!=='find-tree')z=12
 updateTreeObjective()
 settle()
 if(!developerMode&&!document.body.classList.contains('touch'))capture()
}
function advanceArrival(){
 if(!cutsceneActive)return
 if(cutsceneStep<arrivalLines.length-1){cutsceneStep++;showArrivalStep()}
 else endArrivalCutscene()
}
cutsceneNext.onclick=advanceArrival
cutsceneSkip.onclick=endArrivalCutscene
cutscene.onclick=e=>{if(e.target===cutscene)advanceArrival()}
window.addEventListener('keydown',e=>{if(cutsceneActive&&(e.code==='Escape'||e.code==='Space')){e.preventDefault();advanceArrival()}})
const shade=part(world,1,0x8eaacb,0,.065,0,.54,.009,.39)
function objectiveDiamond(x,y,z){
 const marker=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({
  color:gold,emissive:0x874800,emissiveIntensity:.55,flatShading:true
 }))
 marker.position.set(x,y,z)
 marker.scale.set(.38,.82,.38)
 world.add(marker)
 return marker
}
const questMarker=objectiveDiamond(0,4,8)
const gift=new T.Group()
part(gift,0,0x29896a,0,0,0,.55,.55,.55)
part(gift,0,gold,0,0,0,.12,.57,.57)
world.add(gift)
part(gift,0,gold,0,0,0,.57,.58,.1)
for(const side of [-1,1])part(gift,3,0xf7bd47,side*.105,.335,0,.134,.065,.072).rotation.z=side*.4
const deerTeam=[]
const santa=new T.Group()
world.add(santa)
part(santa,3,0x681b30,0,1,0,.63,.8,.51)
part(santa,3,0xf2ba9d,0,1.92,-.12,.4,.38,.36)
part(santa,3,white,0,1.68,-.31,.37,.37,.22)
part(santa,2,0x8f2238,0,2.43,0,.42,.74,.42)
part(santa,3,white,0,2.84,0,.13,.13,.13)
for(const side of [-1,1]){
 part(santa,0,0x231d29,side*.27,.27,0,.31,.55,.39)
 part(santa,1,0x681b30,side*.62,1.1,-.2,.19,.78,.19,1.1*side)
 part(santa,3,0xff402e,side*.145,1.98,-.44,.064,.044,.05)
 const brow=part(santa,0,0x361824,side*.14,2.08,-.44,.21,.055,.085)
 brow.rotation.z=side*.42
}
part(santa,0,0x43142a,0,-.15,.48,1.85,.32,2.4)
part(santa,0,0x53192b,0,.32,1.45,1.85,1.05,.24)
for(const side of [-1,1]){
 part(santa,0,gold,side*.81,-.54,.48,.12,.11,2.8)
 part(santa,0,0x692133,side*.86,.12,.48,.17,.56,2.35)
 part(santa,0,0x9e673a,side*.54,.42,-2.05,.055,.055,3.7)
 const deer=new T.Group()
 deerTeam.push(deer)
 santa.add(deer)
 deer.position.set(side*.7,.02,-4)
 part(deer,3,0x99633e,0,.74,0,.36,.45,.72)
 part(deer,3,0xa5704b,0,1.14,-.62,.26,.43,.28)
 part(deer,3,0x6d412f,0,1.37,-.85,.23,.19,.35)
 part(deer,3,0x281b29,0,1.39,-1.1,.12,.1,.12)
 for(const hoof of [-1,1]){
  for(const end of [-1,1])part(deer,1,0x674333,hoof*.23,.36,end*.42,.09,.72,.09)
  const antler=part(deer,0,0xd1ab83,hoof*.2,1.77,-.65,.085,.59,.085)
  antler.rotation.z=-hoof*.37
  part(deer,0,0xd1ab83,hoof*.32,1.85,-.65,.28,.085,.085)
 }
}
gift.visible=santa.visible=questMarker.visible=false
function updateTreeObjective(){
 $('#objective').textContent=berryProgress.stage==='forge-done'?'Summon Evil Santa at the Christmas tree.':treeQuest==='find-tree'?'Go to the Christmas tree and see what’s there.':'Talk to the villagers for clues on how to find Alvin.'
}
function saveTreeQuest(stage){
 treeQuest=stage
 if(!developerMode)localStorage.setItem('starfallTreeQuest',stage)
}
const captureSparks=new T.Group()
world.add(captureSparks)
captureSparks.visible=false
for(let i=0;i<38;i++){
 const spark=part(captureSparks,3,i%3?0xffcd70:0xff5055,0,0,0,.045,.045,.045)
 spark.material.emissive.copy(spark.material.color)
}
function playTreeScene(dt){
 treeSceneTime+=dt
 const time=treeSceneTime
 const ease=(a,b)=>T.MathUtils.smoothstep(time,a,b)
 const offer=ease(.65,3.1),arrival=ease(4,8),grab=ease(7.85,9.35),escape=ease(9.1,14.8)
 const returnView=ease(12,15.4)
 hero.position.set(-1,.04,9)
 hero.rotation.set(0,-1.25+.32*arrival,0)
 hero.scale.setScalar(1)
 shade.visible=false
 alvin.visible=true
 alvin.position.set(1.5,.04,8.7)
 alvin.rotation.y=1.38-.92*grab
 for(const {leg,arm} of alvinLegs){
  leg.rotation.x=sin(time*11)*.63*grab
  arm.rotation.x=offer*(1.43+.42*grab)+grab*.35*sin(time*12)
 }
 for(const {leg,arm} of limbs){
  leg.rotation.x=0
  arm.rotation.x=1.12*ease(2.6,4.5)+.75*grab-1.87*returnView
 }
 santa.visible=time>=4
 santa.position.set(2.4-15*(1-arrival)+23*escape,1.05+8*(1-arrival)+14*escape+.08*sin(time*4),7.1-5*escape)
 santa.rotation.set(.26*(arrival-1)+.41*escape,-PI/2,.06*sin(time*3),'YXZ')
 deerTeam.forEach((deer,i)=>{
  deer.position.y=.08+.11*sin(time*8+i)
  for(const hoof of deer.children)if(hoof.geometry===shapes[1])hoof.rotation.x=.64*sin(time*9+i+hoof.position.z*4)
 })
 alvin.position.lerp(santa.localToWorld(new T.Vector3(0,.05,.93)),grab)
 alvin.position.y+=.58*sin(grab*PI)
 const drop=ease(7.85,8.65)
 gift.visible=true
 gift.position.set(1.16-.85*offer-.44*drop,.82+.37*offer-.86*drop+.22*Math.abs(sin(drop*PI*2)),8.74+.47*drop)
 gift.rotation.z=.08*offer+.67*sin(drop*PI)
 captureSparks.visible=time>7&&time<12
 captureSparks.position.copy(alvin.position)
 captureSparks.children.forEach((p,i)=>{
  const a=i*2.4+time*5,radius=(.75+.22*sin(i))*(1-ease(10,12))
  p.position.set(radius*sin(a),(i*.37+time*1.4)%2.6,radius*cos(a))
 })
 const wide=ease(3.7,7.8)
 cam.position.set(-1.9+wide*4.8+escape*6,1.9+wide*1.4+escape*4,12.5+wide*4)
 cam.position.lerp(new T.Vector3(2.4,1.6,12.7),returnView)
 const focus=new T.Vector3(.36,1.41,8.75)
 focus.lerp(new T.Vector3(.6,2.2,7.7),wide)
 focus.lerp(alvin.position.clone().add(new T.Vector3(0,1,0)),ease(8,10))
 focus.lerp(new T.Vector3(-.7,1.2,9),returnView)
 cam.lookAt(focus)
 const line=time<3.1?'Alvin: Hey, Sydney! I got you a present.':time<5.8?'Sydney: You did? Let me see!':time<8.2?'Sydney: Wait… do you hear sleigh bells?':time<11?'Alvin: Sydney!':time<14?'Sydney: ALVIN!':'Sydney: I have to find him.'
 if($('#tree-dialogue').textContent!==line)$('#tree-dialogue').textContent=line
 if(time<17)return
 captureSparks.visible=false
 santa.rotation.set(0,0,0)
 for(const {arm,leg} of alvinLegs)arm.rotation.x=leg.rotation.x=0
 saveTreeQuest('find-alvin')
 treeSceneTime=-1
 $('#tree-dialogue').hidden=true
 gift.visible=santa.visible=alvin.visible=false
 x=0;z=12;facing=yaw=0;pitch=.34
 playing=true
 $('nav').hidden=false
 document.body.classList.add('gameplay')
 updateTreeObjective()
 settle()
}
let facing=0
let x=0,z=22,yaw=0,pitch=.34,keys={},drag,joy,jx=0,jz=0,stride=0
const villagerNames=['Mira','Adan Dang','Milo','Master Ren','Otis','Graham','Parth Patel','Neo Phath',"Santa's Little Helper",'Clara','Uncle Dara','Kyle']
const fishingSpot={x:-67,z:-42}
function makeFishPen(parent){
 const fish=makeParthPen(parent)
 part(fish,3,0x47a9b4,0,-.03,0,.108,.19,.073)
 for(const side of [-1,1]){
  const fin=part(fish,2,0x72c8cb,side*.05,-.255,0,.077,.14,.036)
  fin.rotation.z=side*.64+Math.PI
 }
 part(fish,3,0x112332,.037,.085,.061,.022,.025,.013)
 return fish
}
const lakeHole=part(world,1,0x123347,fishingSpot.x,.065,fishingSpot.z,.65,.034,.65)
const lakeDrill=new T.Group(),lakeRod=new T.Group(),lakeCatch=new T.Group()
world.add(lakeDrill,lakeRod,lakeCatch)
part(lakeDrill,1,0xd6754e,0,.97,0,.16,.24,.16)
part(lakeDrill,0,0x2b3245,0,1.11,0,.65,.08,.12)
part(lakeDrill,1,0xb1c5d2,0,.38,0,.09,1.01,.09)
for(let i=0;i<5;i++){
 const blade=part(lakeDrill,0,0x8096a4,0,.16+i*.14,0,.31,.065,.16)
 blade.rotation.y=i*.8
}
part(lakeRod,1,0x93684c,0,.72,0,.034,1.52,.034)
part(lakeRod,1,0x394458,0,.18,.07,.15,.08,.15)
const carriedDrill=lakeDrill.clone()
const carriedRod=lakeRod.clone()
axeHand.add(carriedDrill,carriedRod)
carriedDrill.position.set(0,-.9,-.15)
carriedDrill.scale.setScalar(.65)
carriedRod.position.set(0,-.55,-.11)
carriedRod.rotation.x=-.8
carriedRod.scale.setScalar(.78)
carriedDrill.visible=carriedRod.visible=false
const lakeLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xd2e7f1}))
lakeLine.frustumCulled=false
world.add(lakeLine)
makeFishPen(lakeCatch).rotation.z=1.1
part(lakeCatch,3,0xd74b88,.38,.04,0,.16,.18,.16)
function hideLakeProps(){lakeDrill.visible=lakeRod.visible=lakeCatch.visible=lakeLine.visible=false}
hideLakeProps()
lakeHole.visible=false
function lakePrompt(){
 if(hypot(x-fishingSpot.x,z-fishingSpot.z)>2.4)return ''
 if(berryProgress.stage==='lake-tools'&&(berryProgress.lakeGear&3)===3)return 'Drill a fishing hole'
 if(berryProgress.stage==='lake-drilled')return 'Fish for the ornament'
 return ''
}
function startLakeAction(kind){
 lakeAction={kind,time:0}
 keys={};jx=jz=rollTime=0
 document.body.classList.remove('gameplay')
 $('nav').hidden=true
 $('#tree-dialogue').hidden=false
 mapPanel.hidden=true
}
function playLakeAction(dt){
 lakeAction.time+=dt
 const {kind,time}=lakeAction
 const drilling=kind==='drill'
 const lift=T.MathUtils.smoothstep(time,3.4,5)
 const {x:px,z:pz}=fishingSpot
 lakeHole.visible=!drilling||time>1.45
 hero.position.set(px,.04,pz+1.35)
 hero.rotation.set(0,0,0)
 limbs[1].arm.rotation.x=drilling?.73+.15*sin(time*17):.9+lift*.55
 cam.position.set(px+3.6,2.9,pz+4.4)
 cam.lookAt(px,.7,pz)
 lakeDrill.visible=drilling
 lakeDrill.position.set(px,.36-time*.18,pz)
 lakeDrill.rotation.y=time*18
 lakeRod.visible=lakeLine.visible=!drilling
 lakeRod.position.set(px+.4,.84,pz+1.1)
 lakeRod.rotation.x=-.53-lift*.22
 const line=lakeLine.geometry.attributes.position
 line.setXYZ(0,px+.4,2.1,pz+.32);line.setXYZ(1,px,.1+lift*.87,pz)
 line.needsUpdate=true
 lakeCatch.visible=!drilling&&time>=3.4
 lakeCatch.position.set(px,.05+lift*1.01,pz)
 const dialogue=drilling?'Sydney drills a hole in the ice.':time<3.4?'The fishing line goes tight…':'Sydney reels in the ornament and a fish-shaped pen.'
 if($('#tree-dialogue').textContent!==dialogue)$('#tree-dialogue').textContent=dialogue
 if(time<(drilling?2.25:8.2))return
 berryProgress.stage=drilling?'lake-drilled':'neo-return'
 saveBerryProgress();renderInventory()
 lakeAction=null
 hideLakeProps()
 $('#tree-dialogue').hidden=true
 document.body.classList.add('gameplay')
 $('nav').hidden=false
 routeChanged=true
}
const lighthouseDoor={x:95,z:-49}
const towerRadius=11.6
const towerCenterZ=-2
function makeParthPen(parent){
 const pen=new T.Group()
 parent.add(pen)
 part(pen,1,0x4e507a,0,-.075,0,.064,.31,.064)
 part(pen,1,0x9eafc2,0,.077,0,.067,.04,.067)
 part(pen,1,0xcea675,0,.151,0,.049,.11,.049)
 part(pen,1,0x262532,0,.244,0,.041,.083,.039)
 part(pen,3,0x7acbc9,0,-.04,.06,.016,.016,.014)
 return pen
}
const towerSteps=[
 [0,0,0,3.6],[-2.1,.65,-1.65,1.9],[-3.3,1.3,-4.1,1.65],
 [-1.05,1.95,-5.7,1.45],[1.65,2.6,-5.6,1.45],[3.55,3.25,-3.62,1.45],
 [3.6,3.9,-.87,1.35],[1.9,4.55,1.35,1.35],[-.8,5.2,1.57,1.32],
 [-3.06,5.85,-.15,1.35],[-3.25,6.5,-2.85,1.32],[-1.1,7.15,-4.63,1.35],[1.6,7.8,-4.46,1.8]
]
function enterTower(){
 const scene=new T.Scene()
 scene.background=new T.Color(0x172239)
 scene.add(new T.HemisphereLight(0xfce4ba,0x7196b0,2.1))
 for(let i=0;i<24;i++){
  const angle=i*2*Math.PI/24
  const sx=sin(angle),sz=cos(angle)
  const bx=sx*towerRadius,bz=towerCenterZ+sz*towerRadius
  const panel=part(scene,0,i%2?0x626c7e:0x515d71,bx,6,bz,3.11,18,.22)
  panel.rotation.y=angle
  for(let row=0;row<11;row++){
   const band=part(scene,0,row===3||row===7?0x884e54:0x384456,bx-sx*.16,row*1.43-.9,bz-sz*.16,3.08,row===3||row===7?.4:.055,.18)
   band.rotation.y=angle
  }
  if(i%4===0){
   const porthole=part(scene,1,0xc39756,bx-sx*.23,7.25,bz-sz*.23,.84,.18,.84)
   porthole.rotation.set(Math.PI/2,angle,0,'YXZ')
   const glass=part(scene,1,0x82bfdf,bx-sx*.36,7.25,bz-sz*.36,.66,.09,.66)
   glass.rotation.copy(porthole.rotation)
  }
 }
 part(scene,1,0x293445,0,-3.1,towerCenterZ,towerRadius,.25,towerRadius)
 const lantern=new T.Group()
 scene.add(lantern)
 lantern.position.set(1.6,11,-4.46)
 part(lantern,1,0x5c493f,0,-.75,0,1.18,.28,1.18)
 part(lantern,1,0xffc75d,0,0,0,.66,1.28,.66)
 for(let ring=0;ring<6;ring++)part(lantern,1,0xffebad,0,-.55+ring*.22,0,.74,.07,.74)
 for(const side of [-1,1])for(const end of [-1,1])part(lantern,0,0x765b3d,side*.72,0,end*.72,.13,1.55,.13)
 part(lantern,2,0x433340,0,1.07,0,1.26,.65,1.26)
 const beaconLight=new T.PointLight(0xffb24b,42,11)
 beaconLight.position.copy(lantern.position)
 scene.add(beaconLight)
 towerSteps.forEach(([px,py,pz,size],i)=>{
  part(scene,0,i%3===0?0xad8056:0x845a41,px,py-.14,pz,size,.28,size)
  part(scene,0,0xdfad6d,px,py-.04,pz,size,.075,size)
  part(scene,0,0x4a3440,px,py-.5,pz,.24,.8,.24)
  if(i%4===0)part(scene,0,0x9bc1cd,px,py+.003,pz,size*.55,.016,size*.55)
 })
 const [tx,ty,tz]=towerSteps.at(-1)
 const pen=makeParthPen(scene)
 pen.position.set(tx,ty+.4,tz)
 pen.rotation.set(.25,0,-.32)
 inside={scene,tower:true,returnX:x,returnZ:z,returnYaw:yaw,height:0,velocity:0,grounded:true,checkpoint:0}
 scene.traverse(softenObstruction)
 scene.add(hero)
 moveVelocity.set(0,0)
 x=0;z=0;facing=yaw=0;keys={};jumpHeight=jumpVelocity=rollTime=0
}
function updateTower(dt){
 yaw+=(Number(!!keys.KeyQ)-Number(!!keys.KeyE))*dt*2.35
 const stepSpeed=dt*6.3
 const side=jx+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 const forward=-jz+Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
 const scale=stepSpeed/Math.max(1,hypot(side,forward))
 const dx=(cos(yaw)*side-sin(yaw)*forward)*scale
 const dz=(-sin(yaw)*side-cos(yaw)*forward)*scale
 const room=inside
 const previous=room.height
 x+=dx;z+=dz
 room.height+=room.velocity*dt-11*dt*dt
 room.velocity-=22*dt
 room.grounded=false
 for(let i=towerSteps.length-1;i>=0;i--){
  const [px,py,pz,size]=towerSteps[i]
  if(room.velocity<=0&&previous>=py&&room.height<=py&&Math.abs(x-px)<size/2&&Math.abs(z-pz)<size/2){
   room.height=py;room.velocity=0;room.grounded=true
   if(i%4===0)room.checkpoint=Math.max(room.checkpoint,i)
   break
  }
 }
 if(room.height<-3){
  const [px,py,pz]=towerSteps[room.checkpoint]
  x=px;z=pz;room.height=py;room.velocity=0;room.grounded=true
 }
 hero.position.set(x,room.height+.04,z)
 if(dx||dz)facing=yaw
 hero.rotation.set(0,facing,0,'YXZ')
 stride+=hypot(dx,dz)*3
 for(const {leg,arm,side} of limbs){
  leg.rotation.x=room.grounded?side*sin(stride)*Math.min(1,hypot(dx,dz)*12):side*.3
  arm.rotation.x=-leg.rotation.x*.7
 }
 let cameraX=x+sin(yaw)*4.3,cameraZ=z+cos(yaw)*4.3
 const radius=hypot(cameraX,cameraZ-towerCenterZ)
 const limit=towerRadius-.8
 if(radius>limit){
  cameraX*=limit/radius
  cameraZ=towerCenterZ+(cameraZ-towerCenterZ)*limit/radius
 }
 cam.position.set(cameraX,room.height+3.3,cameraZ)
 cam.lookAt(x,room.height+.8,z)
 const label=towerPrompt()
 interactButton.hidden=!label
 if(label)interactButton.textContent=label+' · F'
 $('aside').textContent='Beacon Point lighthouse'
}
function towerPrompt(){
 const [tx,ty,tz]=towerSteps.at(-1)
 if(inside.height>=ty-.18&&hypot(x-tx,z-tz)<1.15)return 'Pick up Parth’s pen'
 if(inside.height<.2&&hypot(x,z)<1.6)return 'Leave lighthouse'
 return ''
}
function beginParthScene(kind){
 parthScene={kind,time:0}
 keys={};jx=jz=rollTime=0
 document.body.classList.remove('gameplay')
 $('nav').hidden=true
 $('#tree-dialogue').hidden=false
}
function playParthScene(dt){
 parthScene.time+=dt
 const {kind,time}=parthScene
 const isNeo=kind==='neo'
 const npc=isNeo?inside.neo:inside.parth
 const progress=Math.min(1,time/5)
 cam.position.set(2.13-progress*.39,2.42-progress*.09,-.36-progress*.59)
 cam.lookAt(1.5,isNeo?2.05:2.29,-1.88)
 npc.smoke.visible=true
 npc.smoke.children.forEach((puff,i)=>{
  const phase=(time*.32+i/8)%1
  puff.position.set(sin(i*1.7+time)*(.17+phase*.58),1.65+phase*1.35,.41+cos(i)*phase*.33)
  puff.scale.setScalar(.07+phase*.19)
  puff.material.opacity=(1-phase)*.34
 })
 if(kind==='return'||isNeo)npc.pen.visible=true
 if(isNeo){
  const redness=T.MathUtils.smoothstep(time,1.2,4.2)
  for(const eye of npc.eyeWhites)eye.material.color.set(0xfff4de).lerp(new T.Color(0xe68c96),redness)
  for(const vein of npc.eyeVeins)vein.material.opacity=redness
  npc.pen.position.y=1.42+.23*sin(Math.PI*T.MathUtils.smoothstep(time,0,5))
 }
 $('#tree-dialogue').textContent=isNeo?(time<3?'Neo: There you are, little fish.':'Neo blinks slowly. His eyes are getting redder.'):kind==='intro'?(time<2.5?'Parth stares into the middle distance.':'Sydney: Parth? You okay?'):'Parth closes his eyes. Smoke drifts slowly toward the rafters.'
 if(time<(kind==='intro'?5.5:5))return
 parthScene=null
 npc.pen.visible=false
 $('#tree-dialogue').hidden=true
 document.body.classList.add('gameplay')
 $('nav').hidden=false
 berryProgress.stage=isNeo?'neo-done':kind==='intro'?'tower-pen':'parth-done'
 saveBerryProgress()
 renderInventory()
 routeChanged=true
 villagerLine.textContent=isNeo?'Neo: The ornament? Yeah… you can keep it. Thanks for finding my fish.':kind==='intro'?'Parth: The last thing I remember is chiefing my yart. I’ve been high all week, and I can’t climb up there for it. The last place I smoked was Beacon Point lighthouse. Bring my pen back and you can have my ornament.':'Parth: Thanks, Sydney. Here’s the seventh ornament, like I promised.'
 villagerLine.hidden=false
 dialogueTime=18
}
const otisHouse=houses[4]
const snowmanSpot={x:otisHouse.x+7.2,z:otisHouse.z+3.8}
function snowmanPart(group,index,y){
 if(index<3)part(group,3,0xf2f7ff,0,y,0,[.82,.63,.46][index],[.77,.6,.46][index],[.82,.63,.46][index])
 if(index===3){
  part(group,1,0x272535,0,y,0,.55,.095,.56)
  part(group,1,0x272535,0,y+.19,0,.35,.4,.35)
  part(group,1,0x9b2942,0,y+.08,0,.36,.09,.36)
 }
 if(index===4)for(const [dx,dy] of [[-.15,.1],[.15,.1],[-.18,-.08],[-.09,-.16],[0,-.18],[.09,-.16],[.18,-.08]]){
  part(group,3,0x302d35,dx,y+dy,.41,.055,.054,.055)
 }
}
const assembledSnowman=new T.Group(),snowmanOutline=new T.Group()
world.add(assembledSnowman,snowmanOutline)
for(const group of [assembledSnowman,snowmanOutline])group.position.set(snowmanSpot.x,0,snowmanSpot.z)
for(let i=0;i<5;i++)snowmanPart(assembledSnowman,i,[.76,1.83,2.69,3.08,2.69][i])
for(const piece of assembledSnowman.children){
 const outline=piece.clone()
 outline.material=new T.MeshBasicMaterial({color:0x9adfff,wireframe:true,transparent:true,opacity:.7})
 snowmanOutline.add(outline)
}
assembledSnowman.visible=snowmanOutline.visible=false
const townSnowmen=[[-6,9],[6,-11],[-7,-25],[7,29],[1,41],[-9,16]].map(([x,z],index)=>{
 const model=new T.Group()
 for(let i=0;i<5;i++)snowmanPart(model,i,[.76,1.83,2.69,3.08,2.69][i])
 const size=.72+(index%3)*.09
 model.scale.setScalar(size)
 model.position.set(x,0,z)
 world.add(model)
 return {model,x,z,index}
})
const impactSnow=new T.Group()
for(let i=0;i<14;i++)part(impactSnow,3,0xe2f1ff,0,0,0,.13,.13,.13)
impactSnow.visible=false
world.add(impactSnow)
function snowmanTarget(){
 if(berryProgress.stage!=='smash-snowmen')return
 const smashed=berryProgress.smashed||[]
 if(smashed.length===townSnowmen.length)return {...snowmanSpot,model:assembledSnowman,final:true}
 return townSnowmen.filter(s=>!smashed.includes(s.index)).sort((a,b)=>hypot(x-a.x,z-a.z)-hypot(x-b.x,z-b.z))[0]
}
function startSnowmanStrike(target){
 snowmanStrike={target,time:0}
 keys={};jx=jz=rollTime=0
 $('#tree-dialogue').hidden=false
 $('#tree-dialogue').textContent=target.final?'Sydney: Sorry, Otis. One last snowman.':''
 if(!target.final)$('#tree-dialogue').hidden=true
 document.body.classList.remove('gameplay')
 $('nav').hidden=true
}
function playSnowmanStrike(dt){
 const hit=snowmanStrike
 hit.time+=dt
 const {target,time}=hit
 const kick=Math.sin(Math.PI*T.MathUtils.smoothstep(time,0,.56))
 hero.rotation.set(0,Math.atan2(x-target.x,z-target.z),0,'YXZ')
 limbs[0].leg.rotation.x=1.32*kick
 limbs[0].arm.rotation.x=-.48*kick
 if(target.final&&time>=.52){
  const hop=T.MathUtils.smoothstep(time,.52,3)
  const mid=T.MathUtils.smoothstep(hop,0,.55)
  const enter=T.MathUtils.smoothstep(hop,.55,1)
  const height=Math.abs(sin(hop*Math.PI*5))*.85*(1-enter)
  assembledSnowman.position.set(target.x+(otisHouse.x-target.x)*mid,height,target.z+3*mid-3*enter)
  assembledSnowman.rotation.z=.12*sin(hop*22)
  carrot.position.set(assembledSnowman.position.x,height+2.66,assembledSnowman.position.z+.56)
  if(time>=3&&!inside){
   enterHouse(otisHouse)
   assembledSnowman.visible=carrot.visible=false
   hero.visible=false
  }
  if(inside){
   cam.position.set(3.7,2.8,3.4)
   cam.lookAt(1.5,1.55,-2.2)
  }
  $('#tree-dialogue').textContent=time<2.9?'Sydney: Wait. Did that snowman just jump?':'The snowman helps itself to Otis’s chair.'
 }else if(!target.final&&time>=.26){
  target.model.visible=false
  impactSnow.visible=true
  impactSnow.position.set(target.x,0,target.z)
  const burst=time-.26
  impactSnow.children.forEach((chunk,i)=>{
   const angle=i*2.4
   chunk.position.set(cos(angle)*burst*(1.5+i%3),Math.max(.08,.9+burst*(2+i%4)-burst*burst*8),sin(angle)*burst*(1.5+i%3))
   chunk.scale.setScalar(.13*(1-.65*Math.min(1,burst)))
  })
 }
 if(time<(target.final?4.3:.78))return
 if(target.final){
  berryProgress.stage='snowmen-return'
  if(inside)leaveHouse()
  assembledSnowman.visible=carrot.visible=false
 }else{
  ;(berryProgress.smashed??=[]).push(target.index)
 }
 saveBerryProgress()
 snowmanStrike=null
 impactSnow.visible=false
 $('#tree-dialogue').hidden=true
 document.body.classList.add('gameplay')
 $('nav').hidden=false
 routeChanged=true
}
const snowPieces=[[4,27],[-41,35],[49,-44],[8,-31],[-52,-12]].map(([x,z],index)=>{
 while(!free(x,z))z+=.8
 const group=new T.Group()
 snowmanPart(group,index,0)
 group.position.set(x,index<3?[.77,.6,.46][index]:.31,z)
 world.add(group)
 group.visible=false
 return {x,z,index,group}
})
function makeOtis(){
 const npc=new T.Group()
 part(npc,3,0x4f6788,0,.91,0,.78,.65,.56)
 part(npc,3,0xc78f73,0,1.71,.06,.38,.38,.36)
 part(npc,3,0xe5e3db,0,1.87,-.08,.4,.21,.31)
 part(npc,3,0xeee8de,0,1.55,.33,.3,.19,.13)
 for(const side of [-1,1]){
  part(npc,3,0x242332,side*.12,1.77,.385,.044,.047,.04)
  part(npc,3,0x4f6788,side*.63,.91,.24,.25,.34,.25)
  part(npc,0,0x43303b,side*.31,.24,.49,.39,.24,.56)
 }
 return npc
}
const oldManOutside=makeOtis()
const carrot=new T.Mesh(new T.ConeGeometry(.11,.54,9),new T.MeshStandardMaterial({color:0xf38b30}))
carrot.rotation.x=Math.PI/2
world.add(oldManOutside,carrot)
const droppedOrnament=objectiveDiamond(snowmanSpot.x,.22,snowmanSpot.z+1.25)
oldManOutside.visible=carrot.visible=droppedOrnament.visible=false
function nearSnowman(){return hypot(x-snowmanSpot.x,z-snowmanSpot.z)<2.4}
function playSnowmanScene(dt){
 snowmanScene+=dt
 const t=snowmanScene
 const fall=T.MathUtils.smoothstep(t,2.3,3.1)
 oldManOutside.visible=true
 oldManOutside.position.set(snowmanSpot.x-1.5,.02+fall*.54,snowmanSpot.z+.8)
 oldManOutside.rotation.z=Math.PI/2*fall
 carrot.visible=true
 carrot.position.set(snowmanSpot.x-1.1*(1-T.MathUtils.smoothstep(t,.65,2.1)),2.66,snowmanSpot.z+.56)
 droppedOrnament.visible=t>=2.6&&t<5.1
 droppedOrnament.position.y=.2+Math.max(0,1-(t-2.6)*2)
 const pickup=T.MathUtils.smoothstep(t,3.8,5.1)
 hero.position.set(snowmanSpot.x+1.7-pickup*1.25,.04,snowmanSpot.z+2-pickup*.62)
 hero.rotation.set(.54*sin(pickup*Math.PI),.45,0)
 cam.position.set(snowmanSpot.x+4.9,3.1,snowmanSpot.z+7.5)
 cam.lookAt(snowmanSpot.x-.4,1.45,snowmanSpot.z)
 const line=t<2.3?'Otis: Oh! It needs a nose. I saved a carrot.':t<3.8?'Otis: Whoops! My ornament!':
  t<5.2?'Sydney picks up the evil ornament.':'Otis: I’m all right. I think I’ll stay right here.'
 if($('#tree-dialogue').textContent!==line)$('#tree-dialogue').textContent=line
 if(t<6.7)return
 snowmanScene=-1
 berryProgress.stage='snowman-done'
 saveBerryProgress()
 renderInventory()
 droppedOrnament.visible=false
 $('#tree-dialogue').hidden=true
 document.body.classList.add('gameplay')
 $('nav').hidden=false
 routeChanged=true
}
const miloChoice=$('#milo-choice')
const sleighAlvin=alvin.clone(true)
const rope=new T.Mesh(new T.TorusGeometry(.45,.025,8,20),new T.MeshStandardMaterial({color:0xab7b54}))
rope.rotation.x=Math.PI/2
rope.position.y=1.05
sleighAlvin.add(rope)
santa.add(sleighAlvin)
sleighAlvin.position.set(0,.1,.72)
sleighAlvin.visible=false
$('#milo-refuse').onclick=()=>{
 miloRefused=true
 miloChoice.close()
 villagerLine.textContent='Milo: I still don’t feel any better.'
 villagerLine.hidden=false
 dialogueTime=5
}
$('#milo-comfort').onclick=()=>{
 miloChoice.close()
 miloScene=0
 keys={};jx=jz=0
 document.body.classList.remove('gameplay')
 $('nav').hidden=true
 $('#tree-dialogue').hidden=false
 villagerLine.hidden=true
}
function playMiloScene(dt){
 miloScene+=dt
 const onSleigh=miloScene>=2.8
 const line=onSleigh?'Alvin: I feel offended for some reason.':
  miloScene<.8?'Sydney: Of course, Milo.': 'Milo: Thanks, Mommy. I feel a little better now.'
 if($('#tree-dialogue').textContent!==line)$('#tree-dialogue').textContent=line
 if(onSleigh){
  const flight=(miloScene-2.8)*5
  santa.visible=sleighAlvin.visible=true
  santa.position.set(-30+flight,36+sin(flight*.35)*.35,-20)
  santa.rotation.y=-Math.PI/2
  cam.position.set(santa.position.x+4,38,-13)
  cam.lookAt(santa.position.x,37,-20)
 }else{
  cam.position.set(3.9,2.3,1.9)
  cam.lookAt((x+1.5)/2,1,-1.8)
 }
 if(miloScene<6.4)return
 miloScene=-1
 santa.visible=sleighAlvin.visible=false
 $('#tree-dialogue').hidden=true
 berryProgress.stage='milo-done'
 saveBerryProgress()
 renderInventory()
 routeChanged=true
 $('nav').hidden=false
 document.body.classList.add('gameplay')
 villagerLine.textContent='Milo: Here’s my ornament. Thank you for keeping me company.'
 villagerLine.hidden=false
 dialogueTime=8
}
const caveFront=cave.z+6
// Build the hill behind the entrance so its back and sides are solid rock.
const caveRocks=[
 [-3,1.7,-2.7,4.4,2.8,4.2,0x667184],
 [2.8,1.8,-2.5,4.7,3.2,4.4,0x596478],
 [0,3,-2,5.1,3.4,4.6,0x727c8e],
 [0,5,-2.4,3.8,1.2,3,0xdbe9ff],
 [-3.7,1.65,2.4,2.4,2.6,2.7,0x566174],
 [3.8,1.5,2.5,2.6,2.55,2.7,0x646e80],
 [0,3.7,2.4,4.1,1.55,2.4,0x677184],
 [-5.4,.6,.8,1.7,1.1,2.3,0x838c9c],
 [5.7,.55,1.2,1.9,1.05,2.2,0x737f91]
]
for(const [dx,y,dz,w,h,d,color] of caveRocks)softenObstruction(part(world,3,color,cave.x+dx,y,cave.z+dz,w,h,d))
const caveMouth=new T.Shape()
caveMouth.moveTo(-2.2,.015)
caveMouth.quadraticCurveTo(-2.05,2.85,0,3.12)
caveMouth.quadraticCurveTo(2.1,2.95,2.2,.015)
caveMouth.closePath()
const caveShadow=new T.Mesh(new T.ShapeGeometry(caveMouth),new T.MeshBasicMaterial({color:0x080b14}))
caveShadow.position.set(cave.x,0,cave.z+3.95)
softenObstruction(caveShadow)
world.add(caveShadow)
for(const side of [-1,1])walls.push([cave.x+side*3.2,cave.z,4.3])
walls.push([cave.x,cave.z-2,5.2],[cave.x,cave.z+2,2.55])
function makeDog(color,small=false,redEyes=false){
 const dog=new T.Group()
 dog.userData.legs=[]
 world.add(dog)
 part(dog,3,color,0,.65,0,.36,.37,.65)
 part(dog,3,color,0,.91,-.56,.32,.34,.33)
 part(dog,3,0x362a2b,0,.8,-.85,.17,.15,.17)
 for(const side of [-1,1]){
  part(dog,2,color,side*.21,1.27,-.54,.15,.48,.16)
  part(dog,3,redEyes?0xff2638:0x292336,side*.16,.98,-.82,.067,.055,.045)
  for(const end of [-1,1]){
   const pivot=new T.Group()
   pivot.position.set(side*.22,.56,end*.36)
   dog.add(pivot)
   part(pivot,1,color,0,-.27,0,.11,.58,.11)
   dog.userData.legs.push({pivot,phase:side*end})
  }
 }
 part(dog,3,color,0,.82,.67,.12,.14,.35)
 if(small)dog.scale.setScalar(.7)
 dog.visible=false
 return dog
}
const wolves=[0x778091,0x525566,0x96939c].map(color=>makeDog(color))
const ginger=makeDog(0xe8bb89,true,true)
const berryDog=makeDog(0xf4dfbd,true)
// A round cream coat, pale chest ruff, and curled plume distinguish Berry from Ginger.
part(berryDog,3,0xffefd7,0,.62,.04,.57,.49,.71)
part(berryDog,3,0xfff5e5,0,.73,-.38,.45,.49,.36)
part(berryDog,3,0xfff5e5,0,.79,-.75,.24,.16,.18)
for(const side of [-1,1]){
 const fluff=part(berryDog,3,0xfff3e1,side*.3,.76,-.48,.22,.24,.25)
 fluff.rotation.z=side*.22
 part(berryDog,3,0xe6c49e,side*.33,.8,.15,.24,.28,.39)
 part(berryDog,3,0xf6cbbb,side*.21,1.27,-.65,.073,.14,.038)
}
part(berryDog,3,0xf5dbaf,0,1,.63,.22,.35,.24)
const berryPlume=part(berryDog,3,0xffefd6,0,1.24,.45,.25,.21,.43)
berryPlume.rotation.x=-.35
const carriedBerry=new T.Group()
for(const piece of berryDog.children)carriedBerry.add(piece.clone(true))
hero.add(carriedBerry)
carriedBerry.position.set(0,.86,-.62)
carriedBerry.rotation.y=-Math.PI/2
carriedBerry.scale.setScalar(.64)
carriedBerry.visible=false
let encounterStage='',enemyHealth=0,nextSwing=0
function refreshHealth(){
 const hud=$('#health-hud')
 hud.setAttribute('aria-label',health/20+' of 5 hearts')
 hud.innerHTML=Array.from({length:5},(_,i)=>'<svg class="'+(health<=i*20?'empty':'')+'" viewBox="0 0 26 24"><path d="M13 22C10 19 1 13 1 7 1 1 9-1 13 5 17-1 25 1 25 7 25 13 16 19 13 22Z"/><path d="M5 8Q5 5 8 5" fill="none" stroke="white"/></svg>').join('')
}
refreshHealth()
const axeDuration=930
const impactTime=axeDuration*.51
function swingAxe(){
 if(!playing||inside||inventoryItems[0]!=='Battle axe'||selectedSlot!==0||$('#backpack').classList.contains('show'))return
 const now=performance.now()
 if(now<nextSwing)return
 nextSwing=now+axeDuration
 swingStart=now
 swingPending=true
}
function resolveAxeHit(enemy){
 const dx=enemy.position.x-x,dz=enemy.position.z-z
 const distance=hypot(dx,dz)
 const forward=-sin(yaw)*dx-cos(yaw)*dz
 if(distance>3||forward<distance*.38)return
 enemyHealth--
 enemy.position.y=.27
 enemy.scale.y=enemy===ginger?.7:1
 enemy.rotation.x=0
 biteStart=null
 nextBite=performance.now()+520
 if(enemyHealth>0)return
 if(enemy===ginger){
  berryProgress.stage='rescue'
  startCaveReveal(berryDog)
 }else if(++berryProgress.wolves===3){
  berryProgress.stage='ginger'
  startCaveReveal(ginger)
 }
 enemy.visible=false
 saveBerryProgress()
}
function startCaveReveal(dog){
 caveReveal={dog,time:0}
 keys={};jx=jz=0
 biteStart=null
 heldAxe.visible=false
 $('#tree-dialogue').hidden=false
 $('#tree-dialogue').textContent=dog===ginger?'The woods fall silent.':'Something stirs in the cave…'
 document.body.classList.remove('gameplay')
 $('nav').hidden=true
}
function playCaveReveal(dt){
 const reveal=caveReveal
 reveal.time+=dt
 const {dog,time}=reveal
 const isGinger=dog===ginger
 const walk=T.MathUtils.smoothstep(time,.65,isGinger?3.3:2.65)
 dog.visible=true
 dog.position.set(cave.x,isGinger?Math.abs(sin(walk*33))*.065:Math.abs(sin(walk*40))*.17,cave.z+3.25+walk*4.2)
 dog.rotation.y=Math.PI+(isGinger?0:.09*sin(time*8))
 for(const {pivot,phase} of dog.userData.legs)pivot.rotation.x=phase*sin(walk*33)*sin(walk*Math.PI)*.65
 cam.position.set(cave.x+2.7-walk*.7,1.8-walk*.45,cave.z+11.5-walk*.85)
 cam.lookAt(dog.position.x,.65,dog.position.z)
 hero.visible=shade.visible=false
 questRoute.visible=destination.visible=false
 mapPanel.hidden=true
 const line=isGinger?(time<2?'The woods fall silent.':'Ginger emerges. Her eyes glow red.'):
  (time<2?'Something stirs in the cave…':time<3.3?'The mighty beast emerges…':'Berry: Woof!   Sydney: That was your scary entrance?')
 if($('#tree-dialogue').textContent!==line)$('#tree-dialogue').textContent=line
 if(time<(isGinger?4.25:5))return
 caveReveal=null
 for(const {pivot} of dog.userData.legs)pivot.rotation.x=0
 $('#tree-dialogue').hidden=true
 document.body.classList.add('gameplay')
 $('nav').hidden=false
 encounterStage=berryProgress.stage+berryProgress.wolves
 enemyHealth=isGinger?7:0
 nextBite=performance.now()+1250
 facing=yaw=Math.atan2(x-dog.position.x,z-dog.position.z)
 routeChanged=true
}
function currentEnemy(){
 if(berryProgress.stage==='wolves')return wolves[berryProgress.wolves]
 if(berryProgress.stage==='ginger')return ginger
}
function updateCaveEncounter(dt){
 const stage=berryProgress.stage
 const active=playing&&!inside&&treeQuest==='find-alvin'
 const enemy=active?currentEnemy():null
 for(const dog of [...wolves,ginger,berryDog])dog.visible=false
 if(encounterStage!==stage+berryProgress.wolves){
  encounterStage=stage+berryProgress.wolves
  const next=currentEnemy()
  if(next)next.position.set(cave.x,0,caveFront+1)
  enemyHealth=stage==='ginger'?7:2
  biteStart=null
 }
 if(enemy){
  enemy.visible=true
  const now=performance.now()
  enemy.position.y=Math.max(0,enemy.position.y-dt*1.5)
  const dx=x-enemy.position.x,dz=z-enemy.position.z,distance=hypot(dx,dz)
  enemy.rotation.y=Math.atan2(-dx,-dz)
  if(swingPending&&now-swingStart>=impactTime){
   swingPending=false
   resolveAxeHit(enemy)
   if(!enemy.visible)return
  }
  const boss=enemy===ginger
  if(!biteStart&&distance<(boss?5:4)&&now>=nextBite){
   const reach=Math.min(5.6,distance+.85)
   const direction=new T.Vector3(dx,0,dz).normalize()
   biteStart={origin:enemy.position.clone(),travel:direction.multiplyScalar(reach),elapsed:0,hit:false}
  }
  if(biteStart){
   const attack=biteStart
   attack.elapsed+=dt
   const windup=boss?.38:.54
   const flight=T.MathUtils.clamp((attack.elapsed-windup)/(boss?.35:.46),0,1)
   const crouch=sin(PI*Math.min(1,attack.elapsed/windup))
   enemy.scale.y=(boss?.7:1)*(1-.36*crouch)
   enemy.rotation.y=Math.atan2(-attack.travel.x,-attack.travel.z)
   enemy.rotation.x=.24*sin(2*PI*flight)
   const before=enemy.position.clone()
   const dest=attack.origin.clone().addScaledVector(attack.travel,flight)
   if(free(dest.x,dest.z)&&!attack.blocked)enemy.position.copy(dest)
   else attack.blocked=true
   enemy.position.y=.68*sin(PI*flight)
   const vx=enemy.position.x-before.x,vz=enemy.position.z-before.z
   const fraction=T.MathUtils.clamp(((x-before.x)*vx+(z-before.z)*vz)/(vx*vx+vz*vz||1),0,1)
   const contact=hypot(x-before.x-vx*fraction,z-before.z-vz*fraction)
   if(flight>0&&!attack.hit&&contact<(boss?.8:1)&&jumpHeight<enemy.position.y+.6&&!rollTime){
    attack.hit=true
    hurtTime=.36
    $('#damage-flash').style.opacity=1
    if(health===100)healClock=0
    health=Math.max(0,health-20)
    if(!health){
     x=0;z=12;facing=yaw=0;keys={};jx=jz=jumpHeight=jumpVelocity=0
     health=100;encounterStage=''
     villagerLine.textContent='Sydney catches her breath back at Bell Square.'
     villagerLine.hidden=false;dialogueTime=4
    }
    refreshHealth()
   }
   if(flight===1){
    biteStart=null
    nextBite=now+(boss?650:950)
    enemy.rotation.x=0
   }
  }else if(distance>1.65&&distance<12){
   const step=Math.min(distance-1.65,dt*(stage==='ginger'?5.8:2.4))
   const nx=enemy.position.x+dx/distance*step,nz=enemy.position.z+dz/distance*step
   if(free(nx,nz)){enemy.position.x=nx;enemy.position.z=nz}
  }
 }
 if(!enemy&&swingPending&&performance.now()-swingStart>=impactTime)swingPending=false
 if(active&&stage==='rescue'){
  berryDog.visible=true
  if(!berryDog.position.x)berryDog.position.set(cave.x,0,cave.z+2)
  berryDog.position.z=Math.min(caveFront+1.8,berryDog.position.z+dt*2.6)
 }
}
const berries=[
 [-5,-40],[4,-54],[-8,-25],[8,-20],[-10,-5],
 [10,5],[-9,17],[10,23],[-6,38],[3,55]
].map(([x,z],index)=>{
 while(!free(x,z))z+=.75
 const mesh=new T.Group()
 world.add(mesh)
 mesh.position.set(x,.42,z)
 part(mesh,3,0xd62955,0,0,0,.34,.31,.31)
 part(mesh,3,0x8bc15c,.08,.26,0,.13,.1,.1)
 mesh.visible=false
 return {x,z,index,mesh}
})
const routeGeometry=new T.PlaneGeometry(1,.42)
routeGeometry.rotateX(-Math.PI/2)
const questRoute=new T.Mesh(routeGeometry,new T.ShaderMaterial({
 uniforms:{routeLength:{value:1}},
 vertexShader:'varying vec2 routeUV; void main(){routeUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`
  varying vec2 routeUV;
  uniform float routeLength;
  void main(){
   float dash=mod(routeUV.x*routeLength,1.70);
   if(dash>1.12)discard;
   float edge=min(min(dash,1.12-dash),min(routeUV.y,1.0-routeUV.y)*.42);
   vec3 outline=vec3(.61,.85,1.0);
   vec3 center=vec3(.06,.23,.45);
   gl_FragColor=vec4(mix(outline,center,smoothstep(.055,.085,edge)),1.0);
  }
 `,
 depthTest:false,depthWrite:false
}))
questRoute.renderOrder=5
const destination=objectiveDiamond(0,2,0)
world.add(questRoute)
questRoute.visible=destination.visible=false
let routeChanged=false
function saveBerryProgress(){
 if(!developerMode)localStorage.setItem('starfallBerryQuest',JSON.stringify(berryProgress))
}
function updateBerryQuest(){
 const active=playing&&treeQuest==='find-alvin'
 if(active&&berryProgress.stage==='forge-done'&&!$('#objective').textContent.startsWith('Summon'))updateTreeObjective()
 const {stage,picked}=berryProgress
 const gathering=active&&stage==='berries'&&picked.length<10
 const task=$('#task')
 task.hidden=!active
 const ornamentCount=$('#ornament-count')
 ornamentCount.hidden=!active
 const snowCount=berryProgress.snowParts.length
 ornamentCount.textContent='Evil ornaments '+(stage==='forge-done'?10:['forge-hunt','neo-done'].includes(stage)?8:['parth-done',...neoQuestStages].includes(stage)?7:['snowmen-done',...parthQuestStages].includes(stage)?6:snowmanFinishedStages.includes(stage)?5:rollUnlocked()?4:stage==='milo-done'?3:stage==='done'?2:['meet-mira','berries'].includes(stage)?0:1)+'/10'
 if(active){
  const text=stage==='meet-mira'?'Talk to Mira in the first house.':
   stage==='berries'?(gathering?'Collect winterberries · '+picked.length+'/10':'Bring the 10 winterberries back to Mira.'):
   ({
    'meet-ivar':'Talk to Adan Dang, the Viking.',
    wolves:'Head to the Pine Woods cave and drive off the wolves · '+berryProgress.wolves+'/3',
    ginger:'Defeat Ginger, the red-eyed chihuahua.',
    rescue:'Pick up Berry outside the cave.',
    'return-berry':'Bring Berry home to Adan Dang.',
    done:'Talk to Milo in the third house.',
    'milo-done':'Visit Master Ren at the fourth house and complete his dojo trial.',
    'dojo-done':'Talk to Otis in the fifth house.',
    snowman:snowCount<5?'Find the snowman pieces · '+snowCount+'/5':'Assemble the snowman beside Otis’s house.',
    'snowman-done':'Talk to Graham, Otis’s son, in the sixth house.',
    'smash-snowmen':(berryProgress.smashed||[]).length<townSnowmen.length?'Break the town snowmen · '+(berryProgress.smashed||[]).length+'/'+townSnowmen.length:'Deal with Otis’s snowman last.',
    'snowmen-return':'Tell Graham what happened to the snowmen.',
    'snowmen-done':'Talk to Parth Patel in the seventh house.',
    'tower-pen':inside?.tower?'Jump up the platforms to reach Parth’s pen.':'Climb Beacon Point lighthouse and find Parth’s pen.',
    'return-pen':'Bring Parth’s pen back to his house.',
    'parth-done':'Talk to Neo Phath, the fisher, in the eighth house.',
    'lake-tools':!(berryProgress.lakeGear&1)?'Borrow an ice drill from Uncle Dara in the left lakeside cabin.':!(berryProgress.lakeGear&2)?'Borrow a fishing rod from Kyle in the other cabin.':'Drill a hole at the marked spot on Mirror Lake.',
    'lake-drilled':'Fish through the hole in Mirror Lake.',
    'neo-return':'Bring the fish-shaped pen to Neo Phath.',
    'neo-done':'Visit Santa’s Little Helper at the ninth house.',
    'forge-hunt':berryProgress.forgeBits===31?'Return to the Helper’s forge.':forgeTask(),
    'forge-done':'Return to the Christmas tree and hang all ten ornaments.'
   })[stage]
  if(task.textContent!==text)task.textContent=text
 }
 let target=null
 for(const berry of berries){
  berry.mesh.visible=gathering&&!picked.includes(berry.index)
  if(!inside&&berry.mesh.visible){
   const distance=hypot(x-berry.x,z-berry.z)
   if(distance<1.25){
    picked.push(berry.index)
    berry.mesh.visible=false
    routeChanged=true
    saveBerryProgress()
   }else if(!target||distance<target.distance)target={x:berry.x,z:berry.z,distance}
  }
 }
 assembledSnowman.position.set(snowmanSpot.x,0,snowmanSpot.z)
 assembledSnowman.rotation.z=0
 assembledSnowman.visible=carrot.visible=['snowman-done','smash-snowmen'].includes(stage)
 oldManOutside.visible=snowmanFinishedStages.includes(stage)&&!(berryProgress.forgeBits&4)&&stage!=='forge-done'
 impactSnow.visible=false
 for(const snowman of townSnowmen)snowman.model.visible=!(berryProgress.smashed||[]).includes(snowman.index)
 if(oldManOutside.visible){
  oldManOutside.position.set(snowmanSpot.x-1.5,.56,snowmanSpot.z+.8)
  oldManOutside.rotation.z=Math.PI/2
 }
 if(carrot.visible)carrot.position.set(snowmanSpot.x,2.66,snowmanSpot.z+.56)
 snowmanOutline.visible=active&&!inside&&stage==='snowman'
 for(const piece of snowPieces){
  piece.group.visible=active&&stage==='snowman'&&!berryProgress.snowParts.includes(piece.index)
  if(!inside&&piece.group.visible){
   const distance=hypot(x-piece.x,z-piece.z)
   if(distance<1.25){
    berryProgress.snowParts.push(piece.index)
    piece.group.visible=false
    villagerLine.textContent='Found: '+snowPartNames[piece.index]
    villagerLine.hidden=false
    dialogueTime=2.3
    saveBerryProgress()
    renderInventory()
    routeChanged=true
   }else if(!target||distance<target.distance)target={x:piece.x,z:piece.z,distance}
  }
 }
 lakeHole.visible=['lake-drilled','neo-return','neo-done',...forgeStages].includes(stage)
 if(active&&!inside&&stage==='forge-done')target={x:0,z:8}
 if(active&&!inside&&!target&&stage!=='forge-done'&&(stage!=='forge-hunt'||berryProgress.forgeBits===31)){
  if(['wolves','ginger','rescue'].includes(stage)){
   const animal=stage==='rescue'?berryDog:currentEnemy()
   target=animal?.visible?animal.position:{x:cave.x,z:caveFront+1}
  }else if(stage==='snowman')target=snowmanSpot
  else if(stage==='smash-snowmen')target=snowmanTarget()
  else if(stage==='tower-pen')target=lighthouseDoor
  else if(stage==='lake-drilled'||(stage==='lake-tools'&&(berryProgress.lakeGear&3)===3))target=fishingSpot
  else{
   const house=houses[['neo-done','forge-hunt'].includes(stage)?8:stage==='lake-tools'?((berryProgress.lakeGear&1)?11:10):['parth-done','neo-return'].includes(stage)?7:['snowmen-done','return-pen'].includes(stage)?6:['snowman-done','snowmen-return'].includes(stage)?5:stage==='dojo-done'?4:stage==='milo-done'?3:stage==='done'?2:['meet-ivar','return-berry'].includes(stage)?1:0]
   target={x:house.x,z:house.z+6}
  }
 }
 const visible=!!target&&!inside&&active
 if(questRoute.visible!==visible)routeChanged=true
 questRoute.visible=destination.visible=visible
 if(visible){
  destination.position.set(target.x,2.2,target.z)
  const dx=target.x-x,dz=target.z-z
  const length=Math.max(.001,hypot(dx,dz))
  questRoute.position.set((x+target.x)/2,.1,(z+target.z)/2)
  questRoute.rotation.y=Math.atan2(-dz,dx)
  questRoute.scale.x=length
  questRoute.material.uniforms.routeLength.value=length
 }
}
const clueLines=[
 'I heard sleigh bells heading north after Santa left the square.',
 'Look for runner marks in fresh snow. A sleigh leaves two tracks.',
 'Someone at Beacon Point may have seen where the sleigh went.'
]
const interactButton=$('#interact'),villagerLine=$('#villager-line')
let dialogueTime=0
function nearbyHouse(){
 return houses.find((h,i)=>(i!==9||!claraGone())&&hypot(x-h.x,z-h.z-6)<1.8)
}
function enterHouse(house){
 const index=houses.indexOf(house)
 const scene=new T.Scene()
 scene.background=new T.Color(0x332b3b)
 scene.add(new T.HemisphereLight(0xffedd0,0xaf8a9a,2.25))
 const furnish=(color,x,y,z,w,h,d)=>part(scene,0,color,x,y,z,w,h,d)
 furnish(0xa9724c,0,-.15,0,12,.3,10)
 furnish(0xe8cab0,0,2.5,-5,12,5,.2)
 for(const side of [-1,1])furnish(0xb4846b,side*6,2.5,0,.2,5,10)
 furnish(0xe7ad6a,0,2.7,-4.87,2.8,1.8,.06)
 furnish(0x5c3933,0,2.7,-4.82,.12,1.8,.09)
 furnish(house.color,0,.02,.5,5,.05,3.5)
 furnish(0x754832,-3,.85,-2,2.2,.17,1.45)
 for(const side of [-1,1])furnish(0x583a31,-3+side*.85,.43,-2,.19,.86,1.15)
 furnish(0xf0cb87,-3,1,-2,.23,.21,.23)
 furnish(0x5c3933,4,1.1,-3.8,2,2.2,1)
 for(let row=0;row<3;row++)furnish(0xc28a5c,4,.38+row*.66,-3.24,1.72,.46,.13)
 furnish(index%2?0x7e586a:0x48706c,3,.48,1.7,2.2,.72,1)
 furnish(index%2?0x956b80:0x608881,3,1,2.15,2.2,.75,.24)
 if(index===1){
  for(const side of [-1,1]){
   const shield=part(scene,1,0x926137,side*3.4,2.75,-4.75,.68,.14,.68)
   shield.rotation.x=Math.PI/2
   part(scene,3,0xc3c8ce,side*3.4,2.75,-4.62,.22,.22,.15)
   furnish(0x603139,side*4.9,3.05,-4.83,.7,2.3,.08)
  }
 }
 if(index===2){
  furnish(0x655365,-4.5,.52,-4,1.55,1.04,1.1)
  furnish(0x282334,-4.5,.65,-3.43,1.13,.72,.15)


  const glow=new T.PointLight(0xff8a39,11,7)
  glow.position.set(-4.5,1.2,-3)
  scene.add(glow)
 }
 if(index===3){
  furnish(0xd4b982,0,.075,.1,6.8,.1,4.8)
  for(let seam=-2;seam<=2;seam++)furnish(0xa29058,seam*1.25,.132,.1,.025,.012,4.75)
  for(const side of [-1,1]){
   furnish(0x462b2e,side*3.7,2.5,-4.72,2.85,3.4,.14)
   furnish(0xf5e4b8,side*3.7,2.5,-4.63,2.55,3.08,.06)
   for(let rail=1;rail<4;rail++)furnish(0x805638,side*3.7,1+rail*.75,-4.58,2.55,.05,.08)
  }
  furnish(0x833440,0,3.3,-4.72,.76,2.25,.06)
  part(scene,3,gold,0,3.55,-4.63,.29,.29,.07)
 }
 const npc=new T.Group()
 scene.add(npc)
 npc.position.set(1.5,0,-2.2)
 if(index===2)npc.scale.setScalar(.53)
 part(npc,1,index===3?0xece6da:house.color,0,.85,0,.42,1.5,.4)
 if(index===3)part(npc,1,0x24202a,0,.66,0,.45,.14,.43)
 part(npc,3,[0xe3a77d,0xbe835f,0x85543b][index%3],0,1.83,0,.35,.37,.34)
 if(index!==7)part(npc,3,0x3c2933,0,2.07,-.08,.36,.2,.32)
 if(index===1){
  part(npc,3,0x6e778b,0,2.25,0,.39,.24,.35)
  part(npc,3,0xad633b,0,1.66,.24,.29,.34,.22)
  part(npc,3,0x815345,0,.83,.27,.46,.53,.2)
 }
 for(const side of [-1,1]){
  part(npc,0,0x493333,side*.2,.2,0,.25,.4,.34)
  if(index!==8){
   part(npc,3,index===3?0xece6da:house.color,side*.42,1.13,0,.15,.35,.16)
   part(npc,3,index===3?0xdeab8c:0x514258,side*.44,.87,.04,.13,.16,.14)
  }
  if(![6,7,8].includes(index))part(npc,3,0xffedce,side*.12-.01,1.905,.335,.012,.012,.008)
  if(index!==6&&index!==7)part(npc,3,0x252539,side*.12,1.89,.3,.04,.04,.04)
 }
 inside={scene,house,index,returnX:x,returnZ:z,returnYaw:yaw}
 winterOutfit(npc,index)
 if(index===2)inside.fire=campfire(scene,-4.5,.38,-3.08)
 helperRoom(index,scene,npc)
 if(index===8)detailHelper(npc)
 if(index===7){
  part(npc,3,0xdbc17b,0,2.07,-.075,.38,.235,.33)
  for(let i=-2;i<=2;i++){
   const spike=part(npc,2,i%2?0xffdd8d:0xf1c76f,i*.125,2.3-i*i*.02,.02,.12,.34,.22)
   spike.rotation.z=-i*.25
  }
  npc.eyeWhites=[]
  npc.eyeVeins=[]
  for(const side of [-1,1]){
   npc.eyeWhites.push(part(npc,3,berryProgress.stage==='neo-done'?0xe68c96:0xfff4de,side*.135,1.89,.333,.113,.061,.038))
   part(npc,3,0x503628,side*.135,1.89,.368,.049,.048,.024)
   part(npc,3,0x201822,side*.135,1.89,.39,.022,.032,.014)
   part(npc,3,0xfff5dc,side*.135-.013,1.909,.401,.011,.01,.008)
   for(const edge of [-1,1]){
    const center=side*.135
    const points=[new T.Vector3(center+edge*.102,1.882,.365),new T.Vector3(center+edge*.08,1.898,.377),new T.Vector3(center+edge*.054,1.885,.384)]
    const vein=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xab3049,transparent:true,opacity:berryProgress.stage==='neo-done'?1:0}))
    npc.eyeVeins.push(vein)
    npc.add(vein)
   }
  }
  npc.smoke=new T.Group()
  npc.add(npc.smoke)
  for(let i=0;i<8;i++)npc.smoke.add(new T.Mesh(shapes[3],new T.MeshBasicMaterial({color:0xbccbd1,transparent:true,opacity:0,depthWrite:false})))
  npc.smoke.visible=false
  npc.pen=makeFishPen(npc)
  npc.pen.position.set(.1,1.5,.43)
  npc.pen.rotation.x=Math.PI/2
  npc.pen.visible=false
  inside.neo=npc
 }
 if(index===6){
  npc.scale.set(1,1.22,1)
  for(const side of [-1,1]){
   const eyeX=side*.137
   part(npc,3,0x934a51,eyeX,1.89,.327,.127,.075,.038)
   part(npc,3,0xffdfd8,eyeX,1.891,.345,.116,.06,.035)
   part(npc,3,0x693b31,eyeX,1.892,.38,.043,.046,.016)
   part(npc,3,0x201622,eyeX,1.892,.395,.024,.031,.01)
   part(npc,3,0xfff5e5,eyeX-.013,1.911,.407,.009,.009,.005)
   const brow=part(npc,3,0x2e2830,eyeX,1.982,.343,.105,.023,.02)
   brow.rotation.z=side*.12
   for(const edge of [-1,1]){
    const vein=new T.BufferGeometry().setFromPoints([
     new T.Vector3(eyeX+edge*.104,1.887,.369),
     new T.Vector3(eyeX+edge*.079,1.897,.38),
     new T.Vector3(eyeX+edge*.054,1.889,.388),
     new T.Vector3(eyeX+edge*.079,1.897,.38),
     new T.Vector3(eyeX+edge*.065,1.919,.382)
    ])
    npc.add(new T.Line(vein,new T.LineBasicMaterial({color:0xcf4b5e})))
   }
  }
  part(npc,3,0xc73b32,0,2.03,.319,.048,.053,.027)
  npc.smoke=new T.Group()
  npc.add(npc.smoke)
  for(let i=0;i<8;i++){
   const puff=new T.Mesh(shapes[3],new T.MeshBasicMaterial({color:0xb5afcd,transparent:true,opacity:0,depthWrite:false}))
   npc.smoke.add(puff)
  }
  npc.smoke.visible=false
  npc.pen=makeParthPen(npc)
  npc.pen.position.set(.1,1.65,.45)
  npc.pen.rotation.x=Math.PI/2
  npc.pen.visible=false
  inside.parth=npc
 }
 if(index===4){
  scene.remove(npc)
  const otis=makeOtis()
  otis.position.copy(npc.position)
  if(!snowmanFinishedStages.includes(berryProgress.stage))scene.add(otis)
  furnish(0x765144,1.5,.37,-2.46,1.64,.74,1.17)
  furnish(0x8d6251,1.5,1.12,-2.92,1.64,1.45,.19)
  if(snowmanStrike?.target.final||['snowmen-return','snowmen-done'].includes(berryProgress.stage)){
   const seated=assembledSnowman.clone()
   seated.visible=true
   seated.position.set(1.5,.74,-2.27)
   seated.rotation.set(0,0,0)
   seated.scale.setScalar(.63)
   const nose=carrot.clone()
   nose.visible=true
   nose.position.set(0,2.66,.56)
   seated.add(nose)
   scene.add(seated)
  }
 }
 scene.traverse(softenObstruction)
 scene.add(hero)
 moveVelocity.set(0,0)
 x=0;z=3;facing=yaw=0;jumpHeight=jumpVelocity=0
}
function leaveHouse(){
 const room=inside
 inside=null
 world.add(hero)
 x=room.returnX;z=room.returnZ;facing=yaw=room.returnYaw
 villagerLine.hidden=true
}
const dojo=$('#dojo')
const dojoKeys=['A','S','D','F']
const dojoPattern=[0,1,2,3,1,0,3,2,0,2,1,3,2,1,0,3]
let dojoRun=null
let dojoIntroStep=-1
const dojoIntro=[
 ['Master Ren','I guard the fourth evil ornament. Milo told me you’re gathering all ten to summon Santa back. Once you do, you’ll have to face him.'],
 ['Sydney','He took Alvin. I need that ornament, and I need to be ready for whatever he throws at me.'],
 ['Master Ren','Then prove you can stay calm under pressure. Strength matters, but timing matters more. My board-breaking trial will teach you when to strike. Pass it, and I’ll give you my ornament and teach you how to roll out of danger.'],
 ['Master Ren','Watch the four lanes. When a board reaches the gold line, strike with A, S, D, or F. You can also tap the matching fist button. Break at least 13 of the 16 boards. Start when you’re ready.']
]
function showDojoIntro(){
 const [speaker,line]=dojoIntro[dojoIntroStep]
 $('#dojo-speaker').textContent=speaker
 $('#dojo-message').textContent=line
 $('#dojo-start').textContent=dojoIntroStep===dojoIntro.length-1?'Start trial':'Continue'
}
function openDojo(){
 keys={};jx=jz=0
 if(locked())document.exitPointerLock()
 dojoIntroStep=0
 dojo.dataset.phase='intro'
 showDojoIntro()
 $('#dojo-start').hidden=false
 $('#dojo-boards').replaceChildren()
 dojo.showModal()
}
$('#dojo-exit').onclick=()=>dojo.close()
dojo.onclose=()=>{dojoRun=null;dojoIntroStep=-1;keys={}}
$('#dojo-start').onclick=()=>{
 if(dojoIntroStep>=0&&dojoIntroStep<dojoIntro.length-1){
  dojoIntroStep++
  showDojoIntro()
  return
 }
 dojoIntroStep=-1
 dojo.dataset.phase='trial'
 $('#dojo-speaker').textContent=''
 $('#dojo-start').hidden=true
 const field=$('#dojo-boards')
 field.replaceChildren()
 const notes=dojoPattern.map((lane,index)=>{
  const board=document.createElement('div')
  board.className='dojo-board'
  board.style.left=(lane*25+3)+'%'
  board.textContent=dojoKeys[lane]
  field.append(board)
  return {lane,at:1.8+index*.66,board,result:''}
 })
 dojoRun={start:performance.now(),notes,hits:0}
 $('#dojo-message').textContent='Boards broken 0 / 16'
}
function strikeBoard(lane){
 const pad=document.querySelectorAll('#dojo-pads button')[lane]
 pad.animate([{scale:'1'},{scale:'.84'},{scale:'1'}],{duration:200})
 if(!dojoRun)return
 const time=(performance.now()-dojoRun.start)/1000
 const note=dojoRun.notes.find(n=>!n.result&&n.lane===lane&&Math.abs(n.at-time)<=.22)
 if(!note)return
 note.result='hit'
 dojoRun.hits++
 note.board.classList.add('broken')
 $('#dojo-message').textContent='Boards broken '+dojoRun.hits+' / 16'
}
document.querySelectorAll('#dojo-pads button').forEach((pad,lane)=>pad.onclick=()=>strikeBoard(lane))
function updateDojo(now){
 if(!dojoRun)return
 const {start,notes,hits}=dojoRun
 const time=(now-start)/1000
 for(const note of notes){
  const remaining=note.at-time
  if(note.result)continue
  if(remaining<-.22){
   note.result='miss'
   note.board.hidden=true
   continue
  }
  note.board.hidden=remaining>1.65
  note.board.style.top=(82-remaining*52)+'%'
 }
 if(time<notes.at(-1).at+.45)return
 dojoRun=null
 if(hits>=13){
  berryProgress.stage='dojo-done'
  saveBerryProgress()
  renderInventory()
  routeChanged=true
  dojo.dataset.phase='reward'
  $('#dojo-speaker').textContent='Master Ren'
  $('#dojo-message').textContent='You waited for the right moment. Take my ornament. Hold a movement key and press R to roll in that direction and dodge an attack.'
 }else{
  $('#dojo-message').textContent='Boards broken '+hits+' / 16. Break at least 13 to pass.'
  $('#dojo-start').textContent='Try again'
  $('#dojo-start').hidden=false
 }
}
function interactionLabel(){
 if(atFinalTree())return 'Hang all ten ornaments'
 if(forgePrompt())return forgePrompt()
 if(inside?.index===8&&berryProgress.stage==='forge-done')return z>2.6?'Leave house':''
 if(inside?.tower)return towerPrompt()
 if(inside){
  if(hypot(x-1.5,z+2.2)<2.1&&!(inside.index===4&&snowmanFinishedStages.includes(berryProgress.stage)))return 'Talk to '+villagerNames[inside.index]
  if(z>2.6)return 'Leave house'
  return ''
 }
 const enemy=currentEnemy()
 if(enemy?.visible&&hypot(x-enemy.position.x,z-enemy.position.z)<3)return enemy===ginger?'Swing axe at Ginger':'Swing battle axe'
 if(berryDog.visible&&hypot(x-berryDog.position.x,z-berryDog.position.z)<2.3)return 'Pick up Berry'
 if(berryProgress.stage==='snowman'&&berryProgress.snowParts.length===5&&nearSnowman())return 'Assemble snowman'
 if(berryProgress.stage==='tower-pen'&&hypot(x-lighthouseDoor.x,z-lighthouseDoor.z)<2.3)return 'Enter lighthouse'
 if(lakePrompt())return lakePrompt()
 const target=snowmanTarget()
 if(target&&hypot(x-target.x,z-target.z)<2.35)return target.final?'Break Otis’s snowman':'Break snowman'
 return nearbyHouse()?'Enter '+villagerNames[houses.indexOf(nearbyHouse())]+'’s house':''
}
function interact(){
 if(atFinalTree()){beginFinale();return}
 if(forgeFilm||pickupFilm)return
 if(playing&&forgeInteract())return
 if(inside?.index===8&&berryProgress.stage==='forge-done'&&z<=2.6)return
 if(!playing||caveReveal||miloScene>=0||snowmanScene>=0||snowmanStrike||parthScene||lakeAction||miloChoice.open)return
 if(inside?.tower){
  const label=towerPrompt()
  if(label==='Pick up Parth’s pen'){
   berryProgress.stage='return-pen'
   saveBerryProgress()
   renderInventory()
   routeChanged=true
   leaveHouse()
  }else if(label==='Leave lighthouse')leaveHouse()
  return
 }
 if(!inside){
  if(lakePrompt()){startLakeAction(berryProgress.stage==='lake-tools'?'drill':'fish');return}
  if(berryProgress.stage==='tower-pen'&&hypot(x-lighthouseDoor.x,z-lighthouseDoor.z)<2.3){enterTower();return}
  const target=snowmanTarget()
  if(target&&hypot(x-target.x,z-target.z)<2.35){startSnowmanStrike(target);return}
  if(berryProgress.stage==='snowman'&&berryProgress.snowParts.length===5&&nearSnowman()){
   snowmanScene=0
   keys={};jx=jz=rollTime=0
   assembledSnowman.visible=true
   mapPanel.hidden=true
   snowmanOutline.visible=questRoute.visible=destination.visible=false
   document.body.classList.remove('gameplay')
   $('nav').hidden=true
   $('#tree-dialogue').hidden=false
   return
  }
  const enemy=currentEnemy()
  if(enemy?.visible&&hypot(x-enemy.position.x,z-enemy.position.z)<3){
   if(selectedSlot!==0){
    selectedSlot=0
    renderInventory()
   }
   swingAxe()
   return
  }
  if(berryDog.visible&&hypot(x-berryDog.position.x,z-berryDog.position.z)<2.3){
   berryProgress.stage='return-berry'
   berryDog.visible=false
   selectedSlot=1
   saveBerryProgress()
   renderInventory()
   return
  }
  const house=nearbyHouse()
  if(house)enterHouse(house)
 }else if(hypot(x-1.5,z+2.2)<2.1&&!(inside.index===4&&snowmanFinishedStages.includes(berryProgress.stage))){
  let line='Welcome to Starfall Hollow. Come in and warm up!'
  if(treeQuest==='find-alvin'){
   const progress=berryProgress
   if(inside.index===0){
    if(progress.stage==='meet-mira'){
     progress.stage='berries'
     line='You’re looking for the Santa who took Alvin? Ten villagers each guard one evil ornament. Hang all ten on the Christmas tree and he’ll return. Bring me 10 winterberries for my syrup, and I’ll give you mine.'
    }else if(progress.stage==='berries'&&progress.picked.length===10){
     progress.stage='meet-ivar'
     line='These are perfect. Here’s the first ornament. Santa’s sleigh flew north. Visit Adan Dang next door. He knows the woods and guards another ornament.'
    }else if(progress.stage==='berries')line='I’ll need 10 winterberries. The gold marker points to the nearest one.'
    else line='Hang all ten ornaments on the tree to bring Santa back. Adan Dang next door guards another.'
   }else if(inside.index===1&&progress.stage==='meet-ivar'){
    progress.stage='wolves'
    line='A pack of wolves took my dog, Berry, to the Pine Woods cave. Take my battle axe. Drive off the pack and bring Berry home, and my ornament is yours.'
   }else if(inside.index===1&&progress.stage==='return-berry'){
    progress.stage='done'
    line='Berry! You brought him home. Here’s my ornament. Visit Milo in the third house. His parents are away, and he could use some company.'
   }else if(inside.index===1&&['done','milo-done'].includes(progress.stage)){
    line='Berry’s safe now. Milo lives in the third house.'
   }else if(inside.index===2&&progress.stage==='done'){
    $('#milo-question').textContent=miloRefused?'I still don’t feel any better. Can I call you Mommy?':'My parents went away and left me here. I miss my mommy. Can I call you Mommy for a little while? If I feel better, you can have my ornament.'
    keys={};jx=jz=0
    if(locked())document.exitPointerLock()
    miloChoice.showModal()
    return
   }else if(inside.index===2&&['milo-done','dojo-done'].includes(progress.stage)){
    line='I feel better now. Thanks, Sydney. Master Ren keeps the next ornament at his dojo.'
   }else if(inside.index===3&&progress.stage==='milo-done'){
    openDojo()
    return
   }else if(inside.index===3&&rollUnlocked()){
    line='You earned the ornament. Remember your training: press R to roll forward.'
   }else if(inside.index===7&&['parth-done',...neoQuestStages].includes(progress.stage)){
    if(progress.stage==='neo-return'){beginParthScene('neo');return}
    if(progress.stage==='parth-done'){
     progress.stage='lake-tools'
     progress.lakeGear=0
     line='I was fishing on Mirror Lake and smoking with Parth when I dropped my evil ornament through the ice. My uncle Dara can lend you a drill. He’s in the left cabin by the lake. Kyle lives next door and has a fishing rod.'
    }else line=progress.stage==='neo-done'?'Keep the ornament, Sydney. Thanks for bringing my fish back.':'Ask Uncle Dara and Kyle for the gear, then try the marked spot on the lake.'
   }else if(inside.index===10&&progress.stage==='lake-tools'){
    progress.lakeGear=(progress.lakeGear||0)|1
    line='Neo sent you? Here’s my ice drill. Ask Kyle next door for a rod, then use them at the marked spot.'
   }else if(inside.index===11&&progress.stage==='lake-tools'){
    progress.lakeGear=(progress.lakeGear||0)|2
    line='Take my fishing rod. If the ice is still solid, Uncle Dara in the other cabin has a drill.'
   }else if(inside.index===6&&['snowmen-done',...parthQuestStages].includes(progress.stage)){
    if(progress.stage==='snowmen-done'||progress.stage==='return-pen'){
     beginParthScene(progress.stage==='return-pen'?'return':'intro')
     return
    }
    line=progress.stage==='tower-pen'?'Beacon Point lighthouse. That’s where I left it.':'Thanks again, Sydney.'
   }else if(inside.index===5&&snowmanFinishedStages.includes(progress.stage)){
    if(progress.stage==='snowman-done'){
     progress.stage='smash-snowmen'
     line='My father Otis loves snowmen more than anything, and I’m sick of seeing them everywhere. Break every snowman in town. Save his for last. Then my ornament is yours.'
    }else if(progress.stage==='snowmen-return'){
     progress.stage='snowmen-done'
     line='It ran inside and sat in his chair? Well, it’s off the street. A deal’s a deal. Take my ornament.'
    }else if(progress.stage==='snowmen-done')line='I’m taking the long way home. I don’t want to see that chair.'
    else line='Clear the town snowmen first. My father’s goes last.'
   }else if(inside.index===4&&rollUnlocked()){
    if(progress.stage==='dojo-done')progress.stage='snowman'
    line=progress.stage==='snowman-done'?'I can see our snowman from my chair. Just like the old days.':'I’m too big to stand up these days, but I want to build a snowman like I did in the old days. Find the large bottom snowball, the middle snowball, the head, my top hat, and some coals for its face. Put them together at the outline beside my house.'
   }else if(inside.index===1&&['wolves','ginger','rescue'].includes(progress.stage)){
    line='Follow the gold marker to the cave in Pine Woods. Please bring Berry home.'
   }else line='Speak with Mira in the first house. She saw the sleigh leave.'
   saveBerryProgress()
   renderInventory()
   routeChanged=true
  }
  villagerLine.textContent=villagerNames[inside.index]+': '+line
  villagerLine.hidden=false
  dialogueTime=15
 }else if(z>2.6)leaveHouse()
}
interactButton.onclick=interact
const locked=()=>document.pointerLockElement===canvas
let released=-Infinity
const lockButton=$('#capture'),notice=$('#notice')
let waiting=false,timeoutId
function hint(failed=false){
 const active=locked()
 lockButton.hidden=active||document.body.classList.contains('touch')
 lockButton.textContent=waiting?'Waiting for browser…':failed?'Retry mouse capture':'Capture mouse'
 notice.hidden=!failed||active
 notice.textContent='Mouse capture blocked or delayed. Try again in Chrome or Edge. Use Q / E or drag to turn.'
 $('footer').textContent='WASD Move　 Shift Run　 Space Jump　 Q / E Orbit　 R Roll　 F Interact　 B Bag'
}
function settle(failed=false){
 clearTimeout(timeoutId)
 waiting=false
 hint(failed&&!locked())
}
document.onpointerlockchange=()=>{
 if(!locked())released=performance.now()
 if(!playing&&treeSceneTime<0&&locked())document.exitPointerLock()
 settle()
}
document.onpointerlockerror=()=>settle(true)
function capture(){
 if(!playing||locked()||waiting)return
 document.body.classList.remove('touch')
 if(!canvas.requestPointerLock)return settle(true)
 waiting=true
 hint()
 timeoutId=setTimeout(()=>settle(true),3500)
 try{
 canvas.focus({preventScroll:true})
 canvas.requestPointerLock()?.catch(()=>settle(true))
 }catch{settle(true)}
}
lockButton.onclick=capture
canvas.onclick=e=>{
 if(locked()&&e.button===0){swingAxe();return}
 if(e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents&&!moved&&e.button===0)capture()
}
let moved=false

function jump(){
 if(inside?.tower){
  if(inside.grounded){inside.velocity=7.5;inside.grounded=false}
  return
 }
 if(playing&&!rollTime&&jumpHeight===0&&jumpVelocity===0)jumpVelocity=7
}
$('#jump').addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 e.preventDefault()
 jump()
})
onkeydown=e=>{
 if(finale){if(e.code==='Escape')closeFinale();return}
 if(previewHell&&e.code==='Escape'){menu();return}
 if(forgeFilm||pickupFilm||snowmanScene>=0||snowmanStrike||parthScene||lakeAction)return
 if(dojo.open){
  const lane=dojoKeys.indexOf(e.key.toUpperCase())
  if(lane>=0){e.preventDefault();if(!e.repeat)strikeBoard(lane)}
  return
 }
 if(playing&&!inside?.tower&&rollUnlocked()&&e.code==='KeyR'&&!e.repeat){
  e.preventDefault()
  if(!rollCooldown&&!jumpHeight&&!jumpVelocity&&!$('#backpack').classList.contains('show')){
   const side=Number(!!keys.KeyD)-Number(!!keys.KeyA)
   const forward=Number(!!keys.KeyW)-Number(!!keys.KeyS)
   rollYaw=yaw+(side||forward?Math.atan2(-side,forward):0)
   rollTime=rollDuration
   rollCooldown=.95
  }
  return
 }
 if(miloChoice.open||miloScene>=0)return
 if(playing&&e.code==='KeyF'&&!e.repeat){e.preventDefault();interact();return}
 if(playing&&e.code==='KeyB'&&!e.repeat){e.preventDefault();toggleBackpack();return}
 if(playing&&/^Digit[1-5]$/.test(e.code)){selectedSlot=Number(e.code.slice(-1))-1;renderInventory()}
 if(playing&&e.code==='Space'){
 e.preventDefault()
 if(!e.repeat)jump()
 }
 keys[e.code]=1
 if(e.code==='Escape'&&!e.repeat&&playing){
 if(locked())document.exitPointerLock()
 else if(performance.now()-released>250)menu()
 }
}
onkeyup=e=>keys[e.code]=0
onblur=()=>{keys={};drag=joy=null;jx=jz=0}
function look(dx,dy,sensitivity){
 if(inside?.tower){facing=yaw-=dx*sensitivity;return}
 if(inside||caveReveal)return
 facing=yaw-=dx*sensitivity
 pitch=Math.max(-.12,Math.min(1.08,pitch+dy*sensitivity))
}
document.onmousemove=e=>{if(playing&&locked())look(e.movementX,e.movementY,.0026)}
canvas.onpointerdown=e=>{
 if(locked()||e.button!==0)return
 moved=false
 document.body.classList.toggle('touch',e.pointerType==='touch')
 lockButton.hidden=e.pointerType==='touch'
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(playing&&!locked()&&drag?.id===e.pointerId){
 moved=true
 look(e.clientX-drag.x,e.clientY-drag.y,.005)
 drag.x=e.clientX;drag.y=e.clientY
 }
}
canvas.onlostpointercapture=()=>drag=null
const cameraDistance=7.2
function follow(dt,distance){
 carriedDrill.visible=inventoryItems[2]==='Ice drill'&&selectedSlot===2
 carriedRod.visible=inventoryItems[3]==='Fishing rod'&&selectedSlot===3
 const speed=distance/Math.max(.001,dt)
 gait+=(Math.min(1,speed/6)-gait)*(1-Math.exp(-dt*16))
 stride+=distance*(1.74-.35*T.MathUtils.smoothstep(speed,7,13))
 const airborne=jumpHeight>0
 const walkBob=airborne?0:gait*(1-cos(2*stride))*.031
 hero.position.set(x,.04+jumpHeight+walkBob,z)
 if(distance>.001||swingPending)facing=yaw
 const turnAngle=facing-hero.rotation.y
 hero.rotation.y+=Math.atan2(sin(turnAngle),cos(turnAngle))*(1-Math.exp(-dt*18))
 hero.rotation.z=airborne||rollTime?0:.031*gait*sin(stride)
 hero.rotation.order='YXZ'
 const rollPhase=rollTime>0?1-rollTime/rollDuration:0
 if(rollTime>0)hero.rotation.y=rollYaw
 hero.rotation.x=-rollPhase*Math.PI*2
 hero.scale.setScalar(1-.22*sin(rollPhase*Math.PI))
 hero.position.y+=1.55*Math.pow(sin(rollPhase*Math.PI),2)
 if(!heldForgeSword){heldForgeSword=forgeSword(axeHand);heldForgeSword.position.copy(heldAxe.position);heldForgeSword.rotation.copy(heldAxe.rotation)}
 heldForgeSword.visible=playing&&selectedSlot===4&&berryProgress.stage==='forge-done'
 heldAxe.visible=inventoryItems[0]==='Battle axe'&&selectedSlot===0
 carriedBerry.visible=inventoryItems[1]==='Berry'&&selectedSlot===1
 for(let {leg,arm,side} of limbs){
 let swing=airborne?side*.24:side*gait*(.59+.13*Math.min(1,speed/13))*sin(stride)
 leg.rotation.x+=(swing-leg.rotation.x)*(1-Math.exp(-dt*30))
 leg.position.y=.67+(airborne?0:.083*gait*Math.max(0,side*cos(stride)))
 arm.rotation.x=-leg.rotation.x*.78+.052*gait*cos(stride)
 if(carriedBerry.visible)arm.rotation.x=1.1
 if(rollTime>0){leg.rotation.x=-.75;arm.rotation.x=1.4}
 }
 const swingPhase=(performance.now()-swingStart)/axeDuration
 axeHand.rotation.z=0
 if(heldAxe.visible&&swingPhase>=0&&swingPhase<1){
  axeHand.rotation.x=2.25*Math.sin(Math.PI*swingPhase)**2
  axeHand.rotation.z=-.38*Math.sin(Math.PI*swingPhase)
 }
 shade.position.set(x,.065,z)
 const u=sin(yaw),v=cos(yaw),reach=cameraDistance*cos(pitch)
 cam.position.set(x+u*reach,1.26+jumpHeight+cameraDistance*sin(pitch),z+v*reach)
 cam.rotation.set(-pitch+.14,yaw,0,'YXZ')
 buildings[9].group.visible=!claraGone()
}

let pad=$('#pad')
pad.onpointerdown=e=>{joy=e.pointerId;pad.setPointerCapture(joy);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(joy!==e.pointerId)return
 let rect=pad.getBoundingClientRect(),a=e.clientX-rect.left-56,b=e.clientY-rect.top-56,d=Math.max(36,hypot(a,b))
 jx=a/d;jz=b/d;$('#stick').style.transform='translate('+jx*36+'px,'+jz*36+'px)'
}
pad.onlostpointercapture=()=>{jx=jz=0;joy=null;$('#stick').style.transform=''}
function free(a,b){
 if(inside)return Math.abs(a)<5.5&&b>-4.6&&b<4.6&&
  !(Math.abs(a+3)<1.2&&Math.abs(b+2)<.85)&&
  !(Math.abs(a-3)<1.2&&Math.abs(b-1.7)<.62)&&
  !(Math.abs(a-4)<1.1&&b<-3.2)&&hypot(a-1.5,b+2.2)>.55
 return hypot(a,b)<157&&!walls.some(([u,v,s])=>!(claraGone()&&u===houses[9].x&&v===houses[9].z)&&(a-u)**2+(b-v)**2<s*s)
}
let last=performance.now()
function frame(t){
 sightLine.value.w=0
 updateCrater(t/1000)
 if(inside?.animateHelper)inside.animateHelper(t/1000)
 for(const eye of alvinEyes)eye.scale.y=.058*(1-.91*Math.max(0,1-Math.abs(t%3900-1900)/90))
 let dt=Math.min(.08,(t-last)/1000);last=t
 if(finale){playFinale(dt);requestAnimationFrame(frame);return}
 if(previewHell&&!playing&&!cutsceneActive){chapterBackdrop(t);requestAnimationFrame(frame);return}
 for(const fire of streetFires){
  fire.visible=buildings[2].group.visible
  flicker(fire,t/1000)
 }
 if(inside?.fire)flicker(inside.fire,t/1000)
 if(pickupFilm){playPickup(dt);draw();requestAnimationFrame(frame);return}
 if(hurtTime>0){
  hurtTime=Math.max(0,hurtTime-dt)
  $('#damage-flash').style.opacity=hurtTime/.36
 }
 if(forgeFilm){playForge(dt);requestAnimationFrame(frame);return}
 if(lakeAction){playLakeAction(dt);draw();requestAnimationFrame(frame);return}
 if(parthScene){playParthScene(dt);draw();requestAnimationFrame(frame);return}
 if(playing&&inside?.tower){
  mapPanel.hidden=true
  updateBerryQuest()
  updateTower(dt)
  trackSightLine()
  draw();requestAnimationFrame(frame);return
 }
 if(snowmanScene>=0){playSnowmanScene(dt);draw();requestAnimationFrame(frame);return}
 if(snowmanStrike){playSnowmanStrike(dt);draw();requestAnimationFrame(frame);return}
 if(dojo.open){updateDojo(t);draw();requestAnimationFrame(frame);return}
 if(miloScene>=0){
  playMiloScene(dt)
  draw();requestAnimationFrame(frame);return
 }
 if(miloChoice.open){draw();requestAnimationFrame(frame);return}
 if(caveReveal){
  playCaveReveal(dt)
  draw();requestAnimationFrame(frame);return
 }
 if(!playing||inside)mapPanel.hidden=true
 if(!playing)heldAxe.visible=carriedBerry.visible=carriedDrill.visible=carriedRod.visible=false
 if(playing)updateVitals(dt)
 updateCaveEncounter(dt)
 if(caveReveal){
  playCaveReveal(dt)
  draw();requestAnimationFrame(frame);return
 }
 updateBerryQuest()
 if(cutsceneActive){
  cutsceneTimer+=dt
  const shots=[[-18,7,18,0,1,0],[-7,5,12,0,1,0],[0,4,10,0,1,0]]
  const shot=shots[cutsceneStep]
  cam.position.lerp(new T.Vector3(shot[0],shot[1],shot[2]),Math.min(1,dt*2.5))
  cam.lookAt(new T.Vector3(0,4,0))
  hero.visible=true;alvin.visible=true
  hero.position.lerp(new T.Vector3(-2,.04,7),Math.min(1,dt*1.5))
  alvin.position.lerp(new T.Vector3(2,.04,7),Math.min(1,dt*1.5))
  if(cutsceneTimer>6&&(cutsceneStep<arrivalLines.length-1||document.body.classList.contains('touch')))advanceArrival()
  draw();requestAnimationFrame(frame);return
 }
 hero.visible=shade.visible=playing
 alvin.visible=playing&&treeQuest!=='find-alvin'
 questMarker.visible=playing&&treeQuest==='find-tree'
 questMarker.position.y=3.3+sin(t*.004)*.25
 if(playing&&!inside&&(treeQuest==='tree-scene'||(treeQuest==='find-tree'&&hypot(x,z)<9))){
  saveTreeQuest('tree-scene')
  treeSceneTime=0
  playing=false
  keys={};jx=jz=jumpHeight=jumpVelocity=0
  $('nav').hidden=true
  document.body.classList.remove('gameplay')
  $('#tree-dialogue').hidden=false
  mapPanel.hidden=true
 }
 if(treeSceneTime>=0){
  questMarker.visible=false
  hero.visible=true
  playTreeScene(dt)
  draw();requestAnimationFrame(frame);return
 }
 if(playing){
 let down=(a,b)=>+(!!(keys[a]||keys[b]))
 rollCooldown=Math.max(0,rollCooldown-dt)
 if(!rollTime)yaw+=(down('KeyQ')-down('KeyE'))*dt*2.35
 let a=jx+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),b=jz+down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
 let speed=(keys.ShiftLeft||keys.ShiftRight||joy!=null?13:7)/Math.max(1,hypot(a,b))
 const response=1-Math.exp(-dt*(a||b?18:26))
 moveVelocity.x+=((cos(yaw)*a+sin(yaw)*b)*speed-moveVelocity.x)*response
 moveVelocity.y+=((cos(yaw)*b-sin(yaw)*a)*speed-moveVelocity.y)*response
 if(moveVelocity.lengthSq()<.002||rollTime)moveVelocity.set(0,0)
 let dx=moveVelocity.x*dt,dz=moveVelocity.y*dt
 if(rollTime>0){
  const step=Math.min(dt,rollTime)*rollSpeed
  dx=-sin(rollYaw)*step;dz=-cos(rollYaw)*step
  rollTime=Math.max(0,rollTime-dt)
 }
 let ox=x,oz=z
 if(free(x+dx,z))x+=dx
 if(free(x,z+dz))z+=dz
 if(jumpVelocity!==0||jumpHeight>0){
 jumpHeight+=jumpVelocity*dt-11*dt*dt
 jumpVelocity-=22*dt
 if(jumpHeight<=0)jumpHeight=jumpVelocity=0
 }
 follow(dt,hypot(x-ox,z-oz))
 if(inside){
  cam.position.set(x*.36+sin(yaw)*7,6.5,z*.35-.65+cos(yaw)*7)
  cam.lookAt(x*.36,.65,z*.35-.65)
 }
 const interactLabel=interactionLabel()
 interactButton.hidden=!interactLabel
 if(interactLabel&&interactButton.textContent!==interactLabel+' · F')interactButton.textContent=interactLabel+' · F'
 dialogueTime-=dt
 if(dialogueTime<=0)villagerLine.hidden=true
 const followDistance=3.4
 const followSide=2.05
 const followX=x+sin(facing)*followDistance+cos(facing)*followSide
 const followZ=z+cos(facing)*followDistance-sin(facing)*followSide
 const followTarget=new T.Vector3(followX,.04+jumpHeight,followZ)
 if(alvin.position.distanceTo(followTarget)>8)alvin.position.copy(followTarget)
 else alvin.position.lerp(followTarget,Math.min(1,dt*4))
 const turn=facing-alvin.rotation.y
 alvin.rotation.y+=Math.atan2(sin(turn),cos(turn))*Math.min(1,dt*5)
 for(const {leg,arm,side} of alvinLegs){
  const swing=side*.64*gait*sin(stride-.25)
  leg.rotation.x+=(swing-leg.rotation.x)*Math.min(1,dt*21)
  arm.rotation.x=-leg.rotation.x*.82
 }
 let place=hypot(x+70,z+44)<37?'Mirror Lake':hypot(x-95,z+56)<27?'Beacon Point':hypot(x,z)>134?'Snowdrift Shore':Math.abs(x)<30&&Math.abs(z)<46?'Bell Square':'Pine Woods'
 if($('aside').textContent!==place)$('aside').textContent=place
 if(inside)$('aside').textContent=villagerNames[inside.index]+'’s house'
 }else{
 for(const building of buildings){
 if(building===buildings[9]&&claraGone()){building.group.visible=false;continue}
 building.opacity=1
 building.group.visible=true
 for(const mesh of building.group.children){
 mesh.material.opacity=1
 mesh.material.transparent=false
 mesh.material.depthWrite=true
 }
 }
 cam.position.set(0,5,27);cam.lookAt(innerWidth>innerHeight?-9:-3,8,0)
 }
 if(hurtTime>0){
  const force=hurtTime/.36
  cam.position.x+=.105*force*sin(t*.094)
  cam.position.y+=.075*force*cos(t*.13)
 }
 snow.position.copy(cam.position)
 for(let i=1;i<flakes.length;i+=3){flakes[i]-=dt*(1+i%5*.31);if(flakes[i]<-30)flakes[i]+=60}
 geo.attributes.position.needsUpdate=true
 if(playing){trackSightLine();fadeBuildings(dt)}
 draw();drawMinimap();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

if(developerMode){
 const panel=document.createElement('details')
 panel.id='developer-stages'
 panel.innerHTML='<summary>Developer stages</summary>'
 for(const [label,stage,questStage='meet-mira',houseIndex] of [
  ['Arrival intro','intro'],['Before the tree','find-tree'],
  ['Gift cutscene','tree-scene'],['After Santa leaves','find-alvin'],
  ['After Mira’s berry quest','find-alvin','meet-ivar',0],
  ['After Adan’s rescue quest','find-alvin','done',1],
  ['After Milo’s quest','find-alvin','milo-done',2],
  ['After Master Ren’s dojo','find-alvin','dojo-done',3],
  ['After Otis’s snowman quest','find-alvin','snowman-done',4],
  ['After Graham’s snowman quest','find-alvin','snowmen-done',5],
  ['After Parth’s lighthouse quest','find-alvin','parth-done',6],
  ['After Neo’s fishing quest','find-alvin','neo-done',8],
  ['After Clara’s house falls','find-alvin','forge-hunt',8],
  ['After the Helper’s forge','find-alvin','forge-done',8],
  ['Finale · At the Christmas tree','find-alvin','forge-done','tree'],
  ['Chapter Two preview','find-alvin','forge-done','hell']
 ]){
  const button=document.createElement('button')
  button.textContent=label
  button.onclick=()=>{
   if(finale)closeFinale()
   panel.open=false
   treeSceneTime=-1
   gift.visible=santa.visible=false
   $('#tree-dialogue').hidden=true
   cutsceneActive=false
   cutscene.classList.remove('show')
   captureSparks.visible=false
   menu()
   treeQuest=stage==='intro'?'find-tree':stage
   berryProgress={
    stage:questStage,
    picked:questStage==='meet-mira'?[]:Array.from({length:10},(_,i)=>i),
    wolves:['done','milo-done','dojo-done',...snowmanFinishedStages].includes(questStage)?3:0,
    snowParts:snowmanFinishedStages.includes(questStage)?[0,1,2,3,4]:[],
    smashed:['snowmen-done',...parthQuestStages].includes(questStage)?townSnowmen.map(s=>s.index):[],
    forgeBits:questStage==='forge-hunt'?3:questStage==='forge-done'?31:0,
    lakeGear:['lake-drilled','neo-return','neo-done',...forgeStages].includes(questStage)?3:0
   }
   encounterStage=''
   nextSwing=0
   renderInventory()
   routeChanged=true
   if(stage==='intro')startArrivalCutscene()
   else{
    $('main').style.display='none'
    endArrivalCutscene()
    if(houseIndex==='tree'){x=0;z=8}
    else if(houseIndex==='hell')beginFinale(true)
    else if(houseIndex!==undefined){
     x=houses[houseIndex].x
     z=houses[houseIndex].z+6
    }
   }
  }
  panel.append(button)
 }
 document.body.append(panel)
}

