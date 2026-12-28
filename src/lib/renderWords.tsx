import type { ReactNode } from 'react'
import type { Token } from '../hooks/useLineSplit'

/* agrupa palavras consecutivas com o mesmo estilo, preservando o <em> */
export function renderWords(tokens: Token[]): ReactNode[] {
  const out: ReactNode[] = []
  let index = 0
  while (index < tokens.length) {
    const em = tokens[index].em
    const words: string[] = []
    while (index < tokens.length && tokens[index].em === em) {
      words.push(tokens[index].word)
      index += 1
    }
    const text = words.join(' ')
    if (out.length) out.push(' ')
    out.push(em ? <em key={index}>{text}</em> : text)
  }
  return out
}
