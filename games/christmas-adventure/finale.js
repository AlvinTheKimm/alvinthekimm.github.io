let finale=null,finaleSet=null
const guardianCharms=[
 ['Mira','Winterberry cluster',0xdc325a],['Adan Dang','Horned helm',0x4a91cd],
 ['Milo','Teddy bear',0xffaf51],['Master Ren','Black belt',0xeee7cd],
 ['Otis','Snowman',0x8adfff],['Graham','Cracked snowball',0x515da2],
 ['Parth Patel','Beacon tower',0xe26138],['Neo Phath','Silver trout',0x25b4ae],
 ['Santa’s Little Helper','Infernal horns',0x8a43bc],['Santa’s Little Helper','Rimebrand',0x33416a]
]
function atFinalTree(){
 return playing&&!inside&&treeQuest==='find-alvin'&&berryProgress.stage==='forge-done'&&hypot(x,z)<10.8
}
function ring(parent,radius,width,color){
 const mesh=new T.Mesh(new T.TorusGeometry(radius,width,8,64),new T.MeshBasicMaterial({color}))
 parent.add(mesh)
 return mesh
}
function charm(index){
 const group=new T.Group(),color=guardianCharms[index][2]
 const jewel=part(group,3,color,0,0,0,.51,.51,.42)
 jewel.material.emissive.set(color).multiplyScalar(.32)
 jewel.material.roughness=.24
 ring(group,.51,.028,0xffdc86)
 ring(group,.108,.025,0xffda79).position.y=.65
 part(group,1,0xfac45c,0,.51,0,.125,.14,.125)
 const mark=(k,c,x,y,w,h,a=0)=>{
  const m=part(group,k,c,x,y,.426,w,h,.055)
  m.rotation.z=a
  m.material.emissive.set(c).multiplyScalar(.26)
  return m
 }
 const ivory=0xfff4d4,dark=0x251b34
 switch(index){
  case 0:
   for(const side of [-1,1]){
    mark(3,0x79ec94,.11*side,.17,.15,.061,side*.5)
    mark(3,0x8b1138,.12*side,-.04,.107,.107)
   }
   mark(3,0xff9578,0,-.19,.1,.1);break
  case 1:
   mark(3,0xb5d9ef,0,-.06,.21,.2)
   for(const side of [-1,1])mark(2,ivory,.21*side,.1,.09,.32,-side*.6)
   mark(0,gold,0,-.1,.5,.08);break
  case 2:
   for(const side of [-1,1])mark(3,0x854128,.17*side,.15,.115,.115)
   mark(3,0xb56436,0,0,.22,.21)
   for(const side of [-1,1])mark(3,dark,.08*side,.045,.028,.034).position.z=.5
   mark(3,dark,0,-.08,.05,.04).position.z=.5;break
  case 3:
   mark(0,dark,0,.05,.67,.1)
   for(const side of [-1,1])mark(0,dark,side*.085,-.09,.075,.3,side*.65)
   mark(3,0xb11e36,0,.05,.074,.07).position.z=.5;break
  case 4:
   mark(3,ivory,0,-.13,.18,.17);mark(3,white,0,.1,.13,.13)
   mark(0,dark,0,.26,.22,.12);mark(0,dark,0,.21,.34,.05)
   mark(2,0xf98023,.055,.1,.04,.16,-1.6).position.z=.5;break
  case 5:
   mark(3,white,0,0,.285,.285)
   for(let i=-1;i<=1;i++)mark(0,dark,0,i*.16,.052,.22,i===0?-.56:.56).position.z=.5
   break
  case 6:
   mark(0,ivory,0,-.09,.18,.39);mark(2,dark,0,.25,.17,.16)
   mark(0,gold,0,.12,.23,.11);mark(0,0xdc4334,0,-.07,.2,.08).position.z=.5;break
  case 7:
   mark(3,ivory,.04,0,.22,.126);mark(2,ivory,-.21,0,.13,.19,-1.57)
   mark(3,dark,.15,.025,.028,.028).position.z=.5;break
  case 8:
   for(const side of [-1,1])mark(2,0xffba67,.16*side,.08,.105,.41,-side*.44)
   mark(3,dark,0,-.11,.18,.15);break
  case 9:
   mark(3,0x8dfaff,0,.08,.062,.27);mark(0,gold,0,-.13,.38,.062)
   mark(0,0xf19369,0,-.23,.065,.17);break
 }
 return group
}
function dreadSanta(){
 const king=new T.Group(),arms=[]
 const fur=0xd5d3e3,coat=0x71132e,armor=0x241c32,brass=0xb3824a
 const make=(...args)=>part(king,...args)
 make(2,coat,0,4.4,0,3.3,9,2.3)
 make(3,coat,0,6,0,2.69,2.78,1.9)
 make(1,armor,0,3.5,0,2.39,.68,1.7)
 make(0,brass,0,3.5,1.8,1.3,.92,.26)
 make(3,0xb71e32,0,3.5,2,.39,.34,.15)
 for(let i=0;i<11;i++){
  const a=(i-5)*.24
  make(3,brass,2.35*sin(a),3.52,1.73*cos(a),.085,.085,.09)
 }
 for(let i=0;i<4;i++)make(3,brass,0,4.3+i*.48,1.92,.13,.13,.14)
 make(3,0x85404a,0,9.05,.35,1.79,1.88,1.54)
 make(2,coat,0,11.88,0,2.02,4.35,1.72).rotation.z=-.24
 make(3,fur,.55,14,0,.45,.45,.45)
 for(let i=0;i<24;i++){
  const a=i*tau/24
  make(3,fur,1.81*sin(a),10.18+.13*cos(3*a),1.58*cos(a),.37,.39,.39)
  make(3,fur,3.15*sin(a),.35,2.15*cos(a),.53,.42,.45)
 }
 for(let i=-6;i<=6;i++){
  const f=i/6
  make(2,i%2?0xbab5cb:fur,f*1.42,7.06+f*f,.94+1.09*(1-f*f),.54,3.95-1.85*f*f,.61).rotation.z=PI+f*.25
 }
 for(const side of [-1,1]){
  for(let i=0;i<8;i++){
   const u=i/7
   make(3,brass,side*(.52+1.74*u),5.1+1.79*u*u,1.94-.91*u*u,.15,.11,.09)
   make(3,armor,side*(.48+1.78*u),4.85+1.72*u*u,1.89-.89*u*u,.15,.11,.09)
  }
  for(let i=0;i<5;i++)make(3,brass,side*(.48+i*.35),1.42+.2*i,1.95-.18*i,.12,.31,.12).rotation.z=side*.46
  make(3,armor,side*.71,9.3,1.65,.76,.49,.27).rotation.z=side*.33
  const eye=make(3,0xff2815,side*.69,9.25,1.91,.43,.163,.135)
  eye.rotation.z=side*.32;eye.material.emissive.setHex(0xff1300)
  make(3,0xffdd78,side*.68,9.26,2.045,.047,.13,.039)
  make(3,0x392332,side*.78,9.65,1.84,.96,.19,.22).rotation.z=side*.36
  make(3,fur,side*.67,8.43,2,.87,.26,.29).rotation.z=side*.31
  for(let j=0;j<6;j++){
   const a=j*.29
   make(2,j===2?brass:armor,side*(1.62+1.56*sin(a)),9.83+.31*j+.06*j*j,0,.6-j*.08,1.65-j*.13,.48-j*.06).rotation.z=-side*(1.23-a)
  }
  const arm=new T.Group();king.add(arm);arms.push(arm)
  arm.position.set(side*2.06,7.1,0)
  part(arm,1,coat,0,-1.82,0,1,3.85,1)
  part(arm,3,armor,0,0,0,1.42,1.02,1.44)
  for(let i=-1;i<=1;i++)part(arm,2,brass,i*.65,.92,.18,.27,1.18,.27).rotation.z=-i*.37
  for(let i=0;i<10;i++)part(arm,3,fur,sin(i*tau/10),-3.49,cos(i*tau/10),.4,.45,.4)
  part(arm,3,armor,0,-4.27,0,.86,.97,.79)
  for(let i=-2;i<=2;i++){
   part(arm,3,armor,i*.3,-5,.3,.19,.65,.28)
   part(arm,2,brass,i*.3,-5.59,.46,.15,.61,.15).rotation.x=2.78
  }
 }
 make(3,0x9d4c51,0,8.83,1.88,.44,.34,.41)
 make(3,0x240e20,0,8.09,2.42,.79,.28,.14)
 for(let i=-3;i<=3;i++)make(2,0xffefcd,i*.18,8.17,2.56,.085,.21,.09).rotation.x=PI
 king.position.set(0,0,5)
 return {king,arms}
}
function icySeal(){
 const seal=new T.Group()
 seal.position.set(0,.135,11)
 const disk=part(seal,1,0x100c25,0,0,0,2.85,.03,2.85)
 const glyph=new T.Group();seal.add(glyph)
 for(const r of [2.16,2.72,2.86])ring(glyph,r,.034,0xff364c).rotation.x=PI/2
 for(let j=0;j<5;j++){
  const angle=j*tau/5
  const ray=part(glyph,0,0xff344e,.66*sin(angle),.05,.66*cos(angle),4.1,.035,.066)
  ray.rotation.y=angle;ray.material.emissive.setHex(0xff1022)
 }
 for(let j=0;j<32;j++){
  const a=j*tau/32
  const rune=part(glyph,3,0xff6951,2.45*sin(a),.055,2.45*cos(a),.055,.04,j%2?.12:.22)
  rune.rotation.y=a+.32;rune.material.emissive.setHex(0xff4d38)
 }
 const iceShards=[]
 for(let i=0;i<30;i++){
  const a=tau*i/30
  const shard=part(seal,2,0x9efaff,2.87*sin(a),0,2.87*cos(a),.21,1,.25)
  shard.material.emissive.setHex(0x246eb3)
  iceShards.push(shard)
 }
 return {seal,glyph,disk,iceShards}
}

