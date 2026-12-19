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

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    const text = e.text.trim()
    const isSkipped =
      e.command !== undefined ||
      e.isMeta === true ||
      text.length < 12 ||
      text.startsWith('/') ||
      text.startsWith('!') ||
      !(await read($, isOn))

    if (isSkipped) {
      return next(e)
    }

    try {
      const r = await $.model.complete({
        model: 'sonnet',
        system: SYSTEM,
        prompt: `<draft>\n${text}\n</draft>`,
        maxTokens: 2000,
        timeoutMs: 30000,
      })

      if (r.isAnswered && r.text.trim().length > 0) {
        $.ui.toast('Prompt Master: промпт переписано')
        return next({ ...e, text: r.text.trim() })
      }
    } catch {
      // fall through to the original text
    }

    $.ui.toast('Prompt Master: не вдалося, відправлено оригінал')
    return next(e)
  }).catch(($, e, next) => next(e))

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
