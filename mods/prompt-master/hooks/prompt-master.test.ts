import { expect, test } from 'claude-code/testing'

const draft = 'зроби звіт по продажах за листопад'

test('long draft is rewritten, short one and commands pass untouched, failure falls back', async ($, on) => {
  let mode: 'ok' | 'fail' = 'ok'
  const seen: string[] = []
  on('state.get', () => ({ value: { value: true, version: 1 } }))
  on('state.set', () => ({ value: { version: 1 } }))
  on('ui.toast', () => ({ value: undefined }))
  on('model.complete', () =>
    mode === 'ok'
      ? { value: { isAnswered: true, text: 'REWRITTEN', usage: {}, model: 'x' } }
      : { value: { isAnswered: false, reason: 'api-error', status: 500, error: 'x' } },
  )
  on('prompt.submit', (_, e) => {
    seen.push(e.text)
    return { text: e.text }
  })

  await $.prompt.submit({ text: draft })
  await $.prompt.submit({ text: 'привіт' })
  await $.prompt.submit({ text: '/help me with a long argument here' })
  await $.prompt.submit({ text: '!ls -la /var/log/something' })
  mode = 'fail'
  await $.prompt.submit({ text: draft })

  expect(seen).toEqual(['REWRITTEN', 'привіт', '/help me with a long argument here', '!ls -la /var/log/something', draft])
})