function frozenHell(){
 const realm=new T.Scene()
 realm.background=new T.Color(0x231333)
 realm.fog=new T.FogExp2(0x493958,.0068)
 realm.add(new T.HemisphereLight(0x9fddff,0x9a274b,1.75))
 const moonlight=new T.DirectionalLight(0x94ebff,2.45)
 moonlight.position.set(-40,30,12);realm.add(moonlight)
 const moon=new T.Mesh(new T.SphereGeometry(19,48,32),new T.MeshBasicMaterial({color:0xff786d,fog:false}))
 moon.position.set(-65,65,-153);realm.add(moon)
 const obsidian=0x221e38,glacier=0x72c5e3
 box(0x426681,0,-3,0,390,5,390)
 for(let i=0;i<100;i++){
  const a=i*2.4,r=98+25*sin(i*6.37),h=38+29*sin(i*3.18)
  put(2,0x343153,r*sin(a),0,r*cos(a),23,h*2,20)
  put(2,0x9bc9eb,r*sin(a),h*.76,r*cos(a),6,h*.52,5)
 }
 for(const side of [-1,1]){
  for(let i=0;i<50;i++){
   const z=i*2.8-66,x=side*(17+11*sin(i*.16)+Math.abs(24*sin(i*7.4)))
   const h=5+15*Math.abs(cos(i*3.8))
   put(2,i%3?glacier:0x405881,x,h*.32,z,3,h,4,-side*.27)
   put(2,0xbcecff,x+side*2,h*.21,z+1,1.5,h*.67,2,side*.21)
  }
  for(let i=0;i<11;i++){
   const z=38-i*6
   disc(obsidian,side*5.4,2,z,.73,7)
   put(2,glacier,side*5.4,6,z,1.13,3,1.13)
   ball(0xff5349,side*5.4,4.55,z+.75,.32,true)
   box(0xff3d58,side*(7+sin(i)),0,z,1.42,.08,7,0,true)
  }
  for(let i=0;i<5;i++){
   const x=side*(5+i*5.4),h=33-i*4
   disc(obsidian,x,h/2,-37,.115*h,h)
   put(2,0x1e1a32,x,h+5,-37,.14*h,14,.14*h)
   for(let j=0;j<4;j++)box(0xff4763,x,5+j*4,-37+.115*h,.42,2.7,.45,0,true)
   for(let j=-1;j<=1;j++)put(2,glacier,x+j*1.5,h-2,-34,.43,5,.45,PI)
  }
 }
 box(0x425171,0,.5,8,10,2,68)
 box(obsidian,0,9,-32,45,18,6)
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const x=side*(5+j*3.96)
   box(0x353451,x,9,-28,1.1,19,2.6)
   put(2,glacier,x,20,-28,1,5,1)
   for(let i=0;i<3;i++)box(0x9b294c,x+side*(1+i*.56),11,-28.88,.21,4.7,.25)
  }
  box(0x7697ad,side*2.34,13.8,-28.28,6.2,.67,1.42,-side*.68)
  for(let i=0;i<7;i++)put(2,glacier,side*(.5+i*.57),13.9-i*.44,-27.92,.24,2+sin(i),.26,PI)
 }
 for(let i=-12;i<=12;i++)box(0x383650,i*1.8,18.5,-30,1.17,2,2)
 box(0x0b0d21,0,6,-28.9,8,12,.48)
 for(let i=0;i<5;i++)box(0xff4655,(i-2)*1.17,6,-28.58,.12,12,.22,0,true)
 for(let i=0;i<50;i++)box(0x8ebbd4,0,1.55,40-i*1.31,9.9,.17,1.2)
 flush(realm)
 const dust=new Float32Array(3600)
 for(let i=0;i<dust.length;i+=3){
  dust[i]=sin(i*1.4)*64;dust[i+1]=(i*.732)%65;dust[i+2]=cos(i*8.33)*80
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(dust,3))
 const ash=new T.Points(geometry,new T.PointsMaterial({color:0xd1faff,size:.145,opacity:.78,transparent:true}))
 realm.add(ash)
 return {realm,ash}
}
function buildFinale(){
 const stage=new T.Group()
 const {king,arms}=dreadSanta()
 const portal=icySeal()
 const charms=guardianCharms.map((entry,i)=>{
  const object=charm(i)
  stage.add(object)
  const level=i<5?0:i<8?1:2
  const angle=[-1.22,-.62,0,.62,1.22,-.92,0,.92,-.46,.46][i]
  const radius=[5.03,4.12,3.13][level]
  const anchor=new T.Vector3(radius*sin(angle),2.36+level*3.9+.21*cos(i*4),radius*cos(angle))
  return {object,angle,anchor}
 })
 const glow=new T.PointLight(0xff183a,0,17)
 glow.position.set(0,2,10)
 stage.add(king,portal.seal,glow)
 world.add(stage)
 return {stage,king,arms,charms,glow,...portal,...frozenHell()}
}
function beginFinale(overview=false){
 if(finale)return
 if(!finaleSet)finaleSet=buildFinale()
 finale={time:overview?38:0,overview}
 finaleSet.stage.visible=!overview
 playing=false
 keys={};jx=jz=rollTime=jumpHeight=jumpVelocity=0
 if(document.pointerLockElement)document.exitPointerLock()
 document.body.classList.remove('gameplay')
 $('main').style.display='none'
 $('nav').hidden=mapPanel.hidden=true
 $('#tree-dialogue').hidden=false
 $('#tree-dialogue').textContent=''
 $('#tree-dialogue').style.visibility='hidden'
 $('#final-screen').hidden=false
 $('#chapter-end').hidden=true
 $('#blackout').style.opacity=overview?1:0
 hero.visible=!overview
 hero.position.set(0,.05,11);hero.scale.setScalar(1);hero.rotation.set(0,0,0)
 for(const {arm,leg} of limbs)arm.rotation.x=leg.rotation.x=0
 if(heldForgeSword)heldForgeSword.visible=false
 carriedDrill.visible=carriedRod.visible=heldAxe.visible=false
 questRoute.visible=destination.visible=shade.visible=alvin.visible=false
 for(const b of buildings)b.group.visible=b!==buildings[9]
}
function closeFinale(){
 if(!finale)return
 finale=null
 finaleSet.stage.visible=false
 $('#final-screen').hidden=$('#tree-dialogue').hidden=true
 $('#tree-dialogue').style.visibility=''
 hero.scale.setScalar(1);hero.rotation.set(0,0,0)
 hero.visible=false
 menu()
}
function playFinale(dt){
 const t=finale.time=Math.min(53,finale.time+dt)
 const ease=(a,b)=>T.MathUtils.smoothstep(t,a,b)
 const {king,arms,charms,seal,glyph,disk,iceShards,glow,realm,ash}=finaleSet
 const caption=$('#final-title')
 const title=(small,large,alpha)=>{
  if(caption.firstElementChild.textContent!==small)caption.firstElementChild.textContent=small
  if(caption.lastElementChild.textContent!==large)caption.lastElementChild.textContent=large
  caption.style.opacity=alpha
 }
 const fade=t<38?ease(34,37.7):1-ease(38.6,43)
 $('#blackout').style.opacity=fade
 if(t>=38){
  const progress=ease(38,53)
  cam.position.set(39-48*progress,38-28*progress,68-46*progress)
  cam.lookAt(0,13-4*progress,-32)
  ash.position.y=-(t-38)*.63
  renderer.render(realm,cam)
  title('CHAPTER TWO','Frozen Hell',ease(43,45)*(1-ease(49,51)))
  if(t>=51&&$('#chapter-end').hidden){
   if(unlocked<2){
    unlocked=2
    if(!developerMode)localStorage.winterbell=2
   }
   $('#chapter-end').hidden=false
   $('#chapter-end strong').textContent=finale.overview?'Frozen Hell':'Chapter One complete'
  }
  return
 }
 const moment=Math.min(9,Math.floor(t/1.55))
 const beat=t-moment*1.55
 const fly=T.MathUtils.smoothstep(beat,.12,1.05)
 const hand=new T.Vector3(.4,1.58,10.42)
 for(const [i,{object,anchor,angle}] of charms.entries()){
  object.visible=i<=moment
  object.position.copy(anchor)
  if(i===moment&&t<15.5){
   object.position.lerpVectors(hand,anchor,fly)
   object.position.y+=sin(fly*PI)*1.25
  }
  object.rotation.set(0,angle*(i===moment?fly:1),.075*sin(t*3+i))
 }
 const rise=ease(21,25.8),cast=ease(27,31),fall=ease(32,36.8)
 const summon=ease(18,21)
 const shake=(ease(17,19)*(1-ease(25,27))+.6*cast)*(1-fall)
 const heroArm=t<15.5?1.3+.94*sin(PI*fly):1.3*(1-ease(15.5,17))
 for(const {side,arm,leg} of limbs){
  arm.rotation.x=heroArm+fall*(2.4+.42*sin(10*t+side))
  leg.rotation.x=fall*side*.58*sin(9*t)
 }
 hero.position.y=.05+cast*.38-fall*2.75
 hero.rotation.z=.04*shake*sin(13*t)+fall*.28
 hero.rotation.y=fall*4.2
 king.visible=t>=21
 king.scale.setScalar(.04+rise*.96)
 king.rotation.x=.05+.21*ease(25,28)+.035*sin(t*2)
 king.position.y=.14+.15*sin(t*2)
 arms.forEach((arm,i)=>{
  const side=i?1:-1
  arm.rotation.z=side*(.34+rise*.85+.53*sin(t*2+i*.55)+cast*.48)
  arm.rotation.x=-.6-.36*cos(t*2+i)
 })
 seal.visible=t>=18
 seal.scale.setScalar(Math.max(.001,summon))
 glyph.rotation.y=t*.53+cast*3
 disk.material.emissive.setRGB(.01,.22*cast,.59*cast)
 glow.color.setHex(0xff183a).lerp(new T.Color(0x38dfff),cast)
 glow.intensity=summon*(48+sin(t*6)*11)
 iceShards.forEach((shard,i)=>{
  shard.scale.y=.01+cast*(1.35+.64*sin(i*5+t*2))
  shard.position.y=shard.scale.y*.4
  shard.visible=cast>0
 })
 const focus=new T.Vector3()
 if(t<15.5){
  const {object,angle}=charms[moment]
  cam.position.copy(object.position).add(new T.Vector3(2.45*sin(angle+.48),.47,2.45*cos(angle+.48)))
  focus.copy(object.position)
  const [guardian,name]=guardianCharms[moment]
  title(guardian,name,Math.min(1,beat*6,(1.55-beat)*5))
 }else if(t<21){
  const wide=ease(15.5,18.4),top=ease(18.4,21)
  cam.position.set(4+wide*4-7*top,5+wide*4+6*top,25-13*top)
  focus.set(0,8-7*top,1+10*top)
  title('BELL SQUARE','The tenth ornament',1-wide)
 }else if(t<31){
  const loom=ease(21,28)
  cam.position.set(8-5*loom,3.1-1.9*loom,20-4*loom)
  focus.set(0,1.4+rise*5.2,8)
  title('EVIL SANTA','“You called for me?”',ease(25,26)*(1-ease(29,30)))
 }else{
  const top=ease(31,34)
  cam.position.set(3*(1-top),1.2+top*10,16-4.8*top)
  focus.set(0,6.6*(1-top),8+3*top)
  title('','',0)
 }
 cam.position.x+=shake*.102*sin(t*51)
 cam.position.y+=shake*.072*cos(t*67)
 cam.lookAt(focus)
 sky.position.copy(cam.position)
 snow.position.copy(cam.position)
 renderer.render(world,cam)
}
