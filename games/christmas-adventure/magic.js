let previewHell=false
function chapterBackdrop(t){
 if(!finaleSet)finaleSet=buildFinale()
 finaleSet.stage.visible=false
 finaleSet.ash.position.y=-4+sin(t*.00032)*3
 cam.position.set(14+sin(t*.00021)*7,17,44)
 cam.lookAt(-22,12,-28)
 renderer.render(finaleSet.realm,cam)
}
function forgeMagic(film){
 const gate=new T.Group()
 inside.scene.add(gate)
 gate.position.set(1.5,1.75,-2.96)
 film.gate=gate
 const vortex=new T.Mesh(new T.CircleGeometry(1,96),new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float clock;
  void main(){
   float r=length(v),a=atan(v.y,v.x);
   float spiral=a*5.+15.*log(.12+r)-clock*4.;
   float ripple=sin(spiral+.7*sin(3.*a-clock)+.4*cos(12.*r+clock));
   float edge=pow(r,5.);
   vec3 col=mix(vec3(.026,.01,.09),vec3(.39,.07,.65),r*r);
   col+=vec3(.35,.13,.52)*pow(.5+.5*ripple,5.)*r;
   col+=vec3(.44,.72,1.)*edge*(.8+.2*sin(13.*a+clock*3.));
   gl_FragColor=vec4(col,1.);
  }`
 }))
 gate.add(vortex)
 const halo=new T.Group();gate.add(halo)
 for(const r of [1,1.08,1.27])ring(halo,r,.013,r===1?0xc2ffff:0xc190ff)
 for(let i=0;i<36;i++){
  const a=i*tau/36
  const glyph=part(halo,3,i%3?0xb979ff:0xa2faff,1.17*cos(a),1.17*sin(a),.03,.045,i%3?.025:.095,.045)
  glyph.rotation.z=a+PI/2
  glyph.material.emissive.copy(glyph.material.color)
 }
 const magic=new T.Group();film.group.add(magic)
 magic.position.set(-.8,1.22,-1.1)
 const runes=new T.Group();magic.add(runes)
 runes.rotation.x=-PI/2
 for(const r of [.62,.91])ring(runes,r,.019,0x79edff)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  const rune=part(runes,0,0x72faff,.4*cos(a),.4*sin(a),0,.025,1.42,.025)
  rune.rotation.z=a;rune.material.emissive.setHex(0x75eeff)
 }
 const light=new T.PointLight(0x67eeff,0,6)
 magic.add(light);light.position.y=.78
 const sparks=[]
 for(let i=0;i<56;i++){
  const p=part(magic,3,i%3?0x87faff:0xffab64,0,0,0,.023,.057,.023)
  p.material.emissive.copy(p.material.color);sparks.push(p)
 }
 film.animate=t=>{
  const ease=(a,b)=>T.MathUtils.smoothstep(t,a,b)
  const charge=ease(0,4.5),birth=ease(4.35,6.65),gift=ease(8.3,10.2)
  const open=ease(10,12.5)*(1-ease(14.5,15.5)),exit=ease(12.6,14.7)
  const sword=film.blade
  sword.visible=t>4.35&&t<10.2
  sword.scale.setScalar(Math.max(.001,birth*(1-gift)))
  sword.rotation.set(0,PI*2*birth+.4+.23*sin(t*2),-.14*sin(PI*birth))
  sword.position.set(-.8+gift*.91,1.22+.36*birth+.075*sin(t*3),-1.1+gift*1.45)
  film.rewards.forEach((o,i)=>{
   o.visible=t>6&&gift<1
   const a=t*2+i*PI
   o.position.set(-.8+.92*cos(a),2.15+.19*sin(a*2),-1.1+.66*sin(a))
   o.scale.setScalar(.42*ease(6,7.2)*(1-gift))
  })
  runes.rotation.z=t*(1+charge)
  magic.scale.setScalar(Math.max(.001,(.3+.7*charge)*(1-gift)))
  light.intensity=charge*(6+19*Math.exp(-Math.pow((t-5.3)*2,2)))*(1-gift)+open*5
  sparks.forEach((p,i)=>{
   const f=(t*.76+i*.137)%1,a=i*2.4+t*4+f*3
   p.position.set((1-f)*cos(a),f*(1+birth*1.7),(1-f)*sin(a))
   p.scale.setScalar(.034*sin(PI*f))
  })
  vortex.material.uniforms.clock.value=t
  halo.rotation.z=t*.61
  gate.visible=open>0
  gate.scale.set(1.34*open,1.76*open,open)
  const helper=inside.helper
  helper.position.z=-2.2-.98*exit
  helper.scale.setScalar(1-.56*exit)
  helper.rotation.y=exit*PI
  helper.getObjectByName('leftArm').rotation.x=-1.85*charge*(1-gift)
  const zoom=ease(3.5,6.2)*(1-ease(8.1,10.3))
  cam.position.set(2.7-2.86*zoom-.9*open,2.7-.53*zoom,3.4-1.84*zoom-.7*open)
  cam.lookAt(.12-.92*zoom+1.32*open,1.5+.77*zoom+.21*open,-1.5)
 }
}
