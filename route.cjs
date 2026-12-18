require('./simulation.cjs')(`
const layouts=new Set()
for(const id of [1,129,81142,3945,7361,909,4032,19303]){
 reset(id)
 assert([...nearby(-10,10,-10,10)].filter(o=>o.need===0&&Math.hypot(o.x,o.z)<10).length>=20)
 assert(bots.every(b=>b.r===r&&!b.wait))
 assert(bots.slice(0,4).every(b=>b.z<0&&Math.hypot(b.x,b.z)<7))
 assert(bots.slice(4).every(b=>Math.hypot(b.x,b.z)>=22&&Math.hypot(b.x,b.z)<=50))
 assert(bots.every(b=>botSpeed(b)<6+2.55*r))
 assert.equal(chunks.size,25)
 layouts.add(JSON.stringify(chunks.get('0,0').items.map(o=>o.kind)))
 const vehicles=actors.filter(o=>o.kind==='car'),people=actors.filter(o=>o.kind==='walker')
 assert.equal(vehicles.length,272)
 assert(people.length>130)
 const positions=actors.map(o=>[o.x,o.z])
 start();moveActors(.3)
 renderActors()
 assert(actors.every((o,i)=>Math.hypot(o.x-positions[i][0],o.z-positions[i][1])>.00001))
 assert(vehicles.every(o=>Math.abs(Math.abs((o.horizontal?o.z:o.x)-o.road)-2.52)<.001))
 assert([...chunks.values()].every(c=>c.meshes.every(mesh=>mesh.parent===scene)))
}
assert.equal(layouts.size,8)
for(world=0;world<5;world++){
 reset(129);draw(0,0)
 assert(bots.slice(0,4).every(b=>b.root.visible&&!b.label.hidden))
 start()
 for(let i=0;i<60;i++)tick(1/60)
 const [left,right,a,b]=bots
 console.log(worlds[world].name,bots.slice(0,4).map(bot=>[bot.x.toFixed(1),bot.z.toFixed(1)]))
 assert(left.x < -5 && right.x > 5 && a.z < -9 && b.z < -9 && a.x < -1 && b.x > 1)
}
world=0
reset(129)
for(const [size,limit] of [[.68,52],[4,69.1],[5.34,76],[10,100]]){
 r=zoom=size
 assert(Math.abs(botRange()-limit)<.05)
 draw(.1,0)
 for(const b of bots){
  placeBot(b)
  assert(!b.wait&&!inView(b.x,b.z,b.r))
  assert(Math.hypot(b.x-x,b.z-z)<=botRange())
 }
 if(size===10)assert(bots.some(b=>Math.hypot(b.x-x,b.z-z)>52))
}
reset(129);start()
for(let i=0;i<420;i++){
 x+=.27
 stream()
 const old=bots.map(b=>[b.x,b.z,b.wait])
 updateBots(1/60)
 for(const b of bots)if(!b.wait){
  assert(Math.hypot(b.x-x,b.z-z)<=52.0001)
  if(!old[b.i][2])assert(Math.hypot(b.x-old[b.i][0],b.z-old[b.i][1])<5)
 }
}
for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]]){
 reset(129);start();dx=a;dz=b
 for(let i=0;i<180;i++)tick(1/60)
 console.log(x,z,r,score)
 assert(x*a+z*b>18&&r===.68&&score===0)
}
reset(129);start()
assert.equal(new Set(bots.map(b=>b.name)).size,10)
draw(.01,0)
const starts=bots.map(b=>[b.x,b.z,b.r])
for(let i=0;i<120;i++)tick(1/60)
assert(bots.some((b,i)=>b.r>starts[i][2]))
assert(bots.some((b,i)=>Math.hypot(b.x-starts[i][0],b.z-starts[i][1])>3))
const victim=bots[0],foodObject=chunks.get('0,0').items.find(o=>!o.eaten&&o.need===0)
takeObject(victim,foodObject)
animatePickups(.2,victim.coat)
assert(victim.coat.pickups.some(p=>p.id===foodObject.id))
assert([...victim.coat.stickyMeshes.values()].some(m=>m.parent===victim.shell&&m.count))
const beforeScore=score
takeObject(player,foodObject)
assert(foodObject.eaten&&foodObject.hidden&&score===beforeScore)
Object.assign(victim,{x,z,r,wait:0})
duel(player,victim)
assert(!victim.wait&&mode==='play')
Object.assign(victim,{x,z,r:r/1.99})
duel(player,victim)
assert(!victim.wait&&mode==='play'&&Math.hypot(victim.x-x,victim.z-z)>=r+victim.r)
Object.assign(victim,{x,z,r:r/2})
const beforeRadius=r
duel(player,victim)
assert(victim.wait>0&&captures===1&&score>beforeScore&&r>beforeRadius)
assert.equal(pickups.at(-1).id,'rival:0')
assert(pickups.at(-1).parts.length>48)
victim.wait=.01
updateBots(.02)
assert(!victim.wait&&Math.hypot(victim.x-x,victim.z-z)>12)
assert(!inView(victim.x,victim.z,victim.r)&&victim.coat.pickups.length===0)
Object.assign(victim,{x,z,r:r*1.99})
duel(player,victim)
assert(mode==='play'&&!victim.wait)
Object.assign(victim,{x,z,r:r*2})
duel(player,victim)
assert(mode==='won'&&defeatedBy===victim.name&&records[0].score===score)
assert($('title').textContent.includes(victim.name))
await $('go').onclick()
assert.equal(captures,0)
assert(hero.visible&&foot.visible)
reset(129);start();draw(.01,0)
const returning=bots[0]
Object.assign(returning,{x:0,z:45,r:1.75})
vx=0;vz=-7
assert(!inView(returning.x,returning.z,returning.r))
const heldBefore=returning.coat
updateBots(1/60)
assert(returning.z<40&&!inView(returning.x,returning.z,returning.r))
assert(returning.coat===heldBefore&&returning.r===1.75)
for(const place of [1,2,3,4,11]){
 world=0
 reset(129);start()
 r=2
 for(let i=0;i<place-1;i++)bots[i].r=3
 time=duration
 stop(true)
 assert.equal(matchOrder().indexOf(player)+1,place)
 assert.equal(levelCleared(),place<=3)
 assert.equal($('go').textContent,place<=3?'Next level':'Try again')
 await $('go').onclick()
 assert.equal(world,place<=3?1:0)
}
world=0
events.length=0;records=[]
reset(129);start()
// Keep the original solo route deterministic while testing chunk restoration.
for(const b of bots)b.wait=1e6
function drive(tx,tz){
 for(let i=0;i<900;i++){
  const d=Math.hypot(tx-x,tz-z)
  if(d<.6)break
  dx=(tx-x)/d;dz=(tz-z)/d;stream();tick(1/60);animatePickups(1/60)
 }
 console.log(x.toFixed(1),z.toFixed(1),r.toFixed(2),food[level()],score)
}
// Seek food away from the straight starting street before testing the long route.
for(let k=0;k<8&&r<.91;k++){
 const foods=[...nearby(x-38,x+38,z-38,z+38)].filter(o=>!o.eaten&&o.need===0)
 foods.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))
 drive(foods[0].x,foods[0].z)
}
assert(r>.68)
drive(0,-19)
drive(-3,-19)
drive(0,0)
drive(24,0)
drive(24,24)
drive(-24,24)
drive(-24,-24)
drive(24,-24)
drive(12,-12)
drive(-12,-12)
drive(100,0)
drive(100,-100)
drive(156,-50)
drive(156,12)
drive(132,-132)
assert(r>.91)
const original=chunks.get('0,0')
const checkItem=original.items.find(o=>o.need===0)
if(!checkItem.eaten)takeObject(player,checkItem)
const signature=original.items.map(o=>[o.kind,o.x,o.z])
const eaten=original.items.filter(o=>o.eaten).map(o=>o.id)
assert(eaten.length>0)
for(const pos of [[410,-130],[700,-130],[700,-450],[400,-450],[100,-450],[0,-130],[0,0]])drive(...pos)
assert.notEqual(chunks.get('0,0'),original)
assert.deepEqual(signature,chunks.get('0,0').items.map(o=>[o.kind,o.x,o.z]))
assert(chunks.get('0,0').items.filter(o=>eaten.includes(o.id)).every(o=>o.eaten))
assert(chunks.size<=25)
drive(-260,48)
drive(-480,48)
const goal=[...chunks.values()].flatMap(c=>c.items).find(o=>o.kind==='goal'&&!o.eaten)
drive(goal.x,goal.z)
assert(r>=7.5&&giants>0)
assert.equal(pickups.length,512)
assert.equal(new Set(pickups.map(p=>p.slot)).size,512)
assert.deepEqual(pickups.map(p=>p.id),[...eatenIds].slice(-512))
assert([...stickyMeshes.values()].some(mesh=>mesh.parent===body&&mesh.count>0))
const held=pickups.map(p=>p.id)
animatePickups(120)
assert.deepEqual(pickups.map(p=>p.id),held)
const buildings=pickups.filter(p=>p.roof)
assert(buildings.some(p=>p.height<=11)&&buildings.some(p=>p.height>11))
for(const p of buildings)assert(axis.clone().applyQuaternion(p.roof).dot(p.slot.tip)>.9999)
const extra=[...chunks.values()].flatMap(c=>c.items).find(o=>!o.eaten)
stickItem(extra)
animatePickups(1)
assert.deepEqual(pickups.map(p=>p.id),[...held.slice(1),extra.id])
assert([...stickyMeshes.values()].every(mesh=>mesh.count<=mesh.instanceMatrix.count))
console.log('giants',giants,'collected',eatenIds.size)
assert(actors.some(o=>o.kind==='car'&&o.eaten))
assert(actors.every(o=>o.kind!=='walker'||!o.eaten))
assert.equal(mode,'play')
assert.equal(duration,90)
assert.equal(matchOrder().length,11)
assert(grow(1,1)<Math.cbrt(1.85))
time=89.99
frame(last+30)
assert.equal(mode,'won')
assert.equal(records[0].score,score)
await $('go').onclick()
assert.equal(mode,'idle')
assert.equal(score,0)
assert.equal(pickups.length,0)
assert([...stickyMeshes.values()].every(mesh=>mesh.count===0))
assert(objects.every(o=>!o.eaten))
assert.deepEqual(events,['start','stop','break'])
for(const n of [30,200,120,1,39,90]){score=n;leaderboard(true)}
assert.deepEqual(records.slice(1).map(v=>v.score),[200,120,90,39])
for(world=1;world<worlds.length;world++){
 reset(129)
 assert.equal(actors.length,0)
 assert.equal(chunks.size,25)
 const items=[...chunks.values()].flatMap(c=>c.items)
 assert(items.filter(o=>o.need===0&&Math.hypot(o.x,o.z)<10).length>=20)
 assert(levels.every(n=>items.some(o=>o.need===n)))
 start()
 dz=-1
 for(let i=0;i<180;i++)tick(1/60)
 console.log(worlds[world].name,z,r,score)
 assert(z < -18 && score===0 && r===.68)
 x=640;z=-390;stream(true)
 assert.equal(chunks.size,25)
 assert([...chunks.values()].every(c=>c.items.length>0))
}
`)

