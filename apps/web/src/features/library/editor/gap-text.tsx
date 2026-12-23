'use client'

import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { gapClass } from '../blocks/writing'
import { InlineTextarea } from './inline'

type Token =
  | { kind: 'text'; raw: string }
  | { kind: 'word'; raw: string }
  | { kind: 'gap'; raw: string; answers: string[] }

const GAP = /(\[\[[^\]]*\]\])/
const EDGES = /^([^\p{L}\p{N}']*)([\s\S]*?)([^\p{L}\p{N}']*)$/u

/**
 * A sentence with holes, edited by pointing at the words. Click a word and it becomes a
 * gap; click a gap and it is a word again. The raw `[[answer|other]]` text stays available
 * underneath for the cases pointing cannot express — a second accepted spelling — but the
 * author never has to type a bracket to make the ordinary case work.
 */
function tokenise(raw: string): Token[] {
  const tokens: Token[] = []

  for (const part of raw.split(GAP)) {
    if (!part) continue

    if (part.startsWith('[[') && part.endsWith(']]')) {
      const answers = part
        .slice(2, -2)
        .split('|')
        .map((a) => a.trim())
        .filter(Boolean)
      tokens.push({ kind: 'gap', raw: part, answers })
      continue
    }

    // Words and the whitespace between them, with punctuation kept outside the word so
    // that clicking "know." turns "know" into the gap and leaves the full stop where it is.
    for (const piece of part.split(/(\s+)/)) {
      if (!piece) continue
      if (/^\s+$/.test(piece)) {
        tokens.push({ kind: 'text', raw: piece })
        continue
      }

      const match = piece.match(EDGES)
      const [, before = '', core = piece, after = ''] = match ?? []
      if (before) tokens.push({ kind: 'text', raw: before })
      if (core) tokens.push({ kind: 'word', raw: core })
      if (after) tokens.push({ kind: 'text', raw: after })
    }
  }

  return tokens
}

export function GapText({
  value,
  onChange,
  placeholder,
  t,
}: {
  value: string
  onChange: (raw: string) => void
  placeholder?: string
  t: Messages
}) {
  const tokens = tokenise(value)
  const holed = tokens.some((token) => token.kind === 'gap')

  const replaceToken = (index: number, raw: string) =>
    onChange(tokens.map((token, i) => (i === index ? raw : token.raw)).join(''))

  return (
    <div className="group/gaps grid gap-3">
      {/* The sentence as the student sees it, with the gaps drawn as the player draws
          them — and every word a button. */}
      {tokens.length > 0 ? (
        <p className="text-[1.0625rem] leading-[2.6]">
          {tokens.map((token, index) => {
            if (token.kind === 'text') {
              return (
                <span key={index} className="whitespace-pre-wrap">
                  {token.raw}
                </span>
              )
            }

            if (token.kind === 'word') {
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => replaceToken(index, `[[${token.raw}]]`)}
                  title={t.library.editor.fields.clickToGap}
                  className="stage-tapword"
                >
                  {token.raw}
                </button>
              )
            }

            return (
              <button
                key={index}
                type="button"
                onClick={() => replaceToken(index, token.answers[0] ?? '')}
                title={t.library.editor.fields.remove}
                className={cn(
                  gapClass(
                    token.answers.length === 0 ? 'wrong' : undefined,
                    token.answers[0] ?? '',
                  ),
                  'inline-block min-w-[7ch] cursor-pointer',
                )}
              >
                {token.answers[0] ?? '\u00a0'}
                {token.answers.length > 1 ? (
                  <span className="ml-1.5 text-xs font-normal">+{token.answers.length - 1}</span>
                ) : null}
              </button>
            )
          })}
        </p>
      ) : null}

      <InlineTextarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={tokens.length > 0 ? 1 : 2}
        className="text-(--s-muted) font-mono text-[13px] leading-relaxed"
      />

      {/* Said to whoever has yet to make a gap, or is in the middle of it — not seven times
          over in a list of seven sentences. */}
      <p
        className={cn(
          'text-(--s-muted) text-[13px]',
          holed && 'hidden group-focus-within/gaps:block',
        )}
      >
        {t.library.editor.fields.clickToGap} {t.library.editor.fields.gapHint}
      </p>
    </div>
  )
}
