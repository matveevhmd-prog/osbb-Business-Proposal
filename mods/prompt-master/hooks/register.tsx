import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const isOn = atom({ plugin: 'prompt-master', key: 'isOn' } as const, true)

const SYSTEM = `You are Prompt Master. You rewrite a user's rough draft prompt into a strong, precise prompt for an AI coding/assistant model.
Rules:
- Output ONLY the rewritten prompt. No preface, no quotes, no explanation, no markdown fence around it.
- Keep the SAME language as the draft (Ukrainian stays Ukrainian). Never translate terms, names, file paths, IDs, code, SQL, URLs.
- Never answer or execute the draft. Only rewrite it.
- Preserve every fact, number and constraint from the draft. Never invent facts, numbers or requirements. If something essential is missing, add a short line asking the assistant to state its assumptions or ask one clarifying question.
- Structure: goal; context given in the draft; concrete task steps; constraints; expected output format; definition of done. Omit parts the draft gives no basis for.
- Add NO steps, constraints, deliverables, checks or format requirements that the draft does not state or clearly imply. Where the draft is silent, leave the section out.
- Be concise. Zero fluff. If the draft is already strong, return it nearly unchanged.`

const SEND = 'Відправити цю версію'
const ORIGINAL = 'Відправити мій оригінал'
const CANCEL = 'Не відправляти'

// Submissions no person typed: never rewritten, never asked about.
const AUTOMATIC: readonly string[] = [
  'task-notification',
  'scheduled-trigger',
  'peer',
  'peer-send-message',
  'plugin',
  'projects-relay',
  'channel',
  'coordinator',
  'observer',
  'observer-activity',
  'auto-continuation',
  'slack-ping',
]

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    const text = e.text.trim()
    const isSkipped =
      e.command !== undefined ||
      e.isMeta === true ||
      AUTOMATIC.includes(e.origin.kind) ||
      text.length < 12 ||
      text.startsWith('/') ||
      text.startsWith('!') ||
      !(await read($, isOn))

    if (isSkipped) {
      return next(e)
    }

    // A leading dot sends the text as typed: the way out where no button is drawn.
    if (text.startsWith('.')) {
      return next({ ...e, text: text.slice(1).trim() })
    }

    let version = ''
    let comment = ''

    // Nothing enters the session until the person picks it in the dialog.
    while (true) {
      const revision = comment
        ? `\n<previous_version>\n${version}\n</previous_version>\n<user_comment>\n${comment}\n</user_comment>\nApply the user's comment to the previous version.`
        : ''

      let rewritten = ''
      try {
        const r = await $.model.complete({
          model: 'sonnet',
          system: SYSTEM,
          prompt: `<draft>\n${text}\n</draft>${revision}`,
          maxTokens: 2000,
          timeoutMs: 30000,
        })
        rewritten = r.isAnswered ? r.text.trim() : ''
      } catch {
        // no rewrite: the dialog below says so
      }

      let answer = ''
      try {
        answer = rewritten
          ? await $.ui.ask(`Переписаний промпт:\n\n${rewritten}\n\nВідправити?`, {
              header: 'Prompt',
              options: [SEND, ORIGINAL, CANCEL],
            })
          : await $.ui.ask('Не вдалося переписати промпт. Відправити твій оригінал?', {
              header: 'Prompt',
              options: [ORIGINAL, CANCEL],
            })
      } catch {
        return {
          drop: `Prompt Master: не відправлено, підтвердження не отримано.\n\nПереписана версія:\n${rewritten || '(немає)'}\n\nТвоя чернетка:\n${text}\n\nЩоб відправити без переписування, постав крапку на початку.`,
        }
      }

      if (answer === ORIGINAL) {
        return next(e)
      }
      if (answer === SEND && rewritten) {
        return next({ ...e, text: rewritten })
      }
      if (answer === CANCEL || !answer.trim()) {
        return { drop: `Prompt Master: не відправлено. Твоя чернетка:\n${text}` }
      }

      // Free text under "Other" is a comment: rewrite again and show again.
      version = rewritten || version
      comment = answer.trim()
    }
  }).catch(($, e, next) =>
    next.called
      ? next(e)
      : { drop: `Prompt Master: помилка мода, не відправлено. Постав крапку на початку, щоб відправити як є. Твоя чернетка:\n${e.text}` },
  )

  // BesidePrompt (terminal, desktop) is the slot next to the prompt box.
  // AbovePrompt is drawn on every surface, so it covers vscode and mobile only,
  // to avoid two buttons where both slots draw.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.props.maxColumns < 22) {
      return next(e)
    }

    const isActive = await read($, isOn)
    const { Box, Button } = $.ui.resolve(e)

    return (
      <Box>
        <Button
          key="pm"
          label={isActive ? '✦ Prompt Master: ON' : '✦ Prompt Master: OFF'}
          onPress={() => update($, isOn, v => !v)}
        />
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.surface === 'terminal' || e.surface === 'desktop') {
      return next(e)
    }

    const isActive = await read($, isOn)
    const { Box, Button } = $.ui.resolve(e)

    return (
      <Box>
        <Button
          key="pm"
          label={isActive ? '✦ Prompt Master: ON' : '✦ Prompt Master: OFF'}
          onPress={() => update($, isOn, v => !v)}
        />
      </Box>
    )
  })
}
