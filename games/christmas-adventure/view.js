// The camera cutaway is evaluated per fragment. Orthographic map passes always
// draw complete silhouettes, even when the chase camera is inside a roof.
const sightLine={value:new THREE.Vector4()}
const moveVelocity=new THREE.Vector2()
let gait=0,crater
function fadeBuildings(dt){
 const vx=cam.position.x-x,vz=cam.position.z-z
 const span=Math.max(.001,vx*vx+vz*vz)
 for(const building of buildings){
  const {group,radius}=building
  const dx=building.x-x,dz=building.z-z
  const along=T.MathUtils.clamp((dx*vx+dz*vz)/span,0,1)
  const gap=hypot(dx-along*vx,dz-along*vz)
  const target=inside?1:T.MathUtils.smoothstep(gap,radius-1.1,radius+1.45)
  const rate=target<building.opacity?8:4.5
  building.opacity+=(target-building.opacity)*(1-Math.exp(-dt*rate))
  if(Math.abs(target-building.opacity)<.002)building.opacity=target
  group.visible=building.opacity>.009&&!(building===buildings[9]&&claraGone())
  for(const mesh of group.children){
   mesh.material.opacity=building.opacity
   mesh.material.transparent=building.opacity<1
   mesh.material.depthWrite=building.opacity===1
  }
 }
}
function softenObstruction(mesh,cover={value:1}){
 if(!mesh.isMesh||!mesh.material||mesh.material.isShaderMaterial)return
 mesh.material.onBeforeCompile=shader=>{
  shader.uniforms.sightLine=sightLine
  shader.uniforms.cover=cover
  shader.uniforms.cutawayRadius={value:new THREE.Vector2(1.28,2.75)}
  shader.vertexShader='varying vec3 viewPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\n viewPoint=mvPosition.xyz; if(projectionMatrix[2][3]==0.0) viewPoint.z=-10000.0;')
  shader.fragmentShader='varying vec3 viewPoint; uniform vec4 sightLine; uniform float cover; uniform vec2 cutawayRadius;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   float depth=-viewPoint.z;
   if(cover>0.0 && sightLine.w>0.0 && depth<sightLine.z && depth>0.0){
    vec2 offset=(viewPoint.xy/depth-sightLine.xy)*sightLine.z;
    float radius=length(offset*vec2(0.82,0.67));
    float hole=(1.0-smoothstep(cutawayRadius.x,cutawayRadius.y,radius))*smoothstep(0.0,0.4,sightLine.z-depth);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(hole>grain)discard;
   }`)
 }
}
function trackSightLine(){
 cam.updateMatrixWorld()

 const focus=hero.position.clone()
 focus.y+=1.08
 focus.applyMatrix4(cam.matrixWorldInverse)
 const depth=Math.max(.1,-focus.z)
 sightLine.value.set(focus.x/depth,focus.y/depth,depth,1)
}
function buildCrater(){
 const root=new T.Group(),fires=[],smoke=[]
 root.position.set(houses[9].x,0,houses[9].z)
 world.add(root)
 part(root,1,0x42313a,0,.045,0,4.1,.08,3.81)
 for(let i=0;i<5;i++)part(root,1,[0x6f443d,0x503537,0x392429,0x291f25,0x181b22][i],0,.095+i*.01,0,3.35-i*.56,.03,3.22-i*.54)
 for(let i=0;i<35;i++){
  const a=i*tau/35,r=3.48+.25*cos(i*7)
  const stone=part(root,3,i%3?0x513e43:0x75605a,r*cos(a),.14,r*sin(a),.76,.32+.23*sin(i*4),.54)
  stone.rotation.y=-a
  if(i%5===0){
   const fire=campfire(root,r*cos(a),.27,r*sin(a))
   fire.scale.setScalar(.63+.23*cos(i));fires.push(fire)
   const beam=part(root,0,0x31242b,2.65*cos(a),.32,2.65*sin(a),1.93,.25,.34)
   beam.rotation.set(.28,-a,.18)
  }
  const ash=part(root,3,0x534a59,0,0,0,1,1,1)
  ash.material.transparent=true;ash.material.depthWrite=false
  smoke.push(ash)
  const coal=part(root,3,0xf96026,2.4*cos(a),.19,2.4*sin(a),.12,.06,.16)
  coal.material.emissive.setHex(0xb72b08)
 }
 const light=new T.PointLight(0xff6127,14,8)
 light.position.set(0,1.2,0);root.add(light)
 return {root,fires,smoke,light}
}
function updateCrater(t){
 const burning=claraGone()||(forgeFilm?.kind==='meteor'&&forgeFilm.time>=5.5)
 if(!crater&&burning)crater=buildCrater()
 if(!crater)return
 crater.root.visible=burning
 if(!burning)return
 crater.light.intensity=17+4*sin(t*7)
 crater.fires.forEach((fire,i)=>flicker(fire,t+i))
 crater.smoke.forEach((p,i)=>{
  const phase=(t*.26+i*.31)%1,a=i*tau/7
  p.position.set(3.4*cos(a)+phase*1.25,.77+phase*3.7,3.4*sin(a)+.2*sin(t+i))
  p.scale.setScalar(.13+phase*.59)
  p.material.opacity=.29*sin(phase*PI)
 })
}
function detailHelper(npc){
 const armor=0x211827,bronze=0xaa6650
 const wings=[]
 const gem=(parent,x,y,z,w,h)=>{
  const m=part(parent,3,0xff572d,x,y,z,w,h,.033)
  m.material.emissive.setHex(0xff2711)
  return m
 }
 for(const s of [-1,1]){
  const wing=new T.Group()
  wing.position.set(s*.31,1.85,-.24);npc.add(wing);wings.push(wing)
  const outline=new T.Shape()
  outline.moveTo(0,0);outline.lineTo(.72,.88);outline.lineTo(1.48,1.13)
  outline.quadraticCurveTo(1.12,.52,1.62,-.55)
  outline.quadraticCurveTo(1.03,-.18,.96,-.88)
  outline.quadraticCurveTo(.7,-.4,.38,-.94);outline.lineTo(0,0)
  const web=new T.Mesh(new T.ShapeGeometry(outline),new T.MeshStandardMaterial({color:0x631d36,side:T.DoubleSide,roughness:.68}))
  wing.add(web);wing.scale.x=s
  for(const [x1,y1,x2,y2] of [[0,0,.72,.88],[.72,.88,1.48,1.13],[1.48,1.13,1.62,-.55],[.72,.88,.96,-.88],[.72,.88,.38,-.94]]){
   const bone=part(wing,1,armor,(x1+x2)/2,(y1+y2)/2,.03,.054,hypot(x2-x1,y2-y1),.054)
   bone.rotation.z=-Math.atan2(x2-x1,y2-y1)
  }
  part(wing,2,bronze,1.49,1.14,0,.095,.48,.09).rotation.z=-.97
  for(let i=0;i<5;i++){
   const a=i*.4
   part(npc,2,i===2?bronze:0x332337,s*(.34+.47*sin(a)),2.52+.18*i,-.09,.144-i*.022,.44,.135-i*.018).rotation.z=s*(a-1)
   part(npc,3,0x513342,s*(.19+i*.036),1.66-.124*i,.355-i*.015,.23,.049,.075).rotation.z=s*.38
  }
  for(let i=0;i<3;i++){
   part(npc,2,bronze,s*(.5+i*.093),2.055-i*.051,.04,.065,.36,.061).rotation.z=-s*(.22+i*.4)
   part(npc,2,0xf8d8bb,s*(.04+i*.065),2.082,.343,.029,.075+i*.023,.025).rotation.x=PI
  }
  part(npc,3,0x0c0813,s*.172,2.34,.341,.16,.085,.055).rotation.z=s*.34
  gem(npc,s*.165,2.329,.397,.108,.033).rotation.z=s*.34
  part(npc,3,0xffefac,s*.166,2.329,.433,.012,.035,.009)
  part(npc,3,0x54303b,s*.18,2.43,.348,.208,.042,.081).rotation.z=s*.36
  part(npc,3,0x452c3e,s*.225,2.202,.306,.136,.046,.068).rotation.z=s*.47
 }
 part(npc,3,armor,0,1.66,.403,.157,.225,.09)
 const heart=gem(npc,0,1.66,.503,.069,.133)
 gem(npc,0,2.57,.305,.04,.107)
 const glow=new T.PointLight(0xff3e23,1.7,3)
 glow.position.set(0,2,.77);npc.add(glow)
 inside.animateHelper=t=>{
  wings.forEach((wing,i)=>wing.rotation.y=(i?1:-1)*(.48+.22*sin(t*1.8)))
  heart.scale.y=.13+.022*sin(t*4)
  glow.intensity=1.72+.38*sin(t*4)
  npc.position.y=.045+.044*sin(2*t)
 }
}
function charmIcon(index){
 const color='#'+guardianCharms[index][2].toString(16).padStart(6,'0')
 const motifs=[
  '<path d="M30 29q-15-1-12-8 12-1 12 8m3 0q1-10 12-8 0 7-12 8" fill="#90df7e"/><circle cx="25" cy="35" r="5"/><circle cx="38" cy="35" r="5"/><circle cx="32" cy="45" r="5"/>',
  '<path d="M22 41Q22 18 42 34L46 27 48 21Q52 35 43 41ZM22 36Q14 31 16 22L23 30"/>',
  '<circle cx="22" cy="28" r="6"/><circle cx="42" cy="28" r="6"/><circle cx="32" cy="37" r="12"/><path stroke="#462733" d="M27 34h1m8 0h1m-6 6h2"/>',
  '<path fill="#332238" d="M17 32h30v5H35l6 9-5 2-4-9-4 9-5-2 6-9H17Z"/>',
  '<circle cx="32" cy="41" r="9"/><circle cx="32" cy="29" r="6"/><path fill="#352640" d="M25 24h14v2H25zm3-5h8v5h-8z"/>',
  '<circle cx="32" cy="35" r="13"/><path d="M31 22l4 9-6 7 5 10" fill="none" stroke="#352640"/>',
  '<path d="M25 48l3-19h8l3 19ZM23 27l9-8 9 8z"/><path stroke="#cc5350" d="M27 37h10"/>',
  '<path d="M24 35Q33 21 47 35 35 49 24 35L17 42V28Z"/><circle cx="39" cy="34" r="1.6" fill="#18273a"/>',
  '<path d="M31 46Q14 37 19 22L30 34H34L45 22Q49 37 31 46Z"/>',
  '<path d="M30 38V24l2-5 3 5v14h7v4h-8v7h-4v-7h-8v-4Z"/>'
 ]
 return '<g stroke="#311c34" stroke-width="2"><path stroke="#ffda87" d="M28 16V9q4-8 8 0v7"/><circle cx="32" cy="35" r="21" fill="'+color+'" stroke="#eac489"/><g fill="#fff1c5" stroke-width="1.5">'+motifs[index]+'</g></g>'
}
