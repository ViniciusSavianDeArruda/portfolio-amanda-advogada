import { useEffect } from 'react'
import Lenis from 'lenis'
import { cancelFrame, frame } from 'motion/react'
import 'lenis/dist/lenis.css'

/*
  Rolagem suave (Lenis): a roda do mouse não pula, a página desliza até o destino e desacelera.
  - No celular o toque continua nativo (já é suave e com inércia).
  - Com "movimento reduzido" no sistema, a Lenis nem liga: a rolagem é a nativa do navegador.
  - Roda no mesmo quadro do Motion: as cenas ligadas à rolagem leem a posição já atualizada.
  - Dentro do visualizador de fotos (<dialog>) a roda volta a ser a nativa.
*/
const LERP = 0.08 // quanto menor, mais "pesada" e lenta a rolagem (o padrão da Lenis é 0.1)

let instance: Lenis | null = null
export const getLenis = () => instance

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({
      autoRaf: false,
      lerp: LERP,
      smoothWheel: true,
      anchors: false, // os links de âncora são tratados em useAnchorJump
      prevent: node => node.nodeName === 'DIALOG',
    })
    instance = lenis
    const update = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp)
    frame.update(update, true)
    return () => {
      cancelFrame(update)
      lenis.destroy()
      instance = null
    }
  }, [])
}
