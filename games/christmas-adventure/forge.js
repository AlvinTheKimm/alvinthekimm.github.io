const forgeStages=['forge-hunt','forge-done']
const forgeNames=['Ice drill','Fishing rod','Otis','Berry','Winterberry syrup']
let forgeFilm=null,heldForgeSword
function claraGone(){return forgeStages.includes(berryProgress.stage)}
function forgeExterior(style,x,z){
 if(style===8){
  box(0x281e32,x,2.9,z+3.75,8.35,5.8,.38)
  box(0x120e1b,x,1.85,z+4,2.2,3.7,.2)
  for(const s of [-1,1]){
   for(const end of [-1,1]){
    const px=x+s*3.95,pz=z+end*3.5
    disc(0x332b42,px,3.9,pz,.85,7.8)
    put(2,0x170f22,px,9,pz,1,2.8,1)
    disc(0xad3655,px,6.9,pz,.88,.19)
   }
   for(let i=0;i<4;i++)put(2,0x75314e,x+s*(1.25+i*.57),4.7+i*.23,z+4,.26,1.25,.32,s*.35)
   put(3,0xff525f,x+s*1.75,3,z+4.12,.25,.58,.15,0,true)
  }
 }
 if(style===7){
  box(0x295762,x,4.65,z+4,6.9,1.2,.28)
  put(3,0x97dbce,x,4.68,z+4.25,1.18,.38,.15)
  put(2,0xf0aa71,x-1.2,4.68,z+4.26,.44,.7,.13,-Math.PI/2)
  ball(0x153a43,x+.68,4.78,z+4.39,.08)
  for(let i=0;i<7;i++){
   box(0xc99d69,x-3.6+i*.33,2.6,z+3.98,.045,2,.05,.16)
   box(0xbda77e,x-2.65,1.65+i*.29,z+4,2.1,.045,.05,-.13)
  }
  for(let i=0;i<3;i++){
   disc(0x38656b,x+3.1, .42+i*.76,z+4.2,.7,.69)
   disc(0xdf9064,x+3.1,.45+i*.76,z+4.2,.72,.12)
  }
 }
}
function forgeSword(parent){
 const sword=new T.Group();parent.add(sword)
 const metal=(k,c,x,y,w,h,d)=>part(sword,k,c,x,y,0,w,h,d)
 metal(1,0x352236,0,.08,.075,.54,.075)
 for(let i=0;i<5;i++)metal(1,0xbda566,0,-.11+i*.077,.08,.022,.08)
 metal(3,0xdb5366,0,-.24,.13,.13,.13)
 metal(0,0xddd1ab,0,1.06,.24,1.46,.075)
 metal(2,0xdaeeee,0,1.94,.145,.37,.065)
 for(const s of [-1,1]){
  metal(3,0x41375a,s*.09,1.05,.065,.72,.062)
  metal(3,0xbfa06c,s*.24,.39,.3,.08,.09).rotation.z=s*.38
  metal(2,0xe4b884,s*.42,.52,.08,.29,.075).rotation.z=-s*.35
 }
 for(let i=0;i<5;i++)part(sword,3,0x8bfafa,0,.65+i*.21,.055,.047,.085,.022)
 metal(3,0xb44670,0,.39,.14,.17,.11)
 return sword
}
function helperRoom(index,scene,npc){
 if(index===7){
  for(let i=0;i<4;i++){
   part(scene,1,0xaf8250,-5.4+i*.39,1.7,-4.4,.036,3.2,.036).rotation.z=-.14
   part(scene,3,0xe69b62,-5.4+i*.39,1,-4.28,.11,.14,.07)
  }
  for(let i=0;i<3;i++){
   part(scene,3,0x69a5a0,-3+i*2.6,3.6,-4.65,.65,.25,.12)
   part(scene,2,0xb2cfac,-3.68+i*2.6,3.6,-4.65,.27,.45,.1).rotation.z=-Math.PI/2
  }
 }
 if(index===8){
  scene.background=new T.Color(0x211327)
  part(scene,0,0x32283e,0,2.5,-4.55,11.9,5,.22)
  for(const s of [-1,1]){
   part(scene,0,0x322438,s*5.8,2.5,0,.28,5,10)
   for(let j=0;j<4;j++){
    const xx=s*(1.3+j*1.25)
    part(scene,0,0x502d43,xx,2.3,-4.36,.28,4.6,.3)
    part(scene,3,0xef586b,xx,2.7,-4.13,.12,.4,.09)
   }
  }
  part(scene,1,0x29202e,-.8,.49,-1.1,.69,.98,.69)
  part(scene,1,0x57344e,-.8,1,-1.1,1.04,.23,1.04)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   part(scene,3,0xff9272,-.8+.86*Math.cos(a),1.14,-1.1+.86*Math.sin(a),.06,.04,.12).rotation.y=-a
  }
  npc.clear()
  part(npc,2,0x17131f,0,.85,0,.65,1.7,.51)
  part(npc,3,0x282130,0,1.54,0,.55,.64,.42)
  part(npc,3,0x201923,0,2.28,0,.42,.48,.37)
  for(const s of [-1,1]){
   for(let i=0;i<3;i++)part(npc,2,i===2?0x977b89:0x493b4b,s*(.29+i*.12),2.65+i*.2,-i*.055,.16-i*.036,.48-i*.07,.15-i*.03).rotation.z=-s*(.8-i*.45)
   part(npc,3,0xff714c,s*.166,2.32,.34,.103,.04,.045).rotation.z=s*.26
   part(npc,3,0x403344,s*.51,1.81,0,.28,.24,.29)
   const arm=new T.Group();npc.add(arm);arm.position.set(s*.61,1.78,.08)
   arm.name=s===1?'castingArm':'leftArm'
   part(arm,3,0x201b27,s*.03,-.36,.04,.18,.42,.2)
   for(let i=0;i<3;i++)part(arm,2,0xafa0a7,s*(-.06+i*.074),-.74,.11,.036,.24,.044).rotation.z=Math.PI
   part(npc,2,0xd4c4b9,s*.15,2.04,.31,.044,.18,.045).rotation.z=Math.PI
  }
  inside.helper=npc
  npc.visible=berryProgress.stage!=='forge-done'
 }
 if(berryProgress.stage==='forge-hunt'&&[0,1].includes(index)){
  const bit=index===0?16:8
  if(!(berryProgress.forgeBits&bit)){
   const prop=index===1?carriedBerry.clone():new T.Group()
   if(index===0){
    part(prop,1,0x983f53,0,.32,0,.23,.63,.23)
    part(prop,1,0xdebd86,0,.34,0,.239,.21,.239)
    part(prop,1,0xb88a5b,0,.68,0,.19,.1,.19)
   }
   scene.add(prop);prop.visible=true;prop.position.set(-3,index===0?.95:0,-1)
   prop.scale.setScalar(1);inside.forgeProp=prop
  }
 }
}
function forgePrompt(){
 const stage=berryProgress.stage
 if(inside?.index===8&&hypot(x-1.5,z+2.2)<2.1)
  return stage==='neo-done'?'Speak to Santa’s Little Helper':stage==='forge-hunt'?((berryProgress.forgeBits&31)===31?'Forge the sword':'Review the recipe'):''
 if(stage!=='forge-hunt')return ''
 if(inside?.forgeProp?.visible&&hypot(x+3,z+1)<1.9)return inside.index===0?'Take the winterberry syrup':'Pick up Berry'
 if(!inside&&!(berryProgress.forgeBits&4)&&hypot(x-oldManOutside.position.x,z-oldManOutside.position.z)<2.3)return 'Pick up Otis'
 return ''
}
function forgeTask(){
 return 'Forge recipe · '+forgeNames.map((name,i)=>((berryProgress.forgeBits&(1<<i))?'✓ ':'□ ')+name).join(' · ')
}
function forgeInteract(){
 const prompt=forgePrompt()
 if(!prompt)return false
 if(inside?.index===8){
  if(prompt==='Review the recipe'){villagerLine.textContent=forgeTask();villagerLine.hidden=false;dialogueTime=6;return true}
  const group=new T.Group();inside.scene.add(group)
  forgeFilm={time:0,kind:berryProgress.stage==='neo-done'?'meteor':'gift',group}
  keys={};jx=jz=0
  if(forgeFilm.kind==='meteor'){
   const fx=new T.Group();world.add(fx);forgeFilm.fx=fx
   part(fx,3,0x582e40,0,0,0,1.7,1.9,1.6)
   for(let i=0;i<9;i++)part(fx,2,i%2?0xff8847:0xffcf6b,Math.sin(i)*.8,1+i*.29,Math.cos(i)*.7,.65,2.4,.63)
   fx.visible=false
   forgeFilm.shards=new T.Group();world.add(forgeFilm.shards)
   for(let i=0;i<24;i++)part(forgeFilm.shards,3,i%3?0x79424a:0xffbc68,0,0,0,.33,.43,.25)
   forgeFilm.shards.visible=false
  }else{
   const objects=[lakeDrill.clone(),lakeRod.clone(),makeOtis(),carriedBerry.clone(),new T.Group()]
   part(objects[4],1,0x994355,0,.2,0,.23,.44,.23)
   objects.forEach(o=>{group.add(o);o.visible=false;o.scale.setScalar(.48)})
   forgeFilm.objects=objects
   forgeFilm.blade=forgeSword(group)
   forgeFilm.blade.visible=false
   forgeFilm.rewards=[charm(8),charm(9)]
   group.add(...forgeFilm.rewards)
   forgeMagic(forgeFilm)
  }
 }else{
  beginPickup()
 }
 return true
}
function playForge(dt){
 const film=forgeFilm,t=film.time+=dt,room=inside,clara=houses[9]
 const meteor=film.kind==='meteor',outside=meteor&&t>=3&&t<9
 const caption=$('#tree-dialogue');caption.hidden=false
 room.helper.rotation.z=.035*Math.sin(t*4)
 room.helper.getObjectByName('castingArm').rotation.x=meteor?-2.5*Math.min(1,t/1.7,Math.max(0,(10-t)/2)):-1.3*Math.max(0,Math.sin(t*4))*Number(t<4)
 if(outside){
  cam.position.set(clara.x+12,8,clara.z+17);cam.lookAt(clara.x,3,clara.z)
  const fall=Math.max(0,1-(t-3)/2.5)
  film.fx.visible=true;film.fx.position.set(clara.x+fall*9,2+fall*17,clara.z)
  film.fx.scale.setScalar(t<5.5?1:Math.max(.01,4*(1-(t-5.5)/2)))
  buildings[9].group.visible=t<5.5
  const age=t-5.5,shards=film.shards
  shards.visible=age>=0&&age<3
  shards.position.set(clara.x,0,clara.z)
  shards.children.forEach((piece,i)=>{
   const a=i*2.4,dist=age*(2+i%5)
   piece.position.set(Math.sin(a)*dist,Math.max(.16,3+age*(3+i%4)-age*age*3.7),Math.cos(a)*dist)
   piece.rotation.set(age*i,.4*i,age*3)
  })
 }else{
  cam.position.set(2.7,2.7,3.4);cam.lookAt(.12,1.5,-1.5)
  if(film.fx)film.fx.visible=false
 }
 if(meteor){
  caption.textContent=t<3?'The Helper raises his claws. A coal-red star answers.':t<9?'A meteor streaks toward Clara’s roof.':t<14?'Sydney: NOOOO CLARA, how am I going to get the last ornament now!':t<20?'Helper: Clara never had it. I kept both. I want Santa defeated, too.':'Helper: My forge can make the Rimebrand. Bring an ice drill, a fishing rod, a fat man, a fluffy animal, and winterberry syrup.'
 }else{
  film.objects.forEach((obj,i)=>{
   const p=Math.max(0,Math.min(1,(t-.4-i*.65)/1.15))
   obj.visible=p>0&&p<1;obj.position.set(1.4-2.2*p,1.3+2.4*Math.sin(Math.PI*p),-2.1+p)
   obj.rotation.z=p*3
  })
  film.animate(t)
  caption.textContent=t<4.5?'One by one, the five offerings vanish into the sigil.':t<9?'Helper: Rimebrand is yours, Sydney. Take the last two ornaments.':'Helper: If Santa hears this forge, he’ll come for me. I’m slipping into another realm.'
 }
 renderer.render(outside?world:room.scene,cam)
 if(t<(meteor?28:15.5))return
 room.scene.remove(film.group)
 if(film.fx)world.remove(film.fx)
 if(film.shards)world.remove(film.shards)
 if(film.gate)room.scene.remove(film.gate)
 berryProgress.stage=meteor?'forge-hunt':'forge-done'
 if(meteor)berryProgress.forgeBits=berryProgress.lakeGear&3
 else{room.helper.visible=false;selectedSlot=4}
 forgeFilm=null;caption.hidden=true
 saveBerryProgress();renderInventory();routeChanged=true
}
