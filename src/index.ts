export const VAULT_FORMATTING_PRODUCT_ID = 'digital.modula.vault-notes.formatting' as const
export const VAULT_FORMATTING_VERSION = '0.4.0' as const

export type FormattingOperation = 'heading' | 'quote' | 'checklist'

export function wordCount(text: string) {
  return text.trim().match(/\S+/g)?.length ?? 0
}

/** Whole minutes to read at `wordsPerMinute`; an empty note takes none. */
export function readingTimeMinutes(text: string, wordsPerMinute = 200) {
  const words = wordCount(text)
  if (words === 0) return 0
  const rate = Number.isFinite(wordsPerMinute) && wordsPerMinute > 0 ? wordsPerMinute : 200
  return Math.max(1, Math.ceil(words / rate))
}

export function copyAsMarkdown(title: string, body: string) {
  // A title is one line: collapse embedded newlines so it cannot inject
  // headings or structure into the copied document.
  const heading = title.replace(/\s+/g, ' ').trim()
  const text = body.replace(/\r\n?/g, '\n').trim()
  if (!heading) return text ? `${text}\n` : ''
  return text ? `# ${heading}\n\n${text}\n` : `# ${heading}\n`
}

export function formatSelection(operation: FormattingOperation, selection: string) {
  return selection.replace(/\r\n?/g, '\n').split('\n').map(line => {
    // Blank lines stay blank: formatting a paragraph must not turn the
    // gaps between paragraphs into empty headings, quotes or tasks.
    if (!line.trim()) return ''
    const checked = /^[-*]\s*\[[xX]\]/.test(line.trim())
    const text = stripPrefix(line)
    if (operation === 'heading') return `## ${text}`
    if (operation === 'quote') return `> ${text}`
    // Re-applying checklist formatting keeps a done task done.
    return `- [${checked ? 'x' : ' '}] ${text}`
  }).join('\n')
}

function stripPrefix(line: string) {
  return line.replace(/^\s*(?:#{1,6}|>|[-*]\s*(?:\[[ xX]\])?)\s*/, '')
}
