import * as T from 'three'
const $=id=>document.getElementById(id)
const sdk=window.PokiSDK
const ready=Promise.resolve().then(()=>sdk?.init()).catch(()=>{})
const renderer=new T.WebGLRenderer({antialias:true}), canvas=renderer.domElement
document.body.append(canvas)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.05,500)
scene.background=new T.Color(0x82daff)
scene.fog=new T.FogExp2(0xbdeeff,.014)
scene.add(new T.HemisphereLight(0xfffaff,0xffe6ec,1.8))
const sun=new T.DirectionalLight(0xfff1d0,2.1)
sun.position.set(-5,9,4);scene.add(sun)
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.fov=camera.aspect<.8?Math.max(68,2*Math.atan(.271/camera.aspect)*180/Math.PI):54
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(2400000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight)
}
resize();window.onresize=resize
const cube=new T.BoxGeometry(), ball=new T.IcosahedronGeometry(.5,1), tube=new T.CylinderGeometry(.5,.5,1,12),cone=new T.ConeGeometry(.5,1,8)
const lit=new T.MeshLambertMaterial({flatShading:true}), shade=new T.MeshBasicMaterial({transparent:true,opacity:.2,depthWrite:false})
const batches=new Map(), objects=[], dummy=new T.Object3D()
let owner,seed=129
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)]
function shape(g,c,x,y,z,w,h,d,ry=0){
 const key=buildingActor?'actors':'blocks'
 if(!batches.has(key))batches.set(key,new Map())
 const batch=batches.get(key)
 if(!batch.has(g))batch.set(g,[])
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,0);dummy.updateMatrix()
 const part={matrix:dummy.matrix.clone(),c}
 batch.get(g).push(part)
 owner?.parts.push(part)
}
const box=(...a)=>shape(cube,...a), orb=(...a)=>shape(ball,...a), cyl=(...a)=>shape(tube,...a)
const disc=new T.CylinderGeometry(.5,.5,1,16)
function shadow(x,z,w,d){shape(disc,0x231e50,x,.064,z,w,.005,d)}
const white=0xfff9df,ink=0x293456,glass=0x39749c,red=0xff393c,gold=0xffbb19
function item(x,z,r,need,gain,height,kind){
 owner={x,z,r,need,gain,height,kind,parts:[],hidden:false}
 objects.push(owner);shadow(x+.12*r,z-.1*r,2.6*r,2*r)
}
function house(x,z){
 const h=pick([5,7,9,12,16]),color=pick([0xff985b,0x49caca,0xff8087,0x9b8de2,0xffcc50,0x69b4ff])
 item(x,z,3.35,h>10?5.4:3.5,h*3,h+1,'house')
 box(color,x,h/2,z,6,h,6)
 box(white,x,h,z,6.35,.38,6.35)
 box(color,x,h+.23,z,5.6,.15,5.6)
 box(white,x+1,h+.55,z-1,2,.75,1.6)
 for(let s of [-1,1]){
  for(let y=3;y<h-.5;y+=2)for(let k=-1.5;k<=1.5;k+=3){
   box(glass,x+k,y,z+s*3,1.17,1.27,.09)
   box(white,x+k,y-.61,z+s*3,1.4,.15,.3)
   box(glass,x+s*3,y,z+k,.09,1.27,1.17)
  }
  box(ink,x,1,z+s*3,4.7,2,.1)
  box(glass,x+s*3,1,z,.1,2,4.7)
  for(let k=-3;k<=3;k++)box(k%2?white:red,x+k*.75,2.04,z+s*3.35,.75,.32,1)
 }
}
function tree(x,z){
 item(x,z,.85,1.28,1.65,4,'tree')
 cyl(0x984d34,x,1,z,.41,2,.41)
 orb(pick([0x50c447,0x82d834,0x20bb77]),x,2.45,z,2.25,2.85,2.25)
 orb(0xa6e745,x-.25,3.3,z,1.46,1.56,1.46)
}
function car(x,z){
 item(x,z,1.25,1.8,4,1.65,'car')
 const c=pick([red,gold,0x179aec,0xe862be])
 box(c,x,.64,z,1.65,.77,3.26);box(glass,x,1.14,z,1.42,.84,1.94);box(c,x,1.59,z,1.45,.16,2)
 for(let s of [-1,1]){
  box(white,x+s*.54,.76,z+1.64,.41,.26,.05)
  for(let t of [-1,1])orb(ink,x+s*.78,.38,z+t, .52,.8,.8)
 }
}
function apple(x,z){
 item(x,z,.29,0,.083,.8,'apple')
 orb(red,x,.36,z,.62,.65,.62)
 orb(white,x-.12,.49,z+.24,.105,.12,.1)
 orb(0x69db13,x+.11,.72,z,.36,.15,.19)
}
function coneItem(x,z){
 item(x,z,.46,.91,.58,1.22,'cone')
 box(0xff5715,x,.11,z,.9,.18,.9)
 shape(cone,0xff5715,x,.68,z,.82,1.17,.82)
 cyl(white,x,.69,z,.46,.19,.46)
}
const districts=['Harbor','Cherry gardens','Downtown','Spaceport','Resort','Old town','Forest park','Fairground']
const ground=[0x86acbd,0xace373,0x97a4c0,0xaba9b8,0xffdf8d,0xf5bd92,0x76cb63,0xffbad4]
let zones
function district(a,b){
 if(Math.hypot(a,b)<96)return zones[(Math.round(Math.atan2(a,-b)*4/Math.PI)+8)%8]
 return zones[hash(Math.floor(a/96),Math.floor(b/96),81)%8]
}
function monument(x,z,q){
 item(x,z,3.8,7.5,160,25,'goal')

 cyl(white,x,.45,z,8,.9,8)
 const c=[red,0xff75b0,0x35b9ff,red,gold,0xcc5730,0x20a06a,0xac56ff][q]
 if(q===0){
  for(let k=0;k<6;k++)cyl(k%2?red:white,x,1.45+k*2.9,z,6-k*.48,2.9,6-k*.48)
  cyl(ink,x,17.5,z,5,.65,5);cyl(gold,x,19,z,3,2.6,3)
  shape(cone,red,x,21,z,5,2.4,5)
 }else if(q===3){
  cyl(white,x,10,z,4,16,4);shape(cone,c,x,21,z,4,6,4)
  for(const s of [-1,1])shape(cone,c,x+s*2.4,5,z,3,9,3)
  orb(glass,x,14,z+1.9,2,2,.6)
 }else if(q===2||q===5||q===1){
  for(let i=0;i<5;i++){
   const w=7-i*.78
   box(c,x,2+i*4,z,w,4,w)
   box(q===1?ink:white,x,4+i*4,z,w+1,.6,w+1)
   box(glass,x,2+i*4,z,w+.1,1.8,w+.1)
  }
  shape(cone,gold,x,23,z,4,6,4)
 }else{
  cyl(ink,x,7,z,1.2,14,1.2)
  if(q===7){
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    orb(i%2?gold:c,x+7*Math.cos(a),13+7*Math.sin(a),z,2.8,2.8,2.8)
    box(white,x+3.5*Math.cos(a),13+3.5*Math.sin(a),z,.23,7,.25)
    owner.parts.at(-1).matrix.makeRotationZ(a-Math.PI/2).scale(new T.Vector3(.22,7,.22)).setPosition(x+3.5*Math.cos(a),13+3.5*Math.sin(a),z)
   }
  }else if(q===6){
   for(let i=0;i<3;i++)shape(cone,i%2?0x70dc45:c,x,10+i*5,z,14-3*i,11,14-3*i)
  }else{
   orb(c,x,15,z,12,12,12)
   for(let s of [-1,1])orb(ink,x+s*2,16,z+5.6,1,1.6,.6)
  }
 }
}
function palm(x,z,q){
 item(x,z,1,1.28,2,5,'tree')
 cyl(0x995834,x,2,z,.5,4,.5)
 if(q===1)orb(pick([0xff93bd,0xffc7ea]),x,4,z,4,3.5,4)
 else if(q===6)for(let i=0;i<2;i++)shape(cone,i?0x48cb71:0x148568,x,2.5+i*1.6,z,3-i*.6,3.8,3-i*.6)
 else for(let j=0;j<3;j++)shape(ball,0x41b64c,x,4,z,5,.85,1.35,j*Math.PI/3)
}
function lot(x,z,q){
 if(q===0){
  const n=1+Math.floor(rand()*3)
  item(x,z,2.45,3.5,11*n,n*2.1,'cargo')
  for(let i=0;i<n;i++){
   box(pick([0x1486bc,red,gold,0x3acbbb]),x,1.05+i*2.1,z,5,2,3)
   for(let k=-2;k<=2;k++)box(white,x+k,1.05+i*2.1,z+1.5,.09,1.9,.05)
  }
 }else if(q===2){
  const h=12+Math.floor(rand()*19)
  item(x,z,3.35,5.4,h*2,h,'house')
  box(pick([0x2764a4,0x584e9b,0x2289a3]),x,h/2,z,6,h,6)
  for(let y=2;y<h;y+=2)box(0x8feaff,x,y,z,6.1,.38,6.1)
  box(white,x,h,z,6.25,.4,6.25)
 }else if(q===3){
  item(x,z,2.2,3.5,18,6,'tank')
  cyl(white,x,3,z,4,6,4);cyl(red,x,4,z,4.1,.8,4.1);orb(glass,x,6,z,4,2,4)
 }else if(q===4||q===7){
  item(x,z,1.6,1.8,6,4,'tent')
  const color=pick([red,0x00bcd4,gold,0xcf50ef])
  cyl(white,x,1.4,z,q===7?3.5:.2,2.8,q===7?3.5:.2)
  shape(cone,color,x,3.3,z,4.8,1.8,4.8)
  shape(cone,white,x,3.8,z,2.5,1,2.5)
 }else if(q===5){
  item(x,z,3.35,3.5,17,7,'house')
  box(0xffda92,x,2,z,5.8,4,5.8);shape(cone,0xd64430,x,5,z,8,3,8,Math.PI/4)
  box(ink,x,1.2,z,1.6,2.4,6)
  for(let s of [-1,1])box(glass,x+s*1.9,2,z,.9,1.4,6)
 }else palm(x,z,q)
}
function streetProp(x,z,kind){
 const c=pick([0x16bda2,0xf14550,0x3569dd,0xffb323,0xff69ae])
 switch(kind){
 case 'lamp':
  item(x,z,.38,1.28,1.5,4,kind)
  cyl(ink,x,1.8,z,.16,3.6,.16);cyl(ink,x,.3,z,.5,.6,.5)
  orb(0xffed91,x,3.7,z,.84,.96,.84)
  shape(cone,ink,x,4.2,z,1,.46,1)
  break
 case 'hydrant':
  item(x,z,.38,.91,.51,1.1,kind)
  cyl(red,x,.55,z,.5,1.1,.5);orb(red,x,1.06,z,.62,.48,.62)
  box(ink,x,.6,z,.9,.29,.26);cyl(white,x,.87,z,.56,.11,.56)
  break
 case 'bin':
  item(x,z,.45,.91,.57,1.2,kind)
  cyl(c,x,.55,z,.78,1.1,.78);cyl(ink,x,1.14,z,.9,.16,.9)
  box(white,x,.65,z+.39,.34,.29,.04)
  break
 case 'mail':
  item(x,z,.43,.91,.58,1.35,kind)
  cyl(ink,x,.5,z,.15,1,.15);box(0x235cee,x,1.1,z,.82,.7,.62)
  box(ink,x,1.19,z+.32,.53,.1,.05);box(gold,x,1,z+.32,.24,.1,.05)
  break
 case 'flowers':
  item(x,z,.51,.91,.49,1,kind)
  cyl(0xd9633b,x,.3,z,.86,.6,.86)
  orb(0x47c945,x,.72,z,1.2,.72,1.2)
  for(const s of [-1,0,1])orb(s?c:white,x+s*.33,1-Math.abs(s)*.1,z+.14,.37,.37,.37)
  break
 case 'bench':
  item(x,z,1,1.28,1.7,1.3,kind)
  for(const s of [-1,1])box(ink,x+s*.78,.35,z,.16,.65,.7)
  box(0xc95d23,x,.63,z,2.1,.18,.7);box(0xe88739,x,1,z-.3,2.1,.51,.12)
  break
 case 'kiosk':
  item(x,z,1.25,1.8,5,3,kind)
  box(c,x,1.1,z,2.4,2.2,1.9);box(ink,x,1.6,z,2,1,2)
  box(white,x,1.09,z+1,2.5,.16,.53)
  for(let k=-2;k<=2;k++)box(k%2?c:white,x+k*.56,2.35,z,.56,.4,2.6)
  orb(gold,x,2.9,z,1.14,1.14,1.14)
  break
 case 'fountain':
  item(x,z,2,2,6,3,kind)
  cyl(white,x,.39,z,4,.78,4);cyl(0x2cccff,x,.8,z,3.55,.09,3.55)
  cyl(white,x,1.4,z,.56,1.6,.56);cyl(white,x,2,z,2,.36,2)
  orb(0x52dfff,x,2.44,z,.84,1.3,.84)
  break
 case 'crate':
  item(x,z,.76,1.28,1.35,1.3,kind)
  box(0xc37a3f,x,.65,z,1.3,1.3,1.3)
  for(const s of [-1,1])box(0xffbb70,x+s*.45,.67,z,.14,1.34,1.36)
  break
 }
}
function snack(x,z){
 const kind=pick(['apple','apple','orange','melon','gift'])
 if(kind==='apple')return apple(x,z)
 item(x,z,.29,0,.083,.8,kind)
 if(kind==='gift'){
  box(0xed3886,x,.34,z,.57,.6,.57)
  box(gold,x,.35,z,.12,.63,.61);box(gold,x,.35,z,.6,.63,.12)
  for(const s of [-1,1])orb(gold,x+s*.1,.71,z,.23,.18,.18)
 }else{
  orb(kind==='orange'?0xff9716:0x5aca23,x,.36,z,.68,.67,.68)
  if(kind==='melon')for(const s of [-1,1])orb(0x187842,x+s*.13,.36,z,.075,.65,.65)
  else orb(0x41b624,x+.1,.72,z,.38,.16,.2)
 }
}
const actors=[],pose=new T.Matrix4(),limb=new T.Matrix4()
let buildingActor=false,trafficTime=0
function pedestrian(cx,cz,hw,hd){
 const side=pick([-1,1]),alongX=rand()<.5
 const shirt=pick([red,gold,0x1999ee,0x8739d7,0x00bd97,0xff679c])
 const skin=pick([0x995833,0xffca93,0xe89c66])
 owner={parts:[],kind:'walker',cx,cz,hw,hd,alongX,side,phase:rand()*2,speed:1.2+rand()*.75}
 shadow(0,0,.68,.52)
 box(shirt,0,.94,0,.49,.65,.31)
 box(skin,0,1.52,0,.45,.47,.43)
 box(pick([ink,0x743118,0xfab839]),0,1.76,-.04,.5,.21,.49)
 for(const s of [-1,1]){
  box(ink,.095*s,1.54,.219,.055,.064,.03)
  box(ink,.128*s,.36,0,.19,.64,.23)
  Object.assign(owner.parts.at(-1),{swing:s,pivot:.32})
  box(skin,.316*s,.95,0,.15,.57,.18)
  Object.assign(owner.parts.at(-1),{swing:-s,pivot:.28})
 }
 actors.push(owner)
}
function spawnTraffic(){
 for(const horizontal of [true,false]){
  for(let lane=0;lane<17;lane++)for(const dir of [-1,1]){
   for(let i=0;i<16;i+=4){
    car(0,0)
    Object.assign(owner,{horizontal,dir,lane,phase:i+(horizontal?.72:.22)})
    if(rand()<.3){
     box(gold,0,1.83,0,.72,.32,.38)
     box(ink,0,1.83,.2,.48,.12,.02)
    }
    for(const s of [-1,1])box(red,s*.54,.76,-1.64,.42,.23,.05)
    actors.push(owner)
   }
  }
 }
}
let crossingTime=0
function moveActors(dt){
 trafficTime+=dt
 // Start traffic together so the opening intersection stays clear.
 if(mode==='play')crossingTime+=dt
 for(const a of actors){
  if(a.kind==='car'){
   // Reassign a pooled car only once it has passed beyond the visible streets.
   const cross=(a.horizontal?z:x)/24,along=(a.horizontal?x:z)/24
   const lane=a.lane+17*Math.round((cross-a.lane)/17)
   const phase=(a.phase+crossingTime*.25)*a.dir
   const cycle=Math.round((along-phase)/16)
   if(lane!==a.currentLane||cycle!==a.cycle){
    a.currentLane=lane;a.cycle=cycle
    a.road=roadAt(lane,a.horizontal)
    a.id='car:'+a.horizontal+':'+lane+':'+a.dir+':'+a.phase+':'+cycle
    a.eaten=eatenIds.has(a.id)
    a.offscreen=false
    hide(a,a.eaten)
   }
   if(a.eaten)continue
   const u=phase+16*cycle
   const j=Math.floor(u),p=T.MathUtils.lerp(roadAt(j,!a.horizontal),roadAt(j+1,!a.horizontal),u-j)
   a.x=a.horizontal?p:a.road-a.dir*2.52
   a.z=a.horizontal?a.road+a.dir*2.52:p
   a.yaw=a.horizontal?a.dir*Math.PI/2:a.dir<0?Math.PI:0
  }else{
   const span=(a.alongX?a.hw:a.hd)-3
   const u=(trafficTime*a.speed/(2*span)+a.phase)%2
   const p=(1-2*Math.abs(u-1))*span,dir=u<1?1:-1
   a.x=a.cx+(a.alongX?p:a.side*(a.hw-.4))
   a.z=a.cz+(a.alongX?a.side*(a.hd-.4):p)
   a.yaw=a.alongX?dir*Math.PI/2:dir<0?Math.PI:0
  }
 }
}
function renderActors(){
 for(const a of actors){
  if(a.eaten)continue
  const d=Math.hypot(a.x-x,a.z-z),walking=a.kind==='walker'
  const visible=d<85&&(!walking||d>r+.32)
  if(!visible&&a.offscreen)continue
  a.offscreen=!visible
  pose.makeRotationY(a.yaw).setPosition(a.x,0,a.z)
  const stride=walking?Math.sin(trafficTime*a.speed*6+a.phase)*.55:0
  for(const p of a.parts){
   if(!visible)p.mesh.setMatrixAt(p.i,zero)
   else{
    if(p.swing){
     const angle=stride*p.swing
     const joint=p.local.elements[13]+p.pivot
     limb.makeRotationX(angle)
     limb.setPosition(0,joint*(1-Math.cos(angle)),-joint*Math.sin(angle))
     current.multiplyMatrices(pose,limb).multiply(p.local)
    }else current.multiplyMatrices(pose,p.local)
    p.mesh.setMatrixAt(p.i,current)
   }
   p.mesh.instanceMatrix.needsUpdate=true
  }
 }
}
function collideCity(who){
 for(const a of actors){
  if(a.kind!=='car'||a.eaten)continue
  const ax=who.x-a.x,az=who.z-a.z
  const dx=ax-T.MathUtils.clamp(ax,a.horizontal?-1.48:-.78,a.horizontal?1.48:.78)
  const dz=az-T.MathUtils.clamp(az,a.horizontal?-.78:-1.48,a.horizontal?.78:1.48)
  const d=Math.hypot(dx,dz)
  if(d>=who.r)continue
  if(who.r>=a.need){
   pose.makeRotationY(a.yaw).setPosition(a.x,0,a.z)
   for(const p of a.parts)p.matrix.multiplyMatrices(pose,p.local)
   takeObject(who,a)
  }else if(d>0){
   who.x+=dx*(who.r/d-1);who.z+=dz*(who.r/d-1)
  }
 }
 for(const o of nearby(who.x-16,who.x+16,who.z-16,who.z+16)){
  if(o.eaten)continue
  let a=who.x-o.x,b=who.z-o.z
  const gap=who.r+o.r
  if(Math.abs(a)>gap||Math.abs(b)>gap)continue
  if(o.need<=who.r){
   if(a*a+b*b<gap*gap)takeObject(who,o)
  }else if(o.kind==='house'){
   a-=T.MathUtils.clamp(a,-3,3);b-=T.MathUtils.clamp(b,-3,3)
   const d=Math.hypot(a,b)
   if(d<who.r&&d){who.x+=a*(who.r/d-1);who.z+=b*(who.r/d-1)}
  }else{
   const d=Math.hypot(a,b)
   if(d<gap&&d){who.x+=a*(gap/d-1);who.z+=b*(gap/d-1)}
  }
 }

}
const chunks=new Map(),eatenIds=new Set(),pending=[]
const chunkSize=72
let citySeed=0,giants=0,chunkX,chunkZ
function hash(i,j,salt=0){
 let h=citySeed^Math.imul(i,0x9e3779b1)^Math.imul(j,0x85ebca6b)^salt
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 return (h^(h>>>16))>>>0
}
function roadAt(i,horizontal){
 return i*24+(Math.abs(i)<=1?0:(hash(i,0,horizontal?63:11)/4294967296-.5)*2.4)
}
function goalBlock(i,j){
 return [i*5+1+hash(i,j,7)%3,j*5+1+hash(i,j,18)%3]
}
// Each theme has its own floor, decoration and seven sizes of collectible.
const worlds=[
 {name:'City',sky:0x82daff,fog:0xbdeeff,floor:0x7487a1,food:['Snacks','Cones','Trees','Cars','Houses','Towers','Giants']},
 {name:'Toy Room',sky:0xffe6c6,fog:0xffeddb,floor:0xe9aa6d,food:['Marbles','Blocks','Trains','Teddies','Chairs','Tables','Castles']},
 {name:'Candy Land',sky:0xf9b6ed,fog:0xffdaee,floor:0xe995ba,food:['Drops','Cookies','Ice pops','Cupcakes','Lollipops','Cakes','Sundaes']},
 {name:'Coral Reef',sky:0x1678ac,fog:0x4abfce,floor:0xe4cc89,food:['Pearls','Shells','Fish','Corals','Chests','Subs','Octopuses']},
 {name:'Moon Base',sky:0x100f32,fog:0x55518a,floor:0x7676a4,food:['Gems','Cells','Rovers','Robots','Dishes','Domes','Rockets']}
]
let world=0
const paints=[0xff414c,0x33b6fc,0xffbc22,0x2ccc90,0xa96afb,0xff71a7]
const candy=[0xf64385,0x9256ee,0xffdf83,0x6ce1ce,0xff9967]
const torus=new T.TorusGeometry(.4,.1,6,16)
function ring(c,x,y,z,d){
 shape(torus,c,x,y,z,d,d,d)
 const p=owner.parts.at(-1)
 p.matrix.makeRotationX(Math.PI/2).scale(new T.Vector3(d,d,d)).setPosition(x,y,z)
}
function face(x,y,z,d){
 for(const s of [-1,1]){
  orb(ink,x+s*d*.21,y,z,d*.15,d*.2,d*.12)
  orb(white,x+s*d*.21-.018*d,y+.04*d,z+.05*d,d*.05,d*.06,d*.04)
 }
}
function toy(x,z,n,c){
 if(n===0){
  orb(c,x,.37,z,.69,.69,.69);orb(white,x-.12,.53,z+.24,.15,.15,.13)
  ring(white,x,.38,z,.74)
 }else if(n===1){
  const count=pick([1,2])
  for(let j=0;j<count;j++){
   const dye=j?pick(paints):c
   box(dye,x,.51+j*.92,z,1.08,.94,1.08)
   for(let s of [-1,1])for(let t of [-1,1])cyl(dye,x+s*.25,1.03+j*.92,z+t*.25,.3,.16,.3)
  }
 }else if(n===2){
  box(red,x,.53,z,1.95,.36,1.06)
  box(c,x-.49,1.25,z,.88,1.27,1);box(white,x-.49,1.42,z,.58,.52,1.05)
  box(gold,x-.49,1.93,z,1.1,.18,1.21)
  box(0x3497dc,x+.45,.96,z,1,.69,.9);cyl(ink,x+.64,1.52,z,.38,.54,.38)
  for(const s of [-1,1])for(const t of [-1,1])orb(ink,x+s*.6,.37,z+t*.48,.71,.71,.3)
 }else if(n===3){
  const fur=pick([0xbe733d,0xda9551,0xd38794]),cream=0xffd69f
  orb(fur,x,1.27,z,2.1,2.6,1.7);orb(cream,x,1.24,z+.59,1.49,1.87,.57)
  for(const s of [-1,1]){
   orb(fur,x+s*.9,3.8,z,.96,.96,.62);orb(cream,x+s*.9,3.8,z+.23,.62,.62,.3)
   orb(fur,x+s*1.04,1.48,z,.81,1.57,.96)
   orb(fur,x+s*.83,.57,z+.66,1.12,1.13,1.24)
  }
  orb(fur,x,2.99,z,2.65,2.45,2.07);orb(cream,x,2.72,z+.83,1.32,1,.62)
  orb(ink,x,2.94,z+1.14,.42,.29,.26);face(x,3.26,z+.95,2)
  box(red,x,1.96,z+.76,1.49,.4,.32)
 }else if(n===4||n===5){
  const chair=n===4,w=chair?3.6:7,d=chair?3.4:5,h=chair?3.15:6.25
  const wood=0xb36a40
  for(const s of [-1,1])for(const t of [-1,1])box(wood,x+s*(w/2-.38),h/2,z+t*(d/2-.37),.48,h,.48)
  box(chair?c:0xffc27a,x,h,z,w,.55,d)
  if(chair){
   for(const s of [-1,1])box(wood,x+s*1.38,h+1.56,z-1.42,.46,3.2,.46)
   box(c,x,h+2.55,z-1.42,3.52,1.36,.5)
  }else{
   for(let j=0;j<3;j++)box(pick(paints),x-1.6,h+.49+j*.36,z,2.32,.33,1.65,j*.18)
   cyl(c,x+1.5,h+.98,z,.94,1.5,.94)
   for(let j=-1;j<=1;j++)cyl(pick(paints),x+1.5+j*.22,h+1.97,z,.16,1.44+rand(),.16)
  }
 }else{
  box(0xffcb71,x,4,z,8,8,6);box(0x73416b,x,2,z+3,2.7,4,.2)
  for(const s of [-1,0,1]){
   const h=s?10:15
   cyl(s?0xff89bd:0x6788ef,x+s*3.4,h/2,z+(s?2:0),3.3,h,3.3)
   shape(cone,s?0x7358dc:red,x+s*3.4,h+2.5,z+(s?2:0),4.3,5,4.3)
   box(gold,x+s*3.4+.62,h+5,z+(s?2:0),1.5,1.2,.12)
  }
 }
}
function sweets(x,z,n,c){
 const chocolate=0x8c4334
 if(n===0){
  orb(c,x,.33,z,.75,.53,.6)
  for(const s of [-1,1])orb(white,x+s*.39,.33,z,.23,.39,.39)
 }else if(n===1){
  cyl(0xefaa58,x,.29,z,1.28,.51,1.28)
  for(let j=0;j<5;j++)orb(chocolate,x+.41*Math.sin(j*1.25),.57,z+.41*Math.cos(j*1.25),.22,.13,.22)
 }else if(n===2){
  box(0xffcd86,x,.54,z,.32,1,.26)
  box(c,x,1.67,z,1.34,1.74,.79);orb(c,x,2.48,z,1.34,1,.8)
  for(const s of [-1,1])box(white,x+s*.31,1.85,z+.4,.09,1.13,.05)
 }else if(n===3){
  cyl(c,x,.68,z,2.19,1.3,2.19)
  for(let j=0;j<3;j++)orb(j%2?c:white,x,1.49+j*.5,z,2.65-j*.61,1.39,2.65-j*.61)
  orb(red,x,3.17,z,.67,.67,.67)
 }else if(n===4){
  cyl(white,x,2.5,z,.38,5,.38)
  for(let j=0;j<5;j++)orb(j%2?white:c,x,5.83,z,4.6-.88*j,4.6-.88*j,.75+j*.08)
 }else if(n===5){
  for(let j=0;j<3;j++){
   const w=7-j*1.5
   cyl(j%2?c:chocolate,x,1.4+j*2.7,z,w,2.75,w)
   cyl(white,x,2.56+j*2.7,z,w+.14,.51,w+.14)
   for(let k=0;k<8;k++)orb(red,x+Math.sin(k*.785)*(w/2-.36),2.95+j*2.7,z+Math.cos(k*.785)*(w/2-.36),.59,.68,.59)
  }
  cyl(gold,x,9,z,.45,2,.45);orb(0xff7c12,x,10.43,z,.72,1.2,.72)
 }else{
  cyl(white,x,3,z,1.2,6,1.2);cyl(c,x,.42,z,6,.8,6)
  orb(c,x,6,z,10,6,10)
  for(let j=0;j<4;j++)orb(pick(candy),x,9+j*2.7,z,9-j,6,9-j)
  orb(red,x,20,z,3,3,3)
 }
}
function reef(x,z,n,c){
 if(n===0){
  orb(0xffe6f4,x,.38,z,.7,.7,.7);orb(white,x-.12,.55,z+.2,.19,.19,.18)
 }else if(n===1){
  for(let j=-2;j<=2;j++)orb(c,x+j*.22,.38,z-Math.abs(j)*.08,.47,.69,1.3-Math.abs(j)*.22)
  orb(white,x,.17,z+.41,.85,.27,.54)
 }else if(n===2){
  orb(c,x,.93,z,2.1,1.36,1.1);orb(c,x-1.09,.93,z,.62,1.25,.42)
  for(const s of [-1,1])orb(ink,x+.52,1.06,z+s*.47,.22,.26,.2)
  orb(white,x,1,z,.35,1.28,1.16)
  orb(c,x,1.55,z,.65,.6,.35)
 }else if(n===3){
  for(let j=-2;j<=2;j++){
   const h=1.5+rand()*2.9
   cyl(c,x+j*.56,h/2,z+.34*Math.cos(j*2),.59,h,.59)
   orb(0xffbb9f,x+j*.56,h,z+.34*Math.cos(j*2),.67,.66,.67)
  }
  orb(0x5782ac,x,.4,z,3.35,1,1.72)
 }else if(n===4){
  box(0x9b4830,x,1.24,z,4.7,2.48,3.49)
  orb(0xd87238,x,2.51,z,5.35,2.1,3.83)
  for(const s of [-1,1])box(gold,x+s*1.6,1.75,z,.39,3.5,3.63)
  box(gold,x,2.25,z,4.9,.35,3.65);box(ink,x,2,z+1.91,.76,.98,.2)
 }else if(n===5){
  orb(gold,x,2.3,z,8.85,4.3,4.8);box(gold,x,4.28,z,3,2,2)
  cyl(ink,x,5.9,z,.54,2,.54);box(ink,x+.41,6.85,z,1.31,.55,.55)
  for(let j=-1;j<=1;j++){
   orb(white,x+1.94*j,2.5,z+2.31-.23*Math.abs(j),1.6,1.6,.59)
   orb(glass,x+1.94*j,2.5,z+2.53-.23*Math.abs(j),1.22,1.22,.46)
  }
  box(red,x-4,2.44,z,.42,4,1.6)
 }else{
  const violet=0x9d4ecc
  for(let j=0;j<8;j++)for(let k=0;k<4;k++){
   const d=2+k*1.8
   orb(violet,x+d*Math.cos(j*.7854),4.4-k*1.1,z+d*Math.sin(j*.7854),3.1,3.4,3.1)
  }
  orb(violet,x,9,z,12,14,12)
  for(const s of [-1,1])orb(white,x+s*2.15,9,z+5.25,3,3.8,1.85)
  face(x,9,z+6.16,10)
  orb(ink,x,6.8,z+5.63,1.65,1.65,.91)
 }
}
function lunar(x,z,n,c){
 const metal=0xe6edf7,cyan=0x40f9ff
 if(n===0){
  shape(newGem,c,x,.47,z,.72,.95,.72)
  orb(white,x-.11,.62,z+.14,.12,.13,.12)
 }else if(n===1){
  cyl(c,x,.61,z,.78,1.22,.78)
  for(const y of [.13,1.18])cyl(ink,x,y,z,.92,.21,.92)
  box(cyan,x,.69,z+.4,.24,.63,.08)
 }else if(n===2){
  box(metal,x,.71,z,2.06,.77,1.35)
  for(const s of [-1,1])for(const t of [-1,1])orb(ink,x+s*.68,.48,z+t*.71,.9,.91,.53)
  cyl(ink,x,1.39,z,.14,.81,.14);box(c,x,1.8,z,.92,.52,.52)
 }else if(n===3){
  for(const s of [-1,1]){
   box(ink,x+s*.54,.61,z,.62,1.2,.92)
   orb(c,x+s*1.14,1.61,z,.62,1.67,.68)
  }
  box(c,x,1.72,z,1.9,1.5,1.36);box(metal,x,3.06,z,2.36,1.56,1.7)
  box(ink,x,3.16,z+.85,1.96,.79,.12)
  for(const s of [-1,1])orb(cyan,x+s*.42,3.16,z+.92,.32,.4,.11)
  cyl(ink,x,4,z,.11,.57,.11);orb(red,x,4.36,z,.33,.33,.33)
 }else if(n===4){
  cyl(ink,x,.3,z,3.4,.6,3.4);cyl(metal,x,2,z,.79,4,.79)
  orb(metal,x,4.1,z,5.2,1.92,5.2);ring(cyan,x,4.56,z,5.25)
  cyl(ink,x,5.38,z,.22,1.2,.22);orb(red,x,6,z,.6,.6,.6)
 }else if(n===5){
  cyl(metal,x,1.68,z,7.44,3.3,7.44)
  orb(0x4398da,x,3.2,z,7.1,7.2,7.1)
  ring(cyan,x,3.13,z,7.86)
  box(ink,x,1.25,z+3.68,2.5,2.59,.48)
  box(cyan,x,2.37,z+3.97,2.28,.19,.14)
 }else{
  cyl(metal,x,9,z,5.7,14,5.7)
  for(const s of [-1,1]){
   cyl(red,x+s*3.43,4,z,1.95,8,1.95)
   shape(cone,white,x+s*3.43,9.5,z,2,3,2)
  }
  for(const y of [5,14])cyl(ink,x,y,z,5.85,.89,5.85)
  orb(cyan,x,11,z+2.69,2.87,2.87,.91)
  shape(cone,red,x,18.5,z,5.78,5,5.78)
 }
}
const newGem=new T.OctahedronGeometry(.5)
const builders=[null,toy,sweets,reef,lunar]
const propHeights=[[],[.72,1.9,2,4.4,6.4,9,21],[.6,.65,3,3.5,8,11,21],[.7,.8,1.9,4.7,3.5,7,16],[1,1.3,2,4.5,6.4,7,21]]
function prop(x,z,n){
 const radius=[.3,.57,.94,1.35,2.25,3.72,5.2][n]
 item(x,z,radius,levels[n],[.083,.58,1.65,4,14,40,160][n],propHeights[world][n],n===6?'goal':food[n])
 builders[world](x,z,n,pick(world===2?candy:paints))
 if(n!==6){
  const angle=(rand()-.5)*(world===1?(n===3?.85:1.75):world===3?1.6:.6)
  const turn=new T.Matrix4().makeTranslation(x,0,z)
   .multiply(new T.Matrix4().makeRotationY(angle))
   .multiply(new T.Matrix4().makeTranslation(-x,0,-z))
  for(const p of owner.parts)p.matrix.premultiply(turn)
 }
}
function themedBlock(i,j,x,z,special){
 owner=null
 if(world===1){
  for(let k=0;k<8;k++){
   const a=i*24+12,b=j*24+k*3+1.5
   box(pick([0xeab072,0xeebc86,0xeab780]),a,.01,b,23.96,.02,2.966)
   box(0xc68554,a+(k%2?7:-5),.024,b,.036,.006,2.96)
  }

 }else if(world===2){
  cyl(pick([0xffbcdb,0xd78abe,0xffcfb2]),x,.017,z,15+rand()*7,.034,15+rand()*7)
  for(let k=0;k<5;k++)box(pick(candy),x+rand()*18-9,.046,z+rand()*18-9,.23,.01,1.3,rand()*3)
  if(rand()<.4)orb(white,x,22+rand()*12,z,16,5.5,8)
 }else if(world===3){
  for(let k=0;k<9;k++){
   const a=x+rand()*20-10,b=z+rand()*20-10
   orb(pick([0xcca769,0xf3db97,0xebc67c]),a,.009,b,rand()*2+.7,.062,.5)
   if(k<3)orb(0xa6f9ff,a,rand()*17+3,b,.26,.26,.26)
  }
 }else{
  for(const s of [-1,1]){
   box(0x5c628a,i*24+s*6,.01,j*24,11.86,.02,11.85)
   box(0x66ccf5,i*24+s*6,.026,j*24+5.25,4,.012,.16)
  }
  for(let k=0;k<3;k++)orb(0xffeacf,x+rand()*24-12,16+rand()*35,z,.29,.29,.29)
 }
 if(special){
  prop(x,z,6);owner.goalId='goal:'+i+','+j
  return
 }
 const sign=rand()<.5?1:-1
 if(world===1){
  // Separate reading corners, play rugs and open floor between them.
  const sceneType=pick(['desk','rug','rug','floor','floor','shelf'])
  if(sceneType==='desk'){
   prop(x,z-2,5)
   prop(x+sign*1.6,z+4,4)
   if(rand()<.45)prop(x-sign*6.6,z-1,4)
   prop(x-sign*6,z+4,3)
  }else if(sceneType==='rug'){
   owner=null
   const hue=pick([0x50c5cb,0xe78191,0x818be0,0x87ce86])
   cyl(hue,x,.033,z,15,.018,15)
   cyl(white,x,.045,z,13.7,.006,13.7)
   cyl(hue,x,.052,z,13.2,.006,13.2)
   prop(x-2*sign,z-2,3)
   prop(x+3.1*sign,z+2,2)
   for(let k=0;k<3;k++)prop(x-3*sign+k*1.65*sign,z+2.8+rand(),1)
  }else if(sceneType==='shelf'){
   prop(x-3,z-3,4);prop(x+3,z-3,4)
   prop(x+sign*3,z+2,3)
   prop(x-sign*3,z+4,2)
  }else{
   prop(x+sign*3,z-3,2)
   prop(x+sign*4.7,z-1.6,1)
  }
  {
   // A small spill of marbles beside the furniture, not a row along every wall.
   const a=x+sign*(6+rand()*2),b=z-6+rand()*7
   for(let k=0;k<5;k++)prop(a+Math.sin(k*2)*1.25,b+k*1.07,0)
   prop(x-sign*7,z+6,1);prop(x-sign*5.2,z+5.7,1)
   if(sceneType==='floor'||sceneType==='desk')prop(x-sign*6,z+8,2)
  }
 }else if(world===2){
  // Curving ribbons around cake islands, leaving gaps between the arcs.
  const phase=rand()*Math.PI*2
  prop(x,z,rand()<.56?5:3)
  for(let k=0;k<5;k++){
   const a=phase+k*1.26
   prop(x+Math.cos(a)*6.8,z+Math.sin(a)*6.8,k===0?4:k===2?3:2)
  }
  for(let k=0;k<10;k++){
   const a=phase+k*.28,d=9.6+.6*Math.sin(k)
   prop(x+d*Math.cos(a),z+d*Math.sin(a),k%4===0?1:0)
  }
 }else if(world===3){
  // Reefs grow in clusters, with a loose school crossing the sandy channel.
  const a=x+sign*4.5,b=z+rand()*4-2
  prop(a,b,3);prop(a-3.1,b+2,3);prop(a+2.9,b-2,3)
  prop(x-sign*5,z+sign*4,rand()<.45?5:4)
  {
   for(let k=0;k<3;k++)prop(x-sign*5+(k%2)*2.6,z-sign*(3.5+k*2.4),2)
   for(let k=0;k<7;k++){
    const d=k*1.54
    prop(x+sign*(d-3),z+7+Math.sin(k*1.13),k%3===0?1:0)
   }
   prop(x-sign*1.7,z-6,1)
  }
 }else{
  // Straight service lanes, paired batteries and alternating radar pads.
  const base=(i+j)%2===0
  prop(x,z-3,base?5:4)
  if(!base)prop(x+sign*6,z-4,4)
  prop(x-5,z+4,3);prop(x+5,z+4,2)
  {
   for(const side of [-1,1]){
    prop(x+side*7.8,z,1);prop(x+side*7.8,z+1.7,1)
    const cx=x+side*(3+rand()*2),cz=z+7.8
    for(let k=0;k<4;k++){
     const a=k*Math.PI/2+rand()*.65
     prop(cx+1.6*Math.cos(a),cz+1.3*Math.sin(a),0)
    }
   }
  }
 }
}
function buildBlock(i,j){
 const x0=roadAt(i,false),x1=roadAt(i+1,false),z0=roadAt(j,true),z1=roadAt(j+1,true)
 const x=(x0+x1)/2,z=(z0+z1)/2,hw=(x1-x0)/2-4,hd=(z1-z0)/2-4
 const q=district(x,z),[gx,gz]=goalBlock(Math.floor(i/5),Math.floor(j/5))
 const special=gx===i&&gz===j
 if(world!==0)return themedBlock(i,j,x,z,special)
 owner=null

 for(let n=-3;n<=3;n++){
  box(white,x0+n*.74,.012,z0-4,.4,.01,1.35)
  box(white,x0+4,.012,z0+n*.74,1.35,.01,.4)
 }
 for(let k=6;k<=18;k+=3){
  if(z0+k<z1-5.5)box(white,x0,.009,z0+k,.13,.01,1.55)
  if(x0+k<x1-5.5)box(white,x0+k,.009,z0,1.55,.01,.13)
 }
  owner=null
  // Adjacent strips share edges with the lot, never overlapping its top face.
  for(const sign of [-1,1]){
   box(0xebe1cd,x,.02,z+sign*(hd-.5),hw*2,.04,1)
   box(0xebe1cd,x+sign*(hw-.5),.02,z,1,.04,hd*2-2)
  }
  box(ground[q],x,.02,z,hw*2-2,.04,hd*2-2)
  if(special){monument(x,z,q);owner.goalId='goal:'+i+','+j}
  const style=pick(['city','city','city','park','plaza','market','city'])
  if(!special&&style==='plaza')streetProp(x,z,'fountain')
  for(const s of [-1,1])for(const t of [-1,1]){
   const a=x+(hw-1)*.52*s,b=z+(hd-1)*.52*t
   if(!special){
    if(style==='park')tree(a,b)
    else if(style==='market')streetProp(a,b,pick(['kiosk','crate','flowers']))
    else if(style==='plaza')streetProp(a,b,pick(['bench','flowers','lamp']))
    else if(rand()<.16){
     if(hw>=7.85&&hd>=7.85)house(a,b)
     else tree(a,b)
    }else if(q===2||q===5){
     if(hw>=7.7&&hd>=7.7)lot(a,b,q)
     else streetProp(a,b,'kiosk')
    }else lot(a,b,q)
   }
   if(rand()<.42)streetProp(x+s*(hw-.78),z+t*(hd-.8),pick(['lamp','hydrant','mail','flowers','bin']))
   if(rand()<.31)tree(x+hw*s,z+t*(hd-1.86))
   if(style==='market'&&rand()<.45)coneItem(x+s*(hw+.45),z+t*(hd-1))
   if(style==='plaza'&&rand()<.36)coneItem(x+s*(hw-1),z+t*(hd+.45))
  }
  // Loose clusters near a random curb, clear of the street centre.
  const side=pick([-1,1]),alongX=rand()<.5
  const offset=rand()*8-4
  const count=3+Math.floor(rand()*4)
  for(let k=0;k<count;k++){
   const angle=k*2.4,spread=.77*Math.sqrt(k)
   const a=offset+Math.cos(angle)*spread,b=.7*Math.sin(angle)*spread
   if(alongX)snack(x+a,z+side*(hd+1.15+b))
   else snack(x+side*(hw+1.15+b),z+a)
  }
  buildingActor=true
  if(rand()<.8)pedestrian(x,z,hw,hd)

  buildingActor=false

}
// [start x, start z, heading from straight ahead, seconds before free roaming]
const openingGroup=[
 [-2.18,-2.35,-1.47,1.42],
 [ 2.18,-2.35, 1.47,1.42],
 [-.94,-6.20,-.16,1.65],
 [ .94,-6.20, .16,1.65]
]
function scatterSmallItems(i,j,start){
 // Use a separate random stream so extra pickups don't rearrange the scenery.
 const savedSeed=seed
 seed=1+hash(i,j,563)%2147483645
 const x0=roadAt(i,false),x1=roadAt(i+1,false)
 const z0=roadAt(j,true),z1=roadAt(j+1,true)
 const nearStart=(i===0||i===-1)&&(j===0||j===-1)
 function place(px,pz){
  if(Math.min(px-x0,x1-px,pz-z0,z1-pz)<1.18)return false
   if(nearStart&&openingGroup.some(([a,b])=>Math.hypot(px-a,pz-b)<1.12))return false
  for(let k=start;k<objects.length;k++){
   const o=objects[k]
   const clearance=o.kind==='house'?4.45:o.r+(o.need===0?.68:.92)
   if((px-o.x)**2+(pz-o.z)**2<clearance**2)return false
  }
  if(world===0)snack(px,pz)
  else prop(px,pz,0)
  return true
 }
 // Give every direction a nearby choice without filling the straight paths.
 if(nearStart){
  for(let n=0;n<5;n++){
   for(let attempt=0;attempt<32;attempt++){
    const angle=.12+rand()*1.33,d=n===0?2.45+rand()*1.4:3.3+rand()*5.6
    if(place((i===0?1:-1)*d*Math.cos(angle),(j===0?1:-1)*d*Math.sin(angle)))break
   }
  }
 }
 if(world===0){
  // Separate pockets on each pavement, including corners by the crossings.
  for(let edge=0;edge<4;edge++){
   const alongX=edge<2,low=edge%2===0
   const min=alongX?x0:z0,max=alongX?x1:z1
   const curb=alongX?(low?z0:z1):(low?x0:x1)
   const base=rand()<.48?(rand()<.5?min+5.4:max-5.4):min+6+rand()*(max-min-12)
   const count=2+Math.floor(rand()*3)
   for(let n=0;n<count;n++){
    for(let attempt=0;attempt<20;attempt++){
     const along=base+(rand()-.5)*(attempt<9?4.8:12)
     if(along<min+4.1||along>max-4.1)continue
     const across=curb+(low?1:-1)*(4.08+rand()*.83)
     if(place(alongX?along:across,alongX?across:along))break
    }
   }
  }
 }
 const count=world===0?2:5+Math.floor(rand()*3)
 for(let n=0;n<count;n++){
  for(let attempt=0;attempt<18;attempt++){
   const px=x0+1.6+rand()*(x1-x0-3.2),pz=z0+1.6+rand()*(z1-z0-3.2)
   if(nearStart&&Math.hypot(px,pz)<4)continue
   if(place(px,pz))break
  }
 }
 seed=savedSeed
}
function loadChunk(i,j){
 const key=i+','+j
 seed=1+hash(i,j,97)%2147483645
 const start=objects.length,startActor=actors.length
 for(let a=i*3;a<i*3+3;a++)for(let b=j*3;b<j*3+3;b++){
  const first=objects.length
  buildBlock(a,b)
  scatterSmallItems(a,b,first)
 }
 const meshes=buildMeshes()
 const items=objects.splice(start)
 for(const [index,o] of items.entries()){
  o.id=o.goalId??key+':'+index
  if(eatenIds.has(o.id)){o.eaten=true;hide(o,true)}
 }
 chunks.set(key,{i,j,items,meshes,walkers:actors.slice(startActor)})
}
function unload(chunk){
 for(const mesh of chunk.meshes){scene.remove(mesh);mesh.dispose()}
 for(const o of chunk.items)occluded.delete(o)
 for(const walker of chunk.walkers)actors.splice(actors.indexOf(walker),1)
 chunks.delete(chunk.i+','+chunk.j)
}
function stream(immediate=false){
 // A small margin avoids repeated loads when turning on a boundary street.
 const sector=(p,old)=>old!==null&&p>old*chunkSize-7&&p<(old+1)*chunkSize+7?old:Math.floor(p/chunkSize)
 const cx=sector(x,chunkX),cz=sector(z,chunkZ)
 if(cx!==chunkX||cz!==chunkZ){
  chunkX=cx;chunkZ=cz;pending.length=0
  for(const chunk of chunks.values())if(Math.abs(chunk.i-cx)>2||Math.abs(chunk.j-cz)>2)unload(chunk)
  for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){
   if(!chunks.has(i+','+j))pending.push([i,j])
  }
  pending.sort(([a,b],[c,d])=>Math.hypot(a-cx,b-cz)-Math.hypot(c-cx,d-cz))
 }
 while(pending.length){
  const [i,j]=pending[0]
  if(!immediate&&Math.max(Math.abs(i-cx),Math.abs(j-cz))>1)break
  loadChunk(...pending.shift())
 }
 if(pending.length)loadChunk(...pending.shift())
}
function generateCity(nextSeed){
 seed=citySeed=nextSeed
 trafficTime=crossingTime=giants=0
 for(const chunk of chunks.values())unload(chunk)
 for(const mesh of trafficMeshes){scene.remove(mesh);mesh.dispose()}
 objects.length=actors.length=0
 eatenIds.clear();chunkX=chunkZ=null
 zones=[0,1,2,3,4,5,6,7]
 for(let i=7;i>0;i--){
  const j=Math.floor(rand()*(i+1))
  ;[zones[i],zones[j]]=[zones[j],zones[i]]
 }
 buildingActor=true;if(world===0)spawnTraffic();buildingActor=false;owner=null
 trafficMeshes=buildMeshes()
 stream(true)
 moveActors(0)
}
function* nearby(left,right,top,bottom){
 for(let i=Math.floor((left-2)/chunkSize);i<=Math.floor((right+2)/chunkSize);i++)
  for(let j=Math.floor((top-2)/chunkSize);j<=Math.floor((bottom+2)/chunkSize);j++)
   yield* chunks.get(i+','+j)?.items??[]
}
const zero=new T.Matrix4().makeScale(0,0,0)
// Store contact points in the rolling body's local coordinates.
const pickups=[],current=new T.Matrix4(),stickyMeshes=new Map(),transform=new T.Matrix4()
const pickupLimit=512
const stickyMaterial=new T.MeshLambertMaterial({flatShading:true,fog:false})
const pickupSlots=[]
const playerCoat={pickups,stickyMeshes,pickupSlots,dirty:true}
// A spiral distributes the attachment points over the back and sides.
for(let i=0;i<800;i++){
 const y=1-(i+.5)/400,a=i*2.39996323,radius=Math.sqrt(1-y*y)
 const tip=new T.Vector3(radius*Math.sin(a),y,radius*Math.cos(a))
 if(tip.z>.45&&y<.65)continue
 pickupSlots.push({tip,occupied:false,pressure:0,buildingPressure:0})
}
function occupy(slot,used,pickupSlots){
 slot.occupied=used
 for(const other of pickupSlots){
  const overlap=Math.max(0,other.tip.dot(slot.tip)-.85)
  other.pressure+=(used?1:-1)*overlap*1.6
 }
}
function spaceBuildings(slot,sign,pickupSlots){
 for(const other of pickupSlots){
  other.buildingPressure+=sign*20*Math.max(0,other.tip.dot(slot.tip)-.94)
 }
}
function clearPickups(coat=playerCoat){
 const {pickups,pickupSlots}=coat
 pickups.length=0
 for(const slot of pickupSlots){slot.occupied=false;slot.pressure=slot.buildingPressure=0}
 coat.dirty=true
 animatePickups(0,coat)
}
function stickItem(o,who=player){
 const coat=who.coat,{pickups,pickupSlots}=coat
 const {x,z,r}=who
 if(pickups.length===pickupLimit){
  const oldest=pickups.shift()
  occupy(oldest.slot,false,pickupSlots)
  if(oldest.roof)spaceBuildings(oldest.slot,-1,pickupSlots)
 }
 const inverse=coat.body.quaternion.clone().invert()
 const normal=new T.Vector3(o.x-x,Math.min(o.height*.46-r,r*.45),o.z-z).normalize().applyQuaternion(inverse)
 const building=o.kind==='house'||(world!==0&&o.need>=3.5)
 let slot,closest=-Infinity
 for(const candidate of pickupSlots){
  if(candidate.occupied)continue
  const alignment=candidate.tip.dot(normal)-candidate.pressure-(building?candidate.buildingPressure:0)
  if(alignment>closest){closest=alignment;slot=candidate}
 }
 occupy(slot,true,pickupSlots)
 const roof=building?new T.Quaternion().setFromUnitVectors(axis,slot.tip):null
 if(building)spaceBuildings(slot,1,pickupSlots)
 const height=o.kind==='goal'&&!world?21:o.height
 const size=Math.max(height,2*o.r)
 const center=new T.Matrix4().makeTranslation(-o.x,-height*.48,-o.z)
 const parts=o.parts.filter(p=>p.mesh.geometry!==disc).map(p=>({
  g:p.mesh.geometry,color:new T.Color(p.c),matrix:center.clone().multiply(p.matrix)
 }))
 const origin=new T.Vector3(o.x-x,height*.48-r,o.z-z).applyQuaternion(inverse).multiplyScalar(1/(.94*r))
 pickups.push({id:o.id,progress:0,parts,origin,orientation:inverse,size,slot,roof,height})
 coat.dirty=true
}
const locationLocal=new T.Vector3(),uniform=new T.Vector3(),rotationLocal=new T.Quaternion()
function animatePickups(dt,coat=playerCoat){
 if(!coat.dirty)return
 const {body,pickups,stickyMeshes}=coat,r=coat.owner.r
 coat.dirty=false
 // Allocate by the actual number of component meshes, including complex buildings.
 const counts=new Map()
 for(const p of pickups)for(const part of p.parts)counts.set(part.g,(counts.get(part.g)||0)+1)
 for(const [g,count] of counts){
  const prev=stickyMeshes.get(g)
  if(prev&&prev.instanceMatrix.count>=count)continue
  if(prev){body.remove(prev);prev.dispose()}
  const mesh=new T.InstancedMesh(g,stickyMaterial,Math.max(128,T.MathUtils.ceilPowerOfTwo(count)))
  mesh.frustumCulled=false;body.add(mesh);stickyMeshes.set(g,mesh)
 }
 for(const mesh of stickyMeshes.values())mesh.count=0
 const maxSize=Math.min(.79,4.7/Math.sqrt(pickups.length+1))
 for(const p of pickups){
  p.progress=Math.min(1,p.progress+dt/.16)
  if(p.progress<1)coat.dirty=true
  const attach=1-(1-p.progress)**3
  const scale=p.roof?Math.min(.051,.88/p.height):T.MathUtils.clamp(.86*p.size/r,.115,maxSize)/p.size
  const offset=p.roof?1.18+p.height*.48*scale/.94:1.16+scale*p.size*.14
  locationLocal.copy(p.slot.tip).multiplyScalar(offset).lerp(p.origin,1-attach)
  const s=T.MathUtils.lerp(1/r,scale,attach)/.94
  rotationLocal.copy(p.orientation)
  if(p.roof)rotationLocal.slerp(p.roof,attach)
  transform.compose(locationLocal,rotationLocal,uniform.setScalar(s))
  for(const part of p.parts){
   const mesh=stickyMeshes.get(part.g),i=mesh.count++
   mesh.setMatrixAt(i,current.multiplyMatrices(transform,part.matrix))
   mesh.setColorAt(i,part.color)
  }
 }
 for(const mesh of stickyMeshes.values())if(mesh.count){
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
   attr.clearUpdateRanges()
   attr.addUpdateRange(0,mesh.count*attr.itemSize)
   attr.needsUpdate=true
  }
 }
}
let trafficMeshes=[]
function buildMeshes(){
 const meshes=[]
for(const [key,batch] of batches)for(const [g,parts] of batch){
 const mesh=new T.InstancedMesh(g,g===disc?shade:lit,parts.length)
 parts.forEach((p,i)=>{p.mesh=mesh;p.i=i;mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,new T.Color(p.c))})
 meshes.push(mesh)
 if(key==='actors'){
  mesh.frustumCulled=false
  for(const p of parts)p.local=p.matrix.clone()
 }
 scene.add(mesh)
}
 batches.clear();owner=null
 return meshes
}
function hide(o,yes){
 if(o.hidden===yes)return
 o.hidden=yes
 for(const p of o.parts){p.mesh.setMatrixAt(p.i,yes?zero:p.matrix);p.mesh.instanceMatrix.needsUpdate=true}
}

