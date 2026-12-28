import { useEffect, useState, type RefObject } from 'react'

/*
  O header acompanha a "folha" da seção 01: enquanto ela não chega ao topo, o header fica
  transparente sobre a capa; quando a borda da folha passa pelo header, o fundo osso é revelado
  de baixo para cima no mesmo ritmo (--header-reveal, lido pelo clip-path no CSS), e as cores
  trocam quando a folha cobre metade do header.
  Sem a seção (ou fora da página inicial), volta à regra simples: rolou, ganha fundo.
*/
export function useHeaderSheet(headerRef: RefObject<HTMLElement | null>, sheetId = 'apresentacao', fallback = 24) {
  const [onSheet, setOnSheet] = useState(false)

  useEffect(() => {
    const header = headerRef.current
    if (!header) return

    let frame = 0
    const update = () => {
      frame = 0
      const height = header.offsetHeight
      const sheet = document.getElementById(sheetId)
      const covered = sheet
        ? Math.max(0, Math.min(height, height - sheet.getBoundingClientRect().top))
        : window.scrollY > fallback
          ? height
          : 0
      header.style.setProperty('--header-reveal', `${height - covered}px`)
      setOnSheet(covered >= height / 2)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [headerRef, sheetId, fallback])

  return onSheet
}
