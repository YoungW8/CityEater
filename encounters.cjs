// Sample projected rival positions after the opening, on a fixed mobile camera route.
require('./simulation.cjs')(`
for(const straight of [false,true]){
 let seen=0,total=0
 for(world=0;world<5;world++){
  reset(129);start();r=zoom=1.5
  for(let f=0;f<900&&mode==='play';f++){
   time=f/30
   const dir=straight?0:Math.floor(f/150)*Math.PI/2
   vx=9.6*Math.sin(dir);vz=-9.6*Math.cos(dir)
   x+=vx/30;z+=vz/30
   stream();moveActors(1/30);updateBots(1/30)
   if(f%6===0){
    draw(.2,time)
    if(time<3)continue
    total++
    if(bots.some(b=>{
     if(b.wait||Math.hypot(b.x-x,b.z-z)>36)return false
     const p=b.root.position.clone().project(camera)
     return p.z>0&&p.z<1&&Math.abs(p.x)<.95&&Math.abs(p.y)<.8
    }))seen++
   }
  }
 }
 console.log(straight?'straight':'turns',seen,total,(100*seen/total).toFixed(1)+'%')
}
`)
