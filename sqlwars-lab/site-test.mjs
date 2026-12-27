import {chromium,firefox,webkit} from 'playwright'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {material} from './materials.mjs'
const {tasks}=material()
const url=pathToFileURL(resolve('../index.html')).href
const engine=process.argv[2]||'chromium'
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,executablePath:process.env[engine.toUpperCase()+'_PATH']})
const issues=[]
try{
 const ctx=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:'reduce'})
 ctx.setDefaultTimeout(12000)
 ctx.on('page',p=>p.on('pageerror',e=>issues.push(e.message)))
 await ctx.route(/^https?:/,r=>{issues.push(r.request().url());return r.abort()})
 const p=await ctx.newPage()
 const snap=async label=>{
  await p.evaluate(()=>document.fonts.ready)
  await p.screenshot({path:resolve(tmpdir(),'sqlwars-'+label+'.png'),animations:'disabled'})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+label)
 }
 await p.goto(url)
 const tile=p.locator('.start-tile[href="#practicum"]')
 const checkCount=async()=>{
  const lines=await p.locator('#side a[href="#topics"] .count').evaluate(el=>{
   const range=document.createRange()
   range.selectNodeContents(el)
   return [el.textContent,range.getClientRects().length]
  })
  assert.deepEqual(lines,['11',1])
 }
 assert.equal(await p.locator('#modal[open]').count(),0)
 await checkCount()
 await tile.click()
 await p.locator('.lab-page').waitFor()
 await p.locator('.lab-shot img').evaluate(img=>img.decode())
 await snap('practicum')
 assert.equal(await p.locator('.lab-list details').count(),11)
 assert.deepEqual(await p.locator('.lab-task').evaluateAll(els=>els.map(e=>e.hash)),tasks.map(t=>'#task/'+t.id))
 assert.equal(await p.locator('#side .sel').getAttribute('href'),'#practicum')
 for(const id of ['grant','savepoint','create-db']){
  await p.click('[data-act="lab-example:'+id+'"]')
  await p.click('.lab-shot')
  await p.locator('.lab-viewer img').evaluate(img=>img.decode())
  await p.keyboard.press('Escape')
  await p.locator('#modal').waitFor({state:'hidden'})
  assert((await p.locator('.lab-caption a').getAttribute('href')).endsWith('#task/'+id))
 }
 const open=async selector=>{
  const [q]=await Promise.all([ctx.waitForEvent('page'),p.click(selector)])
  await q.locator('[data-action=run]').waitFor()
  return q
 }
 const q=await open('.lab-caption a')
 assert.match(await q.locator('#statement').innerText(),/Своя база данных/)
 await q.locator('.cm-content').click()
 await q.keyboard.insertText('CREATE DATABASE academy;')
 await q.click('[data-action=check]')
 await q.locator('#output').getByText(/Задание решено/).first().waitFor()
 await q.click('[data-action=next]')
 await q.locator('#statement').getByText(/Учётные записи/).first().waitFor()
 await q.close()
 const standalone=await open('.lab-actions a[target]')
 await standalone.close()
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('.lab-primary').click()])
 assert.equal(dl.suggestedFilename(),'SQLWars-Lab.zip')
 assert(readFileSync(await dl.path()).equals(readFileSync('SQLWars-Lab.zip')))
 await p.click('.lab-install summary')
 await p.locator('.lab-install ol').waitFor()
 await p.click('.lab-install summary')
 await p.click('[data-act=theme]')
 await p.locator('html[data-theme=light] .lab-page').waitFor()
 await p.setViewportSize({width:390,height:844})
 await snap('site-mobile')
 await p.setViewportSize({width:320,height:680})
 await snap('site-small')
 await p.setViewportSize({width:1366,height:880})
 await p.click('#side a[href="#home"]')
 await tile.waitFor()
 await p.reload()
 assert.equal(await p.locator('#modal[open]').count(),0)
 await snap('site-home')
 await tile.click()
 await p.locator('.lab-page').waitFor()
 await checkCount()
 await p.reload()
 assert.equal(await p.locator('#modal[open]').count(),0)
 await p.setViewportSize({width:375,height:720})
 await p.goto('about:blank')
 await p.goto(url)
 await tile.waitFor()
 assert.equal(await p.locator('#modal[open]').count(),0)
 await snap('site-home-mobile')
 await p.click('#bar [data-act="menu"]')
 await checkCount()
 assert.deepEqual(issues,[])
 console.log(engine,'OK · single-line counts, navigation, 11 topics, '+tasks.length+' links, gallery, PostgreSQL, ZIP, both themes, mobile')
}finally{await browser.close()}
