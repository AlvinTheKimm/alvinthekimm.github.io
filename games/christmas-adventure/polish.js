function itemArt(label){
 if(!label)return ''
 const art={
  Rimebrand:'<path fill="#9ceeff" d="M23 37L44 9l12-3-3 13-26 23z"/><path stroke="#fff" d="M28 36L51 12"/><path stroke="#af6546" stroke-width="7" d="M10 54l14-14"/><path fill="#ffc76a" d="M12 27l15 9 10 16-8-3-17-17z"/><circle fill="#e04f75" cx="24" cy="40" r="5"/>',
  'Ice drill':'<path stroke="#d2f7ff" stroke-width="5" d="M22 54L41 16"/><path stroke="#5cbbdf" stroke-width="6" d="M15 44l17 6-11-16 17 6-12-16 18 7"/><path stroke="#ffc272" stroke-width="6" d="M38 19l-8-5 5-7 16 8"/>',
  'Fishing rod':'<path stroke="#f9c276" stroke-width="4" d="M9 56Q28 10 51 8"/><path stroke="#cdefff" d="M51 8v34q0 12-8 5l-1-4"/><circle cx="24" cy="43" r="7" fill="#a9ddeb"/><path stroke="#ff745b" stroke-width="7" d="M51 30v6"/>',
  'Battle axe':'<path stroke="#cf8852" stroke-width="7" d="M12 54L45 9"/><path fill="#b9e6f3" d="M18 12Q38 24 49 15l8 24q-19 6-22-12L17 24z"/><path stroke="#fff" d="M43 36l11-2"/>',
  Berry:'<path fill="#edba84" d="M11 34L5 8l22 12h10L58 8l-6 29"/><ellipse fill="#ffe9c6" cx="32" cy="34" rx="23" ry="20"/><path stroke="#261e30" stroke-width="6" d="M21 32v1m22-1v1M30 39h4"/><path stroke="#dc7b78" stroke-width="5" d="M32 45v3"/>',
  Otis:'<circle fill="#e9b084" cx="32" cy="31" r="21"/><path fill="#eee4da" d="M11 32Q5 55 32 57q26-3 21-25L32 42z"/><path stroke="#302238" stroke-width="5" d="M22 26v1m20-1v1"/>',
  'Winterberry syrup':'<path fill="#bb4562" d="M22 16h20v8l8 6v23H14V30l8-6z"/><path stroke="#ecc588" stroke-width="7" d="M21 13h22"/><circle fill="#ffe4a3" cx="32" cy="39" r="9"/>'
 }
 const ornament=label.startsWith('Evil ornament ')?charmIcon(Number(label.split(' ').pop())-1):''
 const token='<path fill="#a0d8ee" d="M32 6L55 32 32 58 9 32z"/><path stroke="#fff" d="M32 18v28M19 32h26"/>'
 return '<svg viewBox="0 0 64 64" fill="none" stroke="#362537" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(art[label]||(label.startsWith('Evil')?ornament:token))+'</svg>'
}
let healClock=0
function updateVitals(dt){
 if(health<100){
  healClock+=dt
  if(healClock>=5){health+=20;healClock-=5;refreshHealth()}
 }else healClock=0
 const bar=$('#foe'),enemy=currentEnemy()
 bar.hidden=true
 if(!enemy?.visible||inside||enemyHealth<=0)return
 const pos=enemy.position.clone()
 pos.y+=enemy===ginger?1.65:2.1
 cam.updateMatrixWorld()
 pos.project(cam)
 if(Math.abs(pos.z)>1||Math.abs(pos.x)>.97||Math.abs(pos.y)>.95)return
 bar.hidden=false
 bar.style.left=(pos.x+1)*50+'%'
 bar.style.top=(1-pos.y)*50+'%'
 bar.firstElementChild.textContent=enemy===ginger?'Ginger':'Wolf '+(berryProgress.wolves+1)
 bar.lastElementChild.style.width=100*enemyHealth/(enemy===ginger?7:2)+'%'
}
function campfire(scene,x,y,z){
 const fire=new T.Group()
 scene.add(fire);fire.position.set(x,y,z)
 for(let i=0;i<17;i++){
  const p=part(fire,i<7?2:3,i%2?0xff762a:0xffdd76,0,0,0,1,1,1)
  p.material.emissive.copy(p.material.color)
 }
 return fire
}
function flicker(fire,t){
 fire.children.forEach((p,i)=>{
  const phase=t*5+i*2.4
  if(i<7){
   const h=.9+.32*Math.sin(phase)+.28*Math.cos(i)
   p.scale.set(.2,h,.23)
   p.position.set(.27*Math.sin(i*5),h*.45,.19*Math.cos(i*5))
   p.rotation.z=.28*Math.sin(phase)
  }else{
   const a=(t*.72+i*.37)%1
   p.position.set(.34*Math.sin(phase*.45),.65+a*1.85,.26*Math.cos(i))
   p.scale.setScalar(.05*(1-a))
  }
 })
}
function winterOutfit(npc,index){
 if(index===4||index===8)return
 const accent=[0xffc17a,0x427596,0x83caba,0x303145,0,0xcb626b,0x56a49c,0xe49654,0,0xe6a7be,0xb78152,0x588199][index]
 for(const side of [-1,1]){
  part(npc,3,0x412f35,side*.19,.13,.06,.16,.14,.24)
  part(npc,1,accent,side*.44,.98,.04,.14,.075,.14)
 }
 if(index===3)return
 part(npc,1,accent,0,1.48,0,.445,.16,.427)
 part(npc,0,accent,-.2,1.26,.4,.16,.42,.075).rotation.z=-.14
 for(let i=0;i<3;i++)part(npc,3,0xf4cb87,0,.67+i*.21,.4,.036,.036,.025)
 if([0,2,5,9,10,11].includes(index)){
  part(npc,3,accent,0,2.19,-.04,.395,.28,.37)
  part(npc,1,0xffebcf,0,2.1,-.04,.4,.13,.38)
  part(npc,3,0xffebcf,0,2.49,-.04,.117,.117,.117)
  for(const side of [-1,1])part(npc,3,0xd28b78,side*.18,1.81,.285,.055,.024,.021)
 }
}
let pickupFilm=null
function beginPickup(){
 const bit=inside?(inside.index===0?16:8):4
 const model=inside?inside.forgeProp:oldManOutside
 pickupFilm={bit,model,time:0,origin:model.position.clone(),size:model.scale.clone(),rotation:model.rotation.clone()}
 keys={};jx=jz=rollTime=0
 $('#tree-dialogue').hidden=false
}
function playPickup(dt){
 const shot=pickupFilm,{model,origin,bit}=shot
 const t=shot.time+=dt
 const close=T.MathUtils.smoothstep(t,0,2)
 const lift=T.MathUtils.smoothstep(t,1.7,3.6)
 const vanish=T.MathUtils.smoothstep(t,3.3,4.4)
 const caption=$('#tree-dialogue')
 if(bit===4)caption.textContent=t<2.6?'Otis: Five more minutes…':'Sydney: Good news, Otis. You can stay lying down.'
 if(bit===8)caption.textContent=t<2.6?'Sydney: Shhh, Berry. Adan’s right there.':'Berry gives one extremely loud bark.'
 if(bit===16)caption.textContent=t<2.6?'Sydney: Mira labeled this “For emergencies only.”':'Sydney: I think a meteor counts.'
 const target=origin.clone().lerp(hero.position,.42)
 cam.position.set(target.x+2.6-close*.8,target.y+2.5,target.z+4-close)
 cam.lookAt(target.x,target.y+.62,target.z)
 hero.rotation.y=Math.atan2(x-origin.x,z-origin.z)
 for(const {arm} of limbs)arm.rotation.x=1.35*lift*(1-vanish)
 model.position.copy(origin).lerp(hero.position,lift*.78)
 model.position.y+=lift*1.38
 if(bit===8)model.position.y+=.32*Math.abs(Math.sin(t*6))*(1-lift)
 if(bit===4)model.rotation.z=shot.rotation.z+.13*Math.sin(t*4)
 if(bit===16)model.rotation.y=t*2
 model.scale.copy(shot.size).multiplyScalar(1-vanish)
 if(t<5.2)return
 model.visible=false;model.scale.copy(shot.size);model.rotation.copy(shot.rotation);model.position.copy(origin)
 berryProgress.forgeBits|=bit
 pickupFilm=null;caption.hidden=true
 saveBerryProgress();renderInventory();routeChanged=true
}
