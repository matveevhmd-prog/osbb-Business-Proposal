import { expect, test } from 'claude-code/testing'

const draft = 'зроби звіт по продажах за листопад'
const TYPED = { wait: false, origin: { kind: 'bridge' } } as const
const SEND = 'Відправити цю версію'
const ORIGINAL = 'Відправити мій оригінал'
const CANCEL = 'Не відправляти'

const setup = (on: any, answers: (string | null)[], isModelUp = true) => {
  const seen: string[] = []
  const asked: string[] = []
  const prompts: string[] = []
  on('state.get', () => ({ value: { value: true, version: 1 } }))
  on('model.complete', (_: any, e: any) => {
    prompts.push(JSON.stringify(e))
    return {
      value: isModelUp
        ? { isAnswered: true, text: `REWRITTEN ${prompts.length}`, usage: {}, model: 'x' }
        : { isAnswered: false, reason: 'api-error', status: 500, error: 'x' },
    }
  })
  on('tool.call', { tool: 'AskUserQuestion' }, (_: any, e: any) => {
    // the dialog is open and nothing has been sent yet
    expect(seen).toEqual([])
    const question = e.questions[0].question
    asked.push(question)
    const answer = answers.shift()
    return answer == null
      ? { deny: 'dismissed' }
      : { result: { questions: e.questions, answers: { [question]: answer } } }
  })
  on('prompt.submit', (_: any, e: any) => {
    seen.push(e.text)
    return { text: e.text }
  })
  return { seen, asked, prompts }
}

test('the rewrite is shown first, then sent on approval', async ($, on) => {
  const s = setup(on, [SEND])
  await $.prompt.submit({ text: draft, ...TYPED })
  expect(s.asked[0]).toContain('REWRITTEN 1')
  expect(s.seen).toEqual(['REWRITTEN 1'])
})

test('the original can be sent instead', async ($, on) => {
  const s = setup(on, [ORIGINAL])
  await $.prompt.submit({ text: draft, ...TYPED })
  expect(s.seen).toEqual([draft])
})

test('cancel sends nothing and returns the draft', async ($, on) => {
  const s = setup(on, [CANCEL])
  const r = await $.prompt.submit({ text: draft, ...TYPED })
  expect(s.seen).toEqual([])
  expect(r.drop).toContain(draft)
})

test('a dismissed dialog sends nothing and shows both versions', async ($, on) => {
  const s = setup(on, [null])
  const r = await $.prompt.submit({ text: draft, ...TYPED })
  expect(s.seen).toEqual([])
  expect(r.drop).toContain(draft)
  expect(r.drop).toContain('REWRITTEN 1')
})

test('a comment rewrites again and shows again', async ($, on) => {
  const s = setup(on, ['зроби коротше', SEND])
  await $.prompt.submit({ text: draft, ...TYPED })
  expect(s.prompts[1]).toContain('зроби коротше')
  expect(s.asked.length).toBe(2)
  expect(s.seen).toEqual(['REWRITTEN 2'])
})

test('a failed rewrite asks before sending the original', async ($, on) => {
  const s = setup(on, [ORIGINAL], false)
  await $.prompt.submit({ text: draft, ...TYPED })
  expect(s.asked.length).toBe(1)
  expect(s.seen).toEqual([draft])
})

for (const [text, sent] of [
  ['привіт', 'привіт'],
  ['/help me with a long argument', '/help me with a long argument'],
  ['!ls -la /var/log/something', '!ls -la /var/log/something'],
  [`.${draft}`, draft],
] as const) {
  test(`no dialog for: ${text}`, async ($, on) => {
    const s = setup(on, [])
    await $.prompt.submit({ text, ...TYPED })
    expect(s.asked).toEqual([])
    expect(s.seen).toEqual([sent])
  })
}

test('a background notification is passed on with no dialog', async ($, on) => {
  const s = setup(on, [])
  await $.prompt.submit({ text: draft, wait: false, origin: { kind: 'task-notification' } })
  expect(s.asked).toEqual([])
  expect(s.seen).toEqual([draft])
})
