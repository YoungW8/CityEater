const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'ru-RU'})
 const errors=[]
 await p.addInitScript(()=>{
  const raf=window.requestAnimationFrame.bind(window)
  window.shift=0
  window.requestAnimationFrame=fn=>raf(t=>fn(t+window.shift))
 })
 p.on('pageerror',err=>errors.push(err.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/CityEater.html').href)
 await p.waitForTimeout(600)
 assert.equal(await p.locator('#timer').innerText(),'1:30')
 assert.equal(await p.locator('#leaders .standing').count(),5)
 assert.equal(await p.locator('#leaders .you b').innerText(),'You')
 assert((await p.locator('#leaders .standing span:last-child').allInnerTexts()).every(s=>s==='1.36'))
 await p.waitForFunction(()=>[0,1,2,3].every(i=>!document.getElementById('bot'+i).hidden))
 await p.screenshot({path:'test-mobile.png'})
 assert.equal(await p.locator('.botName').count(),10)
 const c=await p.context().newCDPSession(p)
 const touch=(type,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:195,y}]:[]})
 await touch('touchStart',700);await touch('touchMove',560)
 await p.waitForFunction(()=>document.querySelector('#timer').textContent==='1:29')
 assert.equal(await p.locator('#points').innerText(),'0')
 await touch('touchEnd')
 await p.locator('#pause').click()
 assert(await p.locator('#modal').isVisible())
 await p.screenshot({path:'test-pause.png'})
 const paused=await p.locator('#timer').innerText()
 await p.evaluate(()=>window.shift=2000)
 await p.waitForTimeout(300)
 assert.equal(await p.locator('#timer').innerText(),paused)
 await p.evaluate(()=>window.shift=0)
 await p.locator('#go').click()
 await p.setViewportSize({width:960,height:540})
 await p.keyboard.down('w')
 await p.waitForTimeout(1200)
 await p.keyboard.up('w')
 await p.screenshot({path:'test-wide.png'})
 console.log(await p.locator('body').innerText(),errors)
 await p.evaluate(()=>window.shift=91000)
 await p.locator('#modal').waitFor()
 assert.equal(await p.locator('#timer').innerText(),'0:00')
 assert.equal(await p.locator('#standings .row').count(),11)
 assert.deepEqual(await p.locator('#leaders .standing b').allTextContents().then(names=>names.slice(0,5)),(await p.locator('#standings .row b').allTextContents()).slice(0,5))
 assert.match(await p.locator('#rank').innerText(),/Match rank  ?#[0-9]+ of 11/)
 assert.equal(await p.locator('.mine b').innerText(),'You')
 assert(!(await p.locator('body').innerText()).match(/[а-яё]/i))
 await p.screenshot({path:'test-results.png'})
 const points=await p.locator('#points').innerText()
 const advanced=(await p.locator('#go').innerText())==='Next level'
 if(advanced)assert.match(await p.locator('.mine span:first-child').innerText(),/^#[123]$/)
 await p.locator('summary').click()
 assert((await p.locator('#history').innerText()).includes('★ '+points))
 const map=()=>p.locator('#map i').evaluateAll(nodes=>nodes.map(el=>el.style.transform))
 const before=await map()
 await p.locator('#go').click()
 await p.locator('#modal').waitFor({state:'hidden'})
 await p.waitForFunction(advanced=>document.querySelector('#zone').textContent.startsWith(advanced?'2 ·':'1 ·'),advanced)
 assert.notDeepEqual(await map(),before)
 assert.equal(await p.locator('#timer').innerText(),'1:30')
 assert.equal(await p.locator('#points').innerText(),'0')
 await p.reload()
 assert.equal(await p.locator('#best').innerText(),'Best '+points)
 for(const i of [1,2,3,4,0]){
  await p.locator('#pause').click()
  if(i===2)await p.keyboard.press('3')
  else await p.locator('#level'+i).click()
  await p.waitForFunction(i=>document.querySelector('#zone').textContent.startsWith((i+1)+' ·'),i)
  await p.waitForTimeout(300)
  assert.equal(await p.locator('#timer').innerText(),'1:30')
  assert.equal(await p.locator('#points').innerText(),'0')
  assert(await p.locator('#stuck').isHidden())
  await p.screenshot({path:'test-level'+(i+1)+'.png'})
  assert(await p.locator('.botName:visible').count()>=4)
  await p.keyboard.down('w')
  await p.waitForFunction(()=>document.querySelector('#timer').textContent==='1:29')
  assert.equal(await p.locator('#points').innerText(),'0')
  await p.keyboard.up('w')
 }
 await p.route('https://game-cdn.poki.com/scripts/v2/poki-sdk.js',route=>route.fulfill({
  contentType:'application/javascript',body:`window.calls=[];window.PokiSDK=new Proxy({},{
    get:(_,key)=>async()=>{calls.push(key)}
  })`
 }))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
 await p.waitForFunction(()=>window.calls?.includes('gameLoadingFinished'))
 await p.keyboard.press('ArrowUp')
 await p.keyboard.press('Escape')
 await p.locator('#go').click()
 assert.deepEqual(await p.evaluate(()=>window.calls),['init','gameLoadingFinished','gameplayStart','gameplayStop','gameplayStart'])
 // Render a full collection using actual city models in an isolated test page.
 const fs=require('node:fs')
 await p.route('http://city.test/**',route=>{
  const file=new URL(route.request().url()).pathname.slice(1)
  if(file==='')return route.fulfill({contentType:'text/html',body:fs.readFileSync('template.html','utf8').replace('<script>/*game*/','<script type="module" src="game.js">')})
  if(file==='game.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(file,'utf8').replace("from 'three'","from './three.module.js'")+`
    reset(129);start();r=zoom=10
    for(const c of chunks.values())for(const o of c.items){
     if(pickups.length===512)break
     body.rotateX(.37);body.rotateY(.17);eat(o)
    }
    for(const p of sparks)p.visible=false
    $('toast').textContent=''
    draw(.3,0)
    mode='snapshot'
    window.checkBots=()=>{
     reset(129)
     start()
     for(let i=0;i<10;i++)bots[i].r=1+i*.25
     const bot=bots[0]
     bot.x=-3;bot.z=-12
     for(const c of chunks.values())for(const o of c.items){
      if(bot.coat.pickups.length<40&&o.kind!=='house'){
       bot.shell.rotateX(.45);bot.shell.rotateY(.22);takeObject(bot,o)
      }
     }
     bot.shell.rotation.set(1,2,0)
     draw(.3,0)
     mode='snapshot'
    }
    window.checkFinish=place=>{
     reset(129);start()
     r=1;for(let i=0;i<place-1;i++)bots[i].r=1.5
     time=duration;clock();stop(true)
    }
    window.checkDuel=()=>{
     reset(129);start()
     const bot=bots[0]
     Object.assign(bot,{x,z,r:.34})
     duel(player,bot)
     draw(.25,0)
     Object.assign(bots[1],{x,z,r:1.55})
     duel(player,bots[1])
    }
    window.checkGround=()=>{
     reset(129);r=zoom=10;draw(.3,0)
     for(const b of bots)b.root.visible=b.shadowMesh.visible=false
     // Inspect the same exposed surfaces while the camera moves at max size.
     for(const chunk of chunks.values())for(const item of chunk.items)hide(item,true)
     hero.visible=foot.visible=false
     for(const mesh of trafficMeshes)mesh.visible=false
     const samples=document.createElement('canvas')
     samples.width=canvas.width;samples.height=canvas.height
     const ctx=samples.getContext('2d',{willReadFrequently:true})
     const colors=[]
     for(let i=0;i<10;i++){
      x=i*.14;z=-i*.19
      camera.position.set(x,34,z+53)
      camera.lookAt(x,17,z)
      renderer.render(scene,camera)
      ctx.drawImage(canvas,0,0)
      colors.push([[12,-12],[12,-4.5],[1,-10],[0,-9]].map(([a,b])=>{
       const pt=new T.Vector3(a,.04,b).project(camera)
       return [...ctx.getImageData((pt.x+1)*canvas.width/2,(1-pt.y)*canvas.height/2,1,1).data].slice(0,3)
      }))
     }
     return colors
    }
  `})
  if(['three.module.js','three.core.js'].includes(file))return route.fulfill({path:'node_modules/three/build/'+file,contentType:'text/javascript'})
  return route.fulfill({status:404})
 })
 await p.goto('http://city.test/')
 assert.equal(await p.locator('#stuck').innerText(),'On spikes 512 / 512')
 await p.screenshot({path:'test-full.png'})
 await p.evaluate(()=>window.checkBots())
 assert.equal(await p.locator('#leaders .standing').count(),6)
 assert.equal(await p.locator('#leaders .you span:first-child').innerText(),'11')
 await p.screenshot({path:'test-bots.png'})
 const colors=await p.evaluate(()=>window.checkGround())
 console.log('Ground samples',colors[0])
 for(const row of colors)for(let i=0;i<3;i++)for(let c=0;c<3;c++)
  assert(Math.abs(row[i][c]-colors[0][i][c])<10)
 await p.evaluate(()=>window.checkFinish(4))
 assert.equal(await p.locator('#go').innerText(),'Try again')
 await p.locator('#go').click()
 assert((await p.locator('#zone').innerText()).startsWith('1 ·'))
 await p.evaluate(()=>window.checkFinish(3))
 assert.equal(await p.locator('.mine span:first-child').innerText(),'#3')
 await p.screenshot({path:'test-podium.png'})
 assert.equal(await p.locator('#go').innerText(),'Next level')
 await p.locator('#go').click()
 assert((await p.locator('#zone').innerText()).startsWith('2 ·'))
 await p.evaluate(()=>window.checkDuel())
 assert.match(await p.locator('#title').innerText(),/^Eaten by /)
 assert.match(await p.locator('#result').innerText(),/Rivals eaten 1/)
 await p.locator('#go').click()
 assert.equal(await p.locator('#points').innerText(),'0')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
