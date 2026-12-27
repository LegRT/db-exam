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
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>document.getElementById('score').textContent==='000150')
 await p.keyboard.up('Space')
 await p.keyboard.press('KeyP')
 assert.equal(await p.getAttribute('body','data-state'),'paused')
 await p.click('#manual')
 await p.click('#resume')
 await p.click('#resume')
 const results=await p.evaluate(()=>{
  sound=false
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
  cooldown=0;equip(1);shoot(brute);ok(brute.hp===4&&ammo[1]===5)
  cooldown=0;equip(2);shoot(brute);ok(brute.hp===2&&ammo[2]===2)
  cooldown=0;shoot(brute);ok(!mobs.length&&ammo[2]===1&&score===150)
  ok(drops.some(x=>x.loot&&x.ammo===2))
  ammo[2]=0;cooldown=0;shoot(null);ok(ammo[2]===0)
  player.y=7;collect(.1);ok(ammo[2]===1)
  player.y=9.5;collect(.1);ok(ammo[2]===4)
  collect(.1);ok(ammo[2]===4)
  collect(13);collect(.1);ok(ammo[2]===7)
  start()
  for(let i=0;i<800&&state==='play';i++)step(.05)
  ok(state==='lost')
  start()
  // Aim for the nearest visible anomaly or walk to the matching crate.
  const cleared=[]
  for(let f=0;state==='play'&&f<5000;f++){
   const near=mobs.filter(o=>canSee(player,o)).sort((a,b)=>distance(a)-distance(b))[0]
   const need=near?demons[near.kind].level:0
   let goal=near
   if(near&&!ammo[need])goal=drops.filter(o=>o.ammo===need&&!o.respawn&&canSee(player,o)).sort((a,b)=>distance(a)-distance(b))[0]
   if(!goal)goal={x:8.5,y:8}
   player.a=Math.atan2(goal.x-player.x,goal.y-player.y)
   keys.clear()
   if(near&&ammo[need]){
    if(mode!==need)equip(need)
    keys.add('Space')
   }else if(distance(goal)>.45)keys.add('KeyW')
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
 const m=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 m.on('pageerror',err=>issues.push(err.message))
 await m.goto(base.replace(/index\.html$/,'rollback/index.html'))
 await m.tap('#start');await m.tap('#modes button:nth-child(2)');await m.waitForSelector('#target:not(:empty)');await m.tap('#fire');await m.waitForFunction(()=>document.getElementById('score').textContent==='000100',null,{timeout:2000})
 console.log(await m.evaluate(()=>[state,mode,ammo,score]))
 await m.tap('#pause');await m.tap('#resume');await m.tap('#pause');await m.tap('#leave');await m.waitForSelector('#start')
 await m.close()
 assert.equal(issues.length,0)
 console.log('ROLLBACK · OK')
}finally{await b.close()}
