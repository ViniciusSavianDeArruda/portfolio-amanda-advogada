import { useEffect, useRef } from 'react'
import { image } from '../assets/images'
import { profile } from '../data/profile'
import './hero.css'

const figure = image('foto-amanda-recorte', 1366, 1715)

/*
  Hero "Capa com profundidade" (versão refinada).
  Três camadas: o campo de cor (bordô saturado, a família do vermelho do Direito), o nome em escala de capa
  e a Amanda recortada À FRENTE do nome — a sobreposição é mínima, o nome segue legível.
  Profundidade: na entrada a figura assenta por último; ao rolar, nome e figura se separam;
  com o mouse, as camadas se deslocam levemente em sentidos opostos.
*/
export function Hero() {
  const heroRef = useRef<HTMLElement>(null)

  // parallax de ponteiro: só com mouse e sem movimento reduzido; suavizado (sem saltos)
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || reduce.matches) return

    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0
    let frame = 0

    const tick = () => {
      x += (targetX - x) * 0.08
      y += (targetY - y) * 0.08
      hero.style.setProperty('--px', x.toFixed(3))
      hero.style.setProperty('--py', y.toFixed(3))
      // a foto anda só em pixels inteiros: deslocamento fracionado faz o navegador reamostrar e borrar
      hero.style.setProperty('--fx', `${Math.round(x * -12)}px`)
      hero.style.setProperty('--fy', `${Math.round(y * -6)}px`)
      frame = Math.abs(targetX - x) > 0.001 || Math.abs(targetY - y) > 0.001 ? requestAnimationFrame(tick) : 0
    }

    const onMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      targetX = ((event.clientX - rect.left) / rect.width) * 2 - 1
      targetY = ((event.clientY - rect.top) / rect.height) * 2 - 1
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onLeave = () => {
      targetX = 0
      targetY = 0
      if (!frame) frame = requestAnimationFrame(tick)
    }

    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    return () => {
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section ref={heroRef} className="hero cover" id="inicio" aria-labelledby="hero-title">
      <div className="wrap cover-meta cover-fade">
        <p className="cover-id">
          <span className="cover-role">{profile.hero.role}</span>
          <span>{profile.institution}</span>
        </p>
      </div>

      {/* camada 2: o nome, atrás da figura */}
      <div className="wrap cover-name-wrap">
        <h1 id="hero-title" className="cover-name">
          <span className="cover-line">
            <span className="cover-line-inner">Amanda</span>
          </span>{' '}
          <span className="cover-line">
            <span className="cover-line-inner">
              <em>Quadros</em>
            </span>
          </span>
        </h1>
      </div>

      {/* a assinatura da capa, colada ao nome: o subtítulo do título, na serifa do site */}
      <div className="wrap cover-sign-wrap">
        <p className="cover-sign cover-fade">
          O Direito e a <em>prática.</em>
        </p>
      </div>

      {/* camada 3: a figura recortada, à frente do nome */}
      <div className="cover-figure-wrap">
        <div className="cover-figure-move">
          <img
            className="cover-figure"
            src={figure.src}
            srcSet={figure.srcSet}
            sizes="(min-width: 900px) min(70vh, 50vw), min(66vw, 360px)"
            alt={profile.hero.portraitAlt}
            width={figure.width}
            height={figure.height}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            draggable={false}
          />
        </div>
      </div>

      <div className="wrap cover-foot cover-fade">
        <p className="cover-intro">{profile.hero.intro}</p>
        {/* botão de contorno fino: preenche de osso no hover, sem competir com o nome em repouso */}
        <a className="cover-btn" href="#apresentacao">
          <span className="cover-btn-label">{profile.hero.cta}</span>
          <svg className="cover-btn-arrow" viewBox="0 0 22 12" fill="none" aria-hidden="true">
            <path d="M0 6h20.5M15.5 1l5 5-5 5" />
          </svg>
        </a>
      </div>

      <span className="hero-dim" aria-hidden="true" />
    </section>
  )
}
