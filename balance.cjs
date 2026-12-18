// Run "node balance.cjs --bots" for live competition instead of solo mode.
// Only this test extends the clock to 120 seconds.
require('./simulation.cjs')(`
const competitive=process.argv.includes('--bots')
for(const seedValue of [129,3945,7361]){
 for(world=0;world<5;world++){
  reset(seedValue);start()
  if(!competitive)for(const b of bots)b.wait=1e6
  const count=[...chunks.values()].reduce((s,c)=>s+c.items.length,0)
  const sizes=[]
  let angle=-Math.PI/2,stalled=0,prevX=0,prevZ=0,cap=null,escape=0,lastScore=0,noFood=0
  for(let frame=0;frame<3600;frame++){
   time=frame/30
   if(frame%5===0){
    const moved=Math.hypot(x-prevX,z-prevZ)
    prevX=x;prevZ=z
    stalled=moved<.45?stalled+1:0
    noFood=score===lastScore?noFood+1:0;lastScore=score
    if(stalled>1||noFood>32){angle+=2.15+rand();stalled=noFood=0;escape=7}
    else if(escape>0)escape--
    else{
     let best=0,target=angle
     for(const o of nearby(x-30,x+30,z-30,z+30)){
      if(o.eaten||o.need>r)continue
      const a=o.x-x,b=o.z-z,d=Math.hypot(a,b)
      if(!d||d>31)continue
      const match=(a*Math.cos(angle)+b*Math.sin(angle))/d
      const value=Math.sqrt(o.gain+.08)*(1+.45*match)/Math.max(1,d-r-o.r+1)
      if(value>best){best=value;target=Math.atan2(b,a)}
     }
     angle=target
    }
    dx=Math.cos(angle);dz=Math.sin(angle)
   }
   stream();tick(1/30)
   if(mode!=='play'){sizes.push('out at '+time.toFixed(1));break}
   if(r===10&&cap===null)cap=time.toFixed(1)
   if((frame+1)%900===0)sizes.push((r*2).toFixed(2))
  }
  console.log(seedValue,worlds[world].name,count,sizes.join(' / '),'cap',cap)
 }
}
`)
