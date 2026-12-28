import { useEffect } from 'react'
import { getLenis } from './useSmoothScroll'

/*
  Ao clicar num link de âncora (menu, "pular para o conteúdo", atalhos do rodapé), marca o documento
  com .is-jumping enquanto a rolagem acontece: as entradas das seções atravessadas e do destino
  acontecem sem transição, para o conteúdo nunca chegar invisível.
  Com a rolagem suave ligada, o caminho até a seção é feito pela Lenis (com o desconto do cabeçalho).
*/
export function useAnchorJump(duration = 1100) {
  useEffect(() => {
    let timer = 0
    const root = document.documentElement
    const end = () => root.classList.remove('is-jumping')

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="#"]')
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return
      root.classList.add('is-jumping')
      window.clearTimeout(timer)

      const lenis = getLenis()
      const hash = link.getAttribute('href') ?? '#'
      const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
      if (!lenis || !target) {
        timer = window.setTimeout(end, duration)
        return
      }
      event.preventDefault()
      // o mesmo ponto do salto nativo: o topo da seção logo abaixo do cabeçalho (scroll-padding-top).
      // Vai como número: passar o elemento faria a Lenis descontar o cabeçalho de novo e errar nas cenas presas.
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - padding)
      // pelo teclado (Enter), o foco vai junto para a seção, como no salto nativo
      const byKeyboard = event.detail === 0
      lenis.scrollTo(top, {
        duration: 1.2,
        onComplete: () => {
          end()
          if (byKeyboard) {
            if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
            target.focus({ preventScroll: true })
          }
        },
      })
      history.pushState(null, '', hash)
      // garantia: se a rolagem for interrompida, a marca sai mesmo assim
      timer = window.setTimeout(end, 1600)
    }

    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      window.clearTimeout(timer)
      end()
    }
  }, [duration])
}