// The face looks back at the player while waiting for the first input.
const hero=new T.Group(),body=new T.Group()
scene.add(hero);hero.add(body)
function piece(g,c,x,y,z,w,h,d,parent=body){
 const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,flatShading:true,fog:false}))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
piece(ball,0xb24324,0,0,0,1.93,1.87,1.93)
const axis=new T.Vector3(0,1,0)
for(let i=0;i<96;i++){
 const y=1-(i+.5)/48, r=Math.sqrt(1-y*y),x=r*Math.sin(i*2.4),z=r*Math.cos(i*2.4)
 if(z>.45&&y<.65)continue
 const m=piece(cone,pick([0xff721d,0xff9632,0xe84c1f]),x*.94,y*.94,z*.94,.48,.59,.48)
 m.quaternion.setFromUnitVectors(axis,new T.Vector3(x,y,z))
}
piece(ball,0xffda93,0,-.08,.54,1.65,1.53,1.14)
for(let s of [-1,1]){
 piece(ball,0x793621,s*.6,.55,.49,.5,.56,.27)
 piece(ball,0xff937d,s*.6,.55,.59,.32,.38,.2)
 piece(ball,0x251932,s*.35,.105,1.03,.22,.33,.15)
 piece(ball,white,s*.35-.03,.17,1.099,.075,.09,.04)
 piece(ball,0xff8461,s*.49,-.13,.99,.24,.13,.09)
 piece(ball,0x713226,s*.46,-.73,.59,.41,.35,.47)
}
piece(ball,0xffefbf,0,-.2,1.02,.72,.56,.54)
piece(ball,0x301c32,0,-.09,1.28,.33,.24,.23)
const smile=piece(new T.TorusGeometry(.11,.022,6,12,Math.PI),ink,0,-.25,1.28,1,1,1)
smile.rotation.z=Math.PI
const foot=new T.Mesh(disc,shade);scene.add(foot);foot.material.color.set(0x231e50)
const sparks=Array.from({length:44},()=>{const p=piece(ball,gold,0,0,0,1,1,1,scene);p.visible=false;return p})
let slot=0,mode='idle',x,z,r,vx,vz,score,time,toastTime,zoom,muted=false,audio
const duration=90
let records=[],nextSound=0,lastSecond=-1,previousZone=-1,south=0,pan=0
try{
 const saved=JSON.parse(localStorage.getItem('cityEater.rounds.v1')||'[]')
 records=saved.filter(v=>Number.isSafeInteger(v.score)&&v.score>=0&&Number.isFinite(v.date)).slice(0,5)
}catch{}
function clock(){
 const left=Math.max(0,Math.ceil(duration-time))
 if(left===lastSecond)return
 lastSecond=left
 $('timer').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 $('timer').style.color=left<=10?'#ff826d':'#fff'
 if(left>0&&left<=10)tone(250)
}
function navigation(){
 const zone=Math.hypot(x,z)<18?8:district(x,z)
 if(zone!==previousZone){
  previousZone=zone
  $('zone').textContent=world?(world+1)+' · '+worlds[world].name:'1 · '+(districts[zone]??'City')
 }
 const targets=[]
 const cx=Math.floor(x/120),cz=Math.floor(z/120)
 for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){
  const [a,b]=goalBlock(i,j)
  if(eatenIds.has('goal:'+a+','+b))continue
  const dx=(roadAt(a,false)+roadAt(a+1,false))/2-x
  const dz=(roadAt(b,true)+roadAt(b+1,true))/2-z
  targets.push({dx,dz,d:Math.hypot(dx,dz)})
 }
 targets.sort((a,b)=>a.d-b.d)
 for(let i=0;i<8;i++){
  const marker=$('m'+i),o=targets[i]
  marker.hidden=!o||o.d>178
  if(o)marker.style.transform='translate('+o.dx*.2+'px,'+o.dz*.2+'px)'
 }
 $('map').style.backgroundPosition=(-x*.2)+'px '+(-z*.2)+'px'
 const nearest=targets[0]
 $('arrow').hidden=level()!==6||!nearest
 if(nearest&&level()===6)$('arrow').style.transform='rotate('+Math.atan2(nearest.dz,nearest.dx)+'rad)'
}
const firstNames=['Neon','Rocket','Turbo','Mint','Pixel','Nova','Lucky','Sunny','Frost','Cosmic','Wild','Jelly','Star']
const lastNames=['Panda','Bolt','Otter','Cat','Fox','Kiwi','Tiger','Bean','Racer','Duck','Moose']
function rivalName(i){
 return firstNames[i*7%firstNames.length]+lastNames[i*3%lastNames.length]+(i*47%97+1)
}
function matchOrder(){
 return [player,...bots].sort((a,b)=>Number(!!a.wait)-Number(!!b.wait)||b.r-a.r)
}
function standings(){
 const order=matchOrder()
 $('rank').textContent='Match rank  #'+(order.indexOf(player)+1)+' of '+order.length
 $('standings').innerHTML=order.map((b,i)=>{
  const mine=b===player
  const size=b.wait?'Out':(b.r*2).toFixed(2)+' m'
  return '<div class="row'+(mine?' mine':'')+'"><span>#'+(i+1)+'</span><b>'+(mine?'You':b.name)+'</b><span>'+size+'</span></div>'
 }).join('')
 $('past').open=false
 $('past').hidden=!records.length
 $('panel').scrollTop=0
}
function leaderboard(done){
 const record=done&&score>(records[0]?.score??0)
 if(done){
  records.unshift({score,date:Date.now()})
  records.sort((a,b)=>b.score-a.score)
  records.length=Math.min(5,records.length)
  try{localStorage.setItem('cityEater.rounds.v1',JSON.stringify(records))}catch{}
 }
 standings()
 $('history').textContent=records.length?records.map((v,i)=>
  (i+1)+'.   '+new Date(v.date).toLocaleDateString('en-GB')+'     ★ '+v.score).join('\n'):''
 $('title').textContent=done?(record?'New record!':'Time’s up'):'Paused'
 $('result').textContent='★ '+score+'    ·    '+$('timer').textContent
}
const keys=new Set(),stick=$('stick'),knob=$('knob')
let pointer=null,ox,oy,dx=0,dz=0
function release(){
 keys.clear();pointer=null;dx=dz=0
 stick.style.cssText='';knob.style.transform=''
 if(mode!=='idle')stick.hidden=true
}
function reset(nextSeed=1+Math.floor(Math.random()*2147483645)){
 const theme=worlds[world]
 food=theme.food
 scene.background.setHex(theme.sky);scene.fog.color.setHex(theme.fog)
 horizon.material.color.setHex(theme.floor)
 clearPickups()
 nextSound=south=pan=0;lastSecond=previousZone=-1
 mode='idle';release();stick.hidden=false
 $('goal').className='opening'
 x=0;z=0;r=zoom=.68;vx=vz=score=time=toastTime=0
 generateCity(nextSeed);navigation()
 hero.visible=foot.visible=true;resetBots()
 clock()
 $('best').textContent='Best '+(records[0]?.score??0)
 body.quaternion.identity()

 for(const p of sparks)p.visible=false
 $('hint').hidden=false;$('pause').disabled=false
 $('hint').textContent=matchMedia('(pointer:coarse)').matches?'Drag to roll':'Drag to roll  •  WASD'
 $('modal').hidden=true;$('toast').textContent=''
 hud()
}
const levels=[0,.91,1.28,1.8,3.5,5.4,7.5]
let food=worlds[0].food
function level(){return levels.findLastIndex(n=>r>=n)}
function hud(){
 const i=level(),lo=levels[i]||.68
 $('points').textContent=score
 $('liveRank').textContent='Rivals '+captures
 $('stuck').textContent='On spikes '+pickups.length+' / '+pickupLimit
 $('stuck').hidden=!pickups.length
 $('size').textContent=food[i]+' · '+(2*r).toFixed(2)+' m'
 $('fill').style.width=(i===6?100:100*(r-lo)/(levels[i+1]-lo))+'%'
 $('goal').textContent=i===6?food[i]+' · '+giants:'Next · '+food[i+1]
}
function unlock(){
 if(!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
}
function tone(hz){
 if(!audio||muted)return
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(hz*1.6,t+.1)
 gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(t+.17)
}
function start(){
 if(mode!=='idle')return
 $('goal').className=''
 unlock();mode='play';last=performance.now();$('pause').disabled=false;$('hint').hidden=stick.hidden=true;sdk?.gameplayStart()
}
function levelCleared(){
 return !defeatedBy&&time>=duration&&matchOrder().indexOf(player)<3
}
function stop(win){
 if(mode!=='play')return
 mode=win?'won':'paused';release();sdk?.gameplayStop()
 leaderboard(win)
 $('modal').hidden=false
 const cleared=win&&levelCleared()
 $('rankingNote').textContent=cleared?'Top 3 · Level complete':'Finish in the top 3 to advance'
 if(win&&!cleared&&!defeatedBy)$('title').textContent='Try for the top 3'
 if(defeatedBy){
  $('title').textContent='Eaten by '+defeatedBy
  tone(140)
 }
 $('result').textContent+='  ·  Rivals eaten '+captures
 showLevelControls(win)
 $('go').textContent=win?(!cleared?'Try again':world===4?'Back to City':'Next level'):'Resume'
 const list=$('standings')
 const mine=list.querySelector?.('.mine')
 if(mine)list.scrollTop=mine.offsetTop-(list.clientHeight-mine.offsetHeight)/2
}
function showLevelControls(done){
 $('levelPicker').hidden=done
 $('replay').hidden=!done||!levelCleared()
 $('levelName').textContent='Level '+(world+1)+' · '+worlds[world].name
 for(let i=0;i<5;i++)$('level'+i).className=i===world?'selected':''
}
function selectWorld(index){
 if(mode!=='paused'&&mode!=='menu')return
 world=index
 reset()
}
for(const [i,theme] of worlds.entries()){
 $('choices').insertAdjacentHTML('beforeend','<button id="level'+i+'">'+(i+1)+' · '+theme.name+'</button>')
 $('level'+i).onclick=()=>selectWorld(i)
}
function pauseMenu(){
 if(mode==='play')return stop(false)
 if(mode!=='idle')return
 mode='menu';release()
 leaderboard(false);showLevelControls(false)
 $('title').textContent='Level select';$('rankingNote').textContent='Ranked by diameter'
 $('go').textContent='Back';$('modal').hidden=false
}
async function finishRound(next){
 if(mode!=='won')return
 if(next!==world&&!levelCleared())next=world
 mode='break'
 $('go').disabled=$('replay').disabled=true
 try{await sdk?.commercialBreak(()=>audio?.suspend())}catch{}
 $('go').disabled=$('replay').disabled=false
 audio?.resume();world=next;reset()
}
$('replay').onclick=()=>finishRound(world)
$('go').onclick=async()=>{
 unlock()
 if(mode==='won')return finishRound((world+1)%worlds.length)
 if(mode==='menu'){
  $('modal').hidden=true;mode='idle';stick.hidden=false
 }else if(mode==='paused'){
  $('modal').hidden=true;mode='play';last=performance.now();sdk?.gameplayStart()
 }
}
$('pause').onclick=pauseMenu
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'×':'♫';unlock();tone(520)}
window.onblur=()=>stop(false)
document.onvisibilitychange=()=>{if(document.hidden)stop(false)}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(pointer!==null||!['idle','play'].includes(mode))return
 const b=stick.getBoundingClientRect(),cx=b.x+b.width/2,cy=b.y+b.height/2
 const onStick=!stick.hidden&&Math.hypot(e.clientX-cx,e.clientY-cy)<b.width/2
 start();pointer=e.pointerId;canvas.setPointerCapture(pointer)
 ox=onStick?cx:e.clientX;oy=onStick?cy:e.clientY
 stick.hidden=false;stick.style.cssText='left:'+ox+'px;top:'+oy+'px;scale:1'
 move(e)
}
function move(e){
 if(pointer!==e.pointerId)return
 const a=e.clientX-ox,b=e.clientY-oy,len=Math.hypot(a,b),scale=len<5?0:1/Math.max(43,len)
 dx=a*scale;dz=b*scale
 knob.style.transform='translate('+dx*38+'px,'+dz*38+'px)'
}
canvas.onpointermove=move
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(pointer===e.pointerId)release()}
window.onkeydown=e=>{
 if(e.code==='Escape')return pauseMenu()
 if(/^[1-5]$/.test(e.key))return selectWorld(Number(e.key)-1)
 if(!/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code))return
 e.preventDefault();start();if(mode==='play')keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
