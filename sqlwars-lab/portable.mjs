import {testExam} from './exam-test.mjs'
import { chromium,firefox,webkit } from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {strict as assert} from 'node:assert'
const url=pathToFileURL(resolve('SQLWars.html')).href
for(const browserType of [chromium,firefox,webkit]) {
  const name=browserType.name()
  if (process.argv[2] && process.argv[2]!==name) continue
  const browser=await browserType.launch({headless:true,executablePath:process.env[name.toUpperCase()+'_PATH']})
  try {
    const p=await browser.newPage({viewport:{width:1366,height:840}})
    const requests=[]
    await p.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort()})
    p.setDefaultTimeout(14000)
    p.on('console',m=>{ if(m.type()==='error') console.log(m.text().slice(0,200)) })
    p.on('pageerror',e=>console.log(e.message))
    const click=key=>p.locator('[data-action="'+key+'"]').first().click()
    const ready=async()=>{
      await p.locator('[data-action=run],[data-action=reconnect]').waitFor()
      if (await p.locator('[data-action=reconnect]').count()) throw Error((await p.locator('body').innerText()).slice(-800))
    }
    const run=async sql=>{
      await p.locator('.cm-content').click()
      await p.keyboard.press('ControlOrMeta+a')
      await p.keyboard.insertText(sql)
      await click('run')
      await ready()
      const text=await p.locator('#output').innerText()
      assert.equal(await p.locator('.error').count(),0,text)
      return text
    }
    console.log(name,'opening file')
    await p.goto(url)
    await ready()
    assert.match(await p.locator('#output').innerText(),/Майя/)
    await p.screenshot({path:resolve(tmpdir(),'standalone-'+name+'.png')})
    console.log(name,'sandbox')
    await testExam(p)
    await click('free')
    await ready()
    assert.match(await run('SELECT * FROM clients'),/Ира/)
    console.log(name,'create database')
    await run('CREATE DATABASE test_portable')
    await click('databases')
    await p.locator('#popup button').filter({hasText:'test_portable'}).click()
    await ready()
    await run("CREATE TABLE sample AS SELECT 'Проверка' AS message")
    assert.match(await run('SELECT * FROM sample'),/Проверка/)
    console.log(name,'reload')
    await p.reload()
    await ready()
    assert.match(await run("SELECT * FROM sample"),/Проверка/)
    await click('tasks')
    await ready()
    assert.deepEqual(requests,[])
    console.log(name,browser.version(),'OK')
  }catch(e){console.error(name,String(e).slice(0,900));process.exitCode=1}
  finally {await browser.close()}
}
