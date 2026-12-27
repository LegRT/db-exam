import { strict as assert } from 'node:assert'
import { material } from './materials.mjs'
const {questions,topics}=material()

// Works with either a Playwright Page or an extension's FrameLocator.
export async function testExam(root,snap=async()=>{},full=false) {
  const panel=root.locator('#exam')
  const click=key=>root.locator('[data-action="'+key+'"]').first().click()
  const submit=()=>panel.locator('button[type=submit]').click()
  const first=questions.find(q=>q.id==='case-0')
  await click('exam')
  await panel.locator('#exam-form').waitFor()
  assert.equal(await panel.locator('.exam-links button').count(),11)
  await snap('exam')
  for (const [i,field] of first.fields.entries()) await panel.locator('select').nth(i).selectOption({label:field[1]})
  await submit()
  await panel.locator('.pass').waitFor()
  await click('advance')
  for (const input of await panel.locator('input').all()) await input.fill('99')
  await panel.locator('select').selectOption({index:1})
  await submit()
  await panel.locator('.fail').waitFor()
  await click('mistakes')
  await panel.locator('input').first().waitFor()
  await click('exit')
  await click('kind-theory')
  assert.equal(await panel.locator('input[type=radio]').count(),3)
  await panel.locator('.choice').first().click()
  await submit()
  await panel.locator('#feedback .notice').waitFor()
  await click('kind-terms')
  assert.equal(await panel.locator('.choice').count(),4)
  if (full) {
    await click('circle')
    for(let i=0;i<22;i++) {
      const current=await panel.locator('.question').textContent()
      const item=questions.find(q=>q.q===current)
      assert.ok(item,current)
      assert.equal(item.topic,Math.floor(i/2)+1)
      if(item.fields) {
        for(const [j,[,answer]] of item.fields.entries()) {
          const field=panel.locator('[name="f'+j+'"]')
          if(typeof answer==='number') await field.fill(String(answer))
          else await field.selectOption({label:answer})
        }
      } else {
        const choices=await panel.locator('input').evaluateAll(all=>all.map(el=>el.value))
        await panel.locator('.choice').nth(choices.indexOf(item.answer)).click()
      }
      await submit()
      await panel.locator('#feedback .pass').waitFor()
      await click('advance')
    }
    await panel.locator('.review').first().waitFor()
    assert.match(await panel.locator('.exam-body h2').innerText(),/22 \/ 22/)
    await click('exit')
  }
  await click('pick-8')
  await click('sql-list')
  await root.locator('.topic[open]').waitFor()
  assert.match(await root.locator('.topic[open] summary').innerText(),/Безопасность/)
  await click('dismiss')
  await click('tasks')
  console.log('✓ Экзамен · '+topics.length+' тем')
}
