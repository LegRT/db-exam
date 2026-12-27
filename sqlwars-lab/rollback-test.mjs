import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'

const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH})
const base=new URL('../index.html',import.meta.url).href
const issues=[]
try{
 const p=await b.newPage({reducedMotion:'reduce'})
 p.on('pageerror',err=>issues.push(err.message))
 p.setDefaultTimeout(7500)
 await p.goto(base,{timeout:85000})
 await p.click('.arcades a[href="./rollback/index.html"]')
 await p.locator('#start').waitFor()
 await p.click('#help')
 assert.equal(await p.locator('#desc canvas').count(),4)
 await p.click('#resume')
 await p.click('#start')
 await p.waitForFunction(()=>document.getElementById('target').textContent.includes('Dirty read'))
 await p.waitForFunction(()=>!track.paused&&track.currentTime>0)
 await p.keyboard.press('KeyB')
 assert(await p.evaluate(()=>track.paused&&sound))
 await p.keyboard.press('KeyB')
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>document.getElementById('score').textContent==='000150')
 await p.keyboard.up('Space')
 await p.keyboard.press('KeyP')
 assert.equal(await p.getAttribute('body','data-state'),'paused')
 assert(await p.evaluate(()=>track.paused))
 await p.click('#manual')
 await p.click('#resume')
 await p.click('#resume')
 const results=await p.evaluate(()=>{
  sound=false;music=false
  function ok(t){if(!t)throw new Error('test failed: '+ok.n);ok.n++}
  ok.n=0
  // Deterministic spawns and loot for the simulated run.
  const rng=Math.random
  let seed=8
  Math.random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  start()
  const brute={x:8.5,y:7,kind:3,hp:4,attack:1,flash:0}
  mobs=[brute]
  shoot(brute);ok(brute.hp===4&&ammo[0]===Infinity)
  cooldown=0;equip(1);shoot(brute);ok(brute.hp===4&&ammo[1]===2)
  cooldown=0;equip(2);shoot(brute);ok(brute.hp===2&&brute.rush>0&&ammo[2]===1)
  cooldown=0;shoot(brute);ok(!mobs.length&&ammo[2]===0&&score===150)
  ok(drops.some(x=>x.loot&&x.ammo===2))
  ammo[2]=0;cooldown=0;shoot(null);ok(ammo[2]===0)
  player.y=7;collect(.1);ok(ammo[2]===1)
  player.y=9.5;collect(.1);ok(ammo[2]===2)
  collect(.1);ok(ammo[2]===2)
  collect(16);collect(.1);ok(ammo[2]===3)
  start()
  const dirty={x:player.x,y:player.y,kind:0,hp:2}
  mobs=[dirty];kill(dirty,true);keys.add('KeyW')
  step(.05)
  ok(mudTime>0&&player.y<4.4&&puddles.length===1)
  updateMud(8);ok(!puddles.length&&!mudTime)
  const double={...dirty,kind:1}
  mobs=[double];kill(double,true)
  ok(mobs.length===2&&mobs.every(o=>o.small&&o.hp===1))
  kill(mobs[0],true);kill(mobs[0],true);ok(!mobs.length)
  const ghost={...dirty,kind:2,y:7,age:1.75,flash:0}
  ammo[2]=2;mobs=[ghost];equip(2);chase(ghost,.1);shoot(ghost)
  ok(ghost.phased&&ghost.hp===2&&ammo[2]===1)
  for(let i=0;i<20;i++)chase(ghost,.1)
  cooldown=0;shoot(ghost)
  ok(!ghost.phased&&ghost.hp===0&&ammo[2]===0)
  start()
  for(let i=0;i<800&&state==='play';i++)step(.05)
  ok(state==='lost')
  start()
  seed=8
  // Aim for the nearest visible anomaly or walk to the matching crate.
  const cleared=[]
  for(let f=0;state==='play'&&f<5000;f++){
   const near=mobs.filter(o=>canSee(player,o)).sort((a,b)=>distance(a)-distance(b))[0]
   let need=near?demons[near.kind].level:0
   if(need===1&&!ammo[1]&&ammo[2]>1)need=2
   // Pick up replenished ammo between waves. Route around server racks.
   let goal=near
   if(!near||!ammo[need]){
    const map=distances(player.x,player.y)
    const cell=o=>Math.floor(o.y)*N+Math.floor(o.x)
    const available=drops.filter(o=>!(o.respawn>0)&&ammo[o.ammo]<guns[o.ammo].max)
    const cost=o=>map[cell(o)]+(near?(o.ammo===need?0:12):ammo[o.ammo]*2)
    const item=available.sort((a,b)=>cost(a)-cost(b))[0]
    goal=item||{x:8.5,y:8}
    if(!canSee(player,goal,true)){
     const route=distances(goal.x,goal.y),k=cell(player)
     const next=[k-1,k+1,k-N,k+N].find(n=>route[n]>=0&&route[n]<route[k])
     goal={x:next%N+.5,y:Math.floor(next/N)+.5}
     if(!canSee(player,goal,true))goal={x:k%N+.5,y:Math.floor(k/N)+.5}
    }
   }
   player.a=Math.atan2(goal.x-player.x,goal.y-player.y)
   keys.clear()
   if(near&&ammo[need]){
    if(mode!==need)equip(need)
    if(!near.phased)keys.add('Space')
   }else if(distance(goal)>.09)keys.add('KeyW')
   step(.05)
   if(cleared.length<wave)cleared.push([wave,hp,score])
  }
  Math.random=rng
  return {state,score,cleared}
 })
 console.log(results)
 assert.equal(results.state,'win')
 await p.click('#resume');await p.keyboard.press('KeyP');await p.click('#leave')
 assert.equal(await p.locator('#best').innerText(),String(results.score).padStart(6,'0'))
 assert.equal(issues.length,0)
 const m=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'})
 m.on('pageerror',err=>issues.push(err.message))
 await m.goto(base.replace(/index\.html$/,'rollback/index.html'))
 await m.tap('#start');await m.tap('#modes button:nth-child(2)');await m.waitForSelector('#target:not(:empty)');await m.tap('#fire');await m.waitForFunction(()=>document.getElementById('score').textContent==='000100',null,{timeout:2000})
 for(const pose of ['center','left','center','right']){
  await m.waitForFunction(value=>document.getElementById('portrait').dataset.pose===value,pose,{timeout:9000})
 }
 console.log(await m.evaluate(()=>[state,mode,ammo,score]))
 await m.tap('#pause');await m.tap('#resume');await m.tap('#pause');await m.tap('#leave');await m.waitForSelector('#start')
 await m.close()
 assert.equal(issues.length,0)
 console.log('ROLLBACK · OK')
}finally{await b.close()}
