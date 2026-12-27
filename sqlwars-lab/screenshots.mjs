import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import {material} from './materials.mjs'

// Capture only the public page and the extension's local training database.
const dir=resolve('dist')
const ctx=await chromium.launchPersistentContext('', {
  headless:true, channel:'chromium', viewport:{width:1366,height:890},
  args:['--disable-extensions-except='+dir,'--load-extension='+dir]
})
try {
  const page=await ctx.newPage()
  const lab=page.frameLocator('#sqlwars-practice-panel')
  const click=key=>lab.locator('[data-action="'+key+'"]').first().click()
  const {tasks}=material()
  mkdirSync('media',{recursive:true})
  await page.goto('https://sqlwars.ru/',{waitUntil:'domcontentloaded'})
  await page.locator('#sqlwars-practice').click()
  for (const id of ['savepoint','create-db','grant']) {
    const task=tasks.find(t=>t.id===id)
    await lab.locator('[data-action=run]').waitFor()
    await click('catalog')
    const topic=lab.locator('.topic').nth(task.topic-1)
    if (!await topic.evaluate(el=>el.open)) await topic.locator('summary').click()
    await click('task-'+id)
    await lab.locator('#statement h2').filter({hasText:task.name}).waitFor()
    await lab.locator('[data-action=run]').waitFor()
    await lab.locator('.cm-content').click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(task.answer)
    await click('check')
    await lab.locator('#output').getByText(/Задание решено/).first().waitFor()
    if (id==='create-db') await lab.locator('.hint summary').click()
    await page.mouse.move(0,0)
    await page.screenshot({path:resolve('media',id+'.png'),animations:'disabled'})
    console.log(id, 'OK')
  }
} finally { await ctx.close() }