const growthRate=.54
const canEat=(hunter,prey)=>hunter.r>=2*prey.r
function grow(radius,volume){
 // The last few metres require increasingly large pickups.
 const resistance=1+(world===1?7.5:9.5)*(radius/10)**5
 return Math.min(10,Math.cbrt(radius**3+volume*growthRate/resistance))
}
function eat(o){
 const before=level()
 o.eaten=true;hide(o,true);score+=Math.ceil(o.gain*7)
 eatenIds.add(o.id)
 if(o.kind==='goal')giants++
 stickItem(o)
 r=grow(r,o.gain)
 for(let i=0;i<6;i++){
  const p=sparks[slot++%sparks.length]
  p.position.set(x,r,z);p.visible=true;p.life=.42;p.speed=new T.Vector3(rand()*2-1,rand()*1.7+.3,rand()*2-1).multiplyScalar(4*r)
 }
 if(level()>before){$('toast').textContent=food[level()]+'!';toastTime=1.5;tone(880)}
 else if(time>nextSound){tone(330+score%7*45);nextSound=time+.055}
 hud()
 if(o.kind==='goal'){$('toast').textContent='+1,120 ★';toastTime=1.6}
}
// Rivals use the same street objects, car pool and collision rules as the player.
const player={get x(){return x},set x(v){x=v},get z(){return z},set z(v){z=v},get r(){return r}}
player.coat=playerCoat
Object.assign(playerCoat,{body,owner:player})
const bots=[],botAxis=new T.Vector3(),projected=new T.Vector3()
let defeatedBy='',captures=0
function createBot(i,color){
 const root=new T.Group(),shell=new T.Group()
 root.add(shell);scene.add(root)
 piece(ball,color,0,0,0,1.96,1.96,1.96,shell)
 const spikes=new T.InstancedMesh(cone,lit,48)
 for(let j=0;j<48;j++){
  const y=1-(j+.5)/24,d=Math.sqrt(1-y*y)
  const n=new T.Vector3(d*Math.sin(j*2.4),y,d*Math.cos(j*2.4))
  dummy.quaternion.setFromUnitVectors(axis,n)
  dummy.position.copy(n).multiplyScalar(.96);dummy.scale.set(.46,.52,.46);dummy.updateMatrix()
  spikes.setMatrixAt(j,dummy.matrix)
  spikes.setColorAt(j,new T.Color(color).lerp(new T.Color(white),j%3===0?.34:.08))
 }
 shell.add(spikes)
 for(const s of [-1,1]){
  piece(ball,white,s*.31,.1,.91,.58,.7,.39,shell)
  piece(ball,ink,s*.31,.1,1.09,.28,.41,.13,shell)
 }
 const shadowMesh=new T.Mesh(disc,shade);scene.add(shadowMesh)
 $('names').insertAdjacentHTML('beforeend','<div class="botName" id="bot'+i+'"></div>')
 $('map').insertAdjacentHTML('beforeend','<span class="botDot" id="pin'+i+'"></span>')
 const bot={i,root,shell,shadowMesh,label:$('bot'+i),pin:$('pin'+i)}
 bot.coat={body:shell,owner:bot,pickups:[],stickyMeshes:new Map(),dirty:false,
  pickupSlots:pickupSlots.map(({tip})=>({tip,occupied:false,pressure:0,buildingPressure:0}))}
 return bot
}
const startArenaRadius=52
function botRange(){
 return T.MathUtils.lerp(startArenaRadius,100,T.MathUtils.clamp((r-.68)/(10-.68),0,1))
}
const viewVolume=new T.Frustum(),viewMatrix=new T.Matrix4(),spawnBounds=new T.Sphere()
function inView(px,pz,size){
 spawnBounds.center.set(px,size,pz)
 spawnBounds.radius=2.3*size+2
 return viewVolume.intersectsSphere(spawnBounds)
}
function placeBot(b,initial=false,returning=false){
 // Use intersections and mid-block streets. Both ends of any relocation stay off camera.
 const opening=initial&&openingGroup[b.i]
 const angle=(citySeed%360)*Math.PI/180+(b.i-openingGroup.length)*Math.PI*2/(bots.length-openingGroup.length)
 const size=returning?b.r:.68
 const arenaRadius=botRange(),scale=arenaRadius/startArenaRadius
 const cells=Math.ceil((arenaRadius+12)/12)
 const speed=Math.hypot(vx,vz)||1
 let best=-Infinity,spot
 if(opening)spot={x:opening[0],z:opening[1]}
 else for(let u=-cells;u<=cells;u++)for(let v=-cells;v<=cells;v++){
  if(u%2&&v%2)continue
  const px=roadAt(Math.round(x/24)+Math.floor(u/2),false)+(u%2?12:0)
  const pz=roadAt(Math.round(z/24)+Math.floor(v/2),true)+(v%2?12:0)
  const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz)
  if(d<22*scale+r+size||d>arenaRadius-2||(!initial&&inView(px,pz,size+1)))continue
  let gap=100
  for(const other of bots)if(other!==b&&!other.wait)gap=Math.min(gap,Math.hypot(px-other.x,pz-other.z)-other.r)
  if(gap<9+size)continue
  const alignment=(Math.cos(angle)*dx+Math.sin(angle)*dz)/d
  const ahead=(vx*dx+vz*dz)/speed
  const value=initial?alignment*48-Math.abs(d-32*scale)+rand()*5:
   .85*ahead-.42*dz-.75*Math.abs(d-30*scale)+Math.min(18,gap)*.45+rand()*6
  if(value>best){best=value;spot={x:px,z:pz}}
 }
 if(returning){
  b.retry=.6
  if(spot)Object.assign(b,spot,{vx:0,vz:0,think:0,stuck:0,retry:2})
  return
 }
 if(!spot){b.wait=.3;return}
 Object.assign(b,spot,{r:.68,vx:0,vz:0,ax:0,az:0,think:0,stuck:0,wait:0,retry:0})
 if(opening){
  b.ax=Math.sin(opening[2]);b.az=-Math.cos(opening[2])
  b.think=opening[3]
 }
 b.shell.quaternion.identity()
 clearPickups(b.coat)
}
function botSpeed(b){
 return (6+2.55*Math.min(b.r,r))*(.84+.008*b.i)
}
function sizeBoard(){
 const order=matchOrder().filter(b=>!b.wait)
 const place=order.indexOf(player)+1
 const leaders=order.slice(0,5)
 if(place>5)leaders.push(player)
 const html=leaders.map((b,i)=>{
  const mine=b===player
  return '<div class="standing'+(mine?' you':'')+(i===5?' separate':'')+'"><span>'+(mine?place:i+1)+'</span><b>'+(mine?'You':b.name)+'</b><span>'+(b.r*2).toFixed(2)+'</span></div>'
 }).join('')
 if(html!==lastBoard){
  $('leaders').innerHTML=html;lastBoard=html
 }
}
let lastBoard=''
function resetBots(){
 defeatedBy='';captures=0
 if(!bots.length){
  const palette=[0x643cff,0xe93190,0x04bf8e,0x1895ff,0xe63742,0x00acc7,0x8abc21,0xc932fb,0xffbb13,0x4455ec]
  palette.forEach((c,i)=>bots.push(createBot(i,c)))
 }
 for(const b of bots)b.wait=1
 for(const b of bots){
  b.name=rivalName(citySeed%100+b.i)
  placeBot(b,true)
 }
 sizeBoard()
}
function chooseDirection(b){
 b.think=.18+rand()*.13
 let best=-Infinity,tx=0,tz=0
 const reach=14+b.r
 for(const o of nearby(b.x-reach,b.x+reach,b.z-reach,b.z+reach)){
  if(o.eaten||o.need>b.r)continue
  const dx=o.x-b.x,dz=o.z-b.z,d=Math.hypot(dx,dz)
  if(d>reach)continue
  const utility=Math.sqrt(o.gain+.15)/(d+1.6)+.012*(dx*b.ax+dz*b.az)/(1+d)
  if(utility>best){best=utility;tx=dx;tz=dz}
 }
 if(best===-Infinity){
  tx=Math.round(b.x/24)*24-b.x;tz=Math.round(b.z/24)*24-b.z
  if(Math.abs(tx)<Math.abs(tz))tz=b.az<0?-24:24
  else tx=b.ax<0?-24:24
 }
 let priority=0
 for(const other of [player,...bots]){
  if(other===b||other.wait||other.r===b.r)continue
  const dx=other.x-b.x,dz=other.z-b.z,dist=Math.hypot(dx,dz)
  const danger=canEat(other,b)
  if(!danger&&!canEat(b,other))continue
  if(!danger&&other===player&&time<5)continue
  const range=(danger?6:9)+b.r+other.r
  const weight=(1-dist/range)*(danger?2:1)
  if(weight>priority){
   priority=weight;tx=danger?-dx:dx;tz=danger?-dz:dz
  }
 }
 // Aim for different points across the road ahead, leaving space for the player.
 const phase=time*.51+b.i*2.4
 const focusX=x+vx*.86+Math.sin(phase)*(6+r)
 const focusZ=z+vz*.68-10-r*1.3+Math.cos(phase)*5
 const inwardX=focusX-b.x,inwardZ=focusZ-b.z,d=Math.hypot(inwardX,inwardZ)
 const range=Math.hypot(x-b.x,z-b.z)
 if(d>0){
  const scale=botRange()/startArenaRadius
  const travel=T.MathUtils.smoothstep(d/scale,8+2*(b.i%3),24+2*(b.i%3))
  const balance=Math.max(travel*(priority>0?.25:.86),T.MathUtils.smoothstep(range/scale,32,48))
  const length=Math.hypot(tx,tz)||1
  tx=tx/length*(1-balance)+balance*inwardX/d
  tz=tz/length*(1-balance)+balance*inwardZ/d
 }
 if(b.stuck>.42){
  const angle=Math.atan2(tz,tx)+(rand()<.5?1:-1)*1.95
  tx=Math.cos(angle);tz=Math.sin(angle);b.think=.72;b.stuck=0
 }
 const length=Math.hypot(tx,tz)||1
 b.ax=tx/length;b.az=tz/length
}
function takeObject(who,o){
 if(o.eaten)return
 if(who===player){eat(o);return}
 o.eaten=true;hide(o,true);eatenIds.add(o.id)
 stickItem(o,who)
 who.r=grow(who.r,o.gain)
}
function stickRival(b,winner){
 // Capture the rival's pose before reusing its model for a new spawn.
 b.root.position.set(b.x,b.r,b.z)
 b.root.scale.setScalar(b.r)
 b.root.updateMatrixWorld(true)
 const parts=[]
 for(const mesh of b.shell.children){
  if(mesh.material===stickyMaterial)continue
  if(mesh.isInstancedMesh){
   for(let i=0;i<mesh.count;i++){
    const matrix=new T.Matrix4(),color=new T.Color()
    mesh.getMatrixAt(i,matrix);mesh.getColorAt(i,color)
    parts.push({mesh,matrix:matrix.premultiply(mesh.matrixWorld),c:color})
   }
  }else parts.push({mesh,matrix:mesh.matrixWorld,c:mesh.material.color})
 }
 stickItem({kind:'rival',id:'rival:'+captures,x:b.x,z:b.z,height:b.r*2,r:b.r,parts},winner)
}
function duel(a,b){
 if(a.wait||b.wait)return
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
 if(d>=a.r+b.r)return
 const [big,small]=a.r>b.r?[a,b]:[b,a]
 if(!canEat(big,small)){
  // Deflect comparable rivals without letting them push the player into buildings.
  const push=a.r+b.r-d+.001,ux=d?dx/d:1,uz=d?dz/d:0
  const share=a===player?0:b===player?1:.5
  a.x-=ux*push*share;a.z-=uz*push*share
  b.x+=ux*push*(1-share);b.z+=uz*push*(1-share)
  return
 }
 const gain=small.r**3*.76
 if(small!==player)stickRival(small,big)
 if(big===player){
  r=grow(r,gain)
  const bonus=Math.round(100+small.r*65)
  score+=bonus;captures++
  $('toast').textContent=small.name+'  +'+bonus+' ★';toastTime=1.6;tone(920);hud()
 }else big.r=grow(big.r,gain)
 if(small===player){
  defeatedBy=big.name
  hero.visible=foot.visible=false
  draw(0,0);stop(true)
  return
 }
 small.wait=3
}
function updateBots(dt){
 const arenaRadius=botRange()
 for(const b of bots){
  if(b.wait>0){
   b.wait=Math.max(0,b.wait-dt)
   if(!b.wait)placeBot(b)
   continue
  }
  b.retry-=dt
  if(b.retry<=0&&Math.hypot(b.x-x,b.z-z)>arenaRadius*.75&&
     (b.x-x)*vx+(b.z-z)*vz<0&&!inView(b.x,b.z,b.r+1))placeBot(b,false,true)
  if((b.think-=dt)<=0)chooseDirection(b)
  const oldX=b.x,oldZ=b.z,speed=botSpeed(b)
  const blend=1-Math.exp(-7*dt)
  b.vx+=(b.ax*speed-b.vx)*blend;b.vz+=(b.az*speed-b.vz)*blend
  b.x+=b.vx*dt;b.z+=b.vz*dt
  collideCity(b)
  const distance=Math.hypot(b.x-oldX,b.z-oldZ)
  b.stuck=distance<speed*dt*.2?b.stuck+dt:0
  if(distance>.00001)b.shell.rotateOnWorldAxis(botAxis.set(b.z-oldZ,0,oldX-b.x).normalize(),distance/b.r)
  duel(player,b)
  if(mode!=='play')return
  for(let i=0;i<b.i;i++)duel(b,bots[i])
 }
 // A collision can also push an earlier rival across the boundary.
 for(const b of bots){
  const range=Math.hypot(b.x-x,b.z-z)
  if(!b.wait&&range>arenaRadius){
   b.x=x+(b.x-x)*arenaRadius/range
   b.z=z+(b.z-z)*arenaRadius/range
   b.think=0
  }
 }
}
function drawBots(dt){
 camera.updateMatrixWorld()
 viewVolume.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 sizeBoard()
 const labels=[]
 for(const b of bots){
  const visible=!b.wait&&inView(b.x,b.z,b.r)
  b.root.visible=b.shadowMesh.visible=visible
  b.label.hidden=true;b.pin.hidden=!!b.wait
  if(b.wait)continue
  const color=canEat(b,player)?'#ff6469':canEat(player,b)?'#88f852':'#fff'
  b.pin.style.background=color
  b.pin.style.transform='translate('+(b.x-x)*.2+'px,'+(b.z-z)*.2+'px)'
  if(!visible){
   if(b.coat.dirty)for(const p of b.coat.pickups)p.progress=1
   continue
  }
  b.root.position.set(b.x,b.r,b.z);b.root.scale.setScalar(b.r)
  animatePickups(dt,b.coat)
  b.shadowMesh.position.set(b.x,.073,b.z);b.shadowMesh.scale.set(2.35*b.r,.005,1.9*b.r)
  if(Math.hypot(b.x-x,b.z-z)>60+b.r*3)continue
  projected.set(b.x,b.r*2.25+.18,b.z).project(camera)
  if(Math.abs(projected.x)>.98||Math.abs(projected.y)>.94||Math.abs(projected.z)>1)continue
  const intro=mode==='idle'&&b.i<openingGroup.length
  const margin=intro?44:78
  let left=T.MathUtils.clamp((projected.x+1)*innerWidth/2,margin,innerWidth-margin)
  let top=(1-projected.y)*innerHeight/2
  if(intro){
   // Keep the two centre names side by side, beneath the objective.
   const gap=innerWidth<=550?46:57
   if(b.i>=2)left=innerWidth/2+Math.sign(b.x)*Math.max(gap,Math.abs(left-innerWidth/2))
   top+=innerHeight*.012
  }else for(const other of labels)if(Math.abs(left-other.left)<150&&Math.abs(top-other.top)<24)top=other.top-25
  if(!intro&&(top<90||Math.abs(left-innerWidth/2)<74&&top<145))continue
  labels.push({left,top})
  b.label.hidden=false
  b.label.style.left=left+'px';b.label.style.top=top+'px';b.label.style.color=color
  b.label.textContent=intro?b.name:b.name+' · '+(b.r*2).toFixed(2)+' m'
 }
}
const rollAxis=new T.Vector3()
function tick(dt){
 if((toastTime-=dt)<=0)$('toast').textContent=''
 const key=(a,b)=>Number(keys.has('Key'+a)||keys.has('Arrow'+b))
 const ax=dx+key('D','Right')-key('A','Left'),az=dz+key('S','Down')-key('W','Up')
 const speed=(6+2.55*r)/Math.max(1,Math.hypot(ax,az)),f=1-Math.exp(-14*dt)
 vx+=(ax*speed-vx)*f;vz+=(az*speed-vz)*f
 const oldX=x,oldZ=z
 x+=vx*dt;z+=vz*dt
 moveActors(dt);collideCity(player)
 updateBots(dt)
 if(mode!=='play')return
 const distance=Math.hypot(x-oldX,z-oldZ)
 if(distance>.00001)body.rotateOnWorldAxis(rollAxis.set(z-oldZ,0,oldX-x).normalize(),distance/r)
 for(const p of sparks)if(p.visible){
  p.life-=dt;p.visible=p.life>0;p.position.addScaledVector(p.speed,dt);p.speed.y-=dt*r*17;p.scale.setScalar(p.life*r*.42)
 }
}
const occluded=new Set()
const horizon=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.MeshLambertMaterial({color:0x7487a1}))
horizon.rotation.x=-Math.PI/2
scene.add(horizon)
function draw(dt,t){
 animatePickups(dt)
 horizon.position.set(x,0,z)
 const idle=mode==='idle'
 renderActors()
 zoom+=(r-zoom)*(1-Math.exp(-7*dt))
 hero.scale.setScalar(r*.94);hero.position.set(x,r*1.02+(idle?.06*Math.sin(t*3):0),z)
 foot.position.set(x,.075,z);foot.scale.set(2.4*r,.005,1.9*r)
 const dist=3.3+zoom*(camera.aspect<.8?6:5)
 const follow=1-Math.exp(-5*dt)
 south+=(Math.max(0,vz/(6+2.55*r))-south)*follow
 pan+=(vx/(6+2.55*r)-pan)*follow
 // Keep depth precision as the camera pulls back.
 camera.near=dist*.065
 camera.updateProjectionMatrix()
 camera.position.set(x+pan*dist*.18,dist*(.64+.42*south),z+dist*(1+.09*south))
 camera.lookAt(x+pan*dist*.18,r*.94+dist*.14,z+dist*.42*south)
 scene.fog.density=.018/Math.sqrt(1+zoom*.065)
 for(const chunk of chunks.values()){
  const visible=Math.hypot((chunk.i+.5)*chunkSize-x,(chunk.j+.5)*chunkSize-z)<165+zoom*7
  for(const mesh of chunk.meshes)mesh.visible=visible
 }
 for(const o of occluded)if(!o.eaten)hide(o,false)
 occluded.clear()
 for(const o of nearby(x-26,x+26,z,z+dist*1.1+5)){
  if(o.eaten||o.height<1)continue
  const b=o.z-z
  hide(o,b>0&&b<dist*1.1+o.r&&Math.abs(o.x-x-pan*b*.18)<o.r+r*.7&&o.height>r+(b-o.r)*(.46+.42*south))
  if(o.hidden)occluded.add(o)
 }
 navigation()
 drawBots(dt)
 renderer.render(scene,camera)
}
let last=0
function frame(ms){
 const elapsed=Math.max(0,(ms-last)/1000),dt=Math.min(.08,elapsed);last=ms
 if(mode==='idle'||mode==='play')stream()
 if(mode==='idle')moveActors(dt)
 if(mode==='play'){
  time+=elapsed;clock()
  if(time>=duration)stop(true)
  const n=Math.ceil(dt*60)
  for(let i=0;i<n&&mode==='play';i++)tick(dt/n)
 }
 if(mode==='idle'||mode==='play')draw(dt,ms/1000)
 requestAnimationFrame(frame)
}
for(let i=0;i<8;i++)$('map').insertAdjacentHTML('beforeend','<i id="m'+i+'"></i>')
reset()
ready.then(()=>{draw(0,0);sdk?.gameLoadingFinished();requestAnimationFrame(frame)})
