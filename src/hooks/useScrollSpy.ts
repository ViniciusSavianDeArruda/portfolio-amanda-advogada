import { useEffect, useState } from 'react'

/*
  Seção ativa: a que cruza a faixa central da viewport.
  Elementos fixos por `position: sticky` (hero sob a folha, rodapé em cortina) ficam sempre
  na tela por geometria; por isso não entram no observador. O rodapé vira ativo quando o fim
  do conteúdo principal passa da metade da tela (ou no fim da página).
*/
export function useScrollSpy(ids: readonly string[]) {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const last = ids[ids.length - 1]
    const elements = ids
      .map(id => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
      .filter(el => getComputedStyle(el).position !== 'sticky')

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveId(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    elements.forEach(el => observer.observe(el))

    const content = document.getElementById('conteudo')
    const onScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const contentEnded = content ? content.getBoundingClientRect().bottom < window.innerHeight * 0.5 : false
      if (atBottom || contentEnded) setActiveId(last)
      else if (window.scrollY < 4) setActiveId(ids[0])
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [ids])

  return activeId
}
