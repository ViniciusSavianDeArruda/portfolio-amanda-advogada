import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { LazyMotion, m, useMotionValueEvent, useReducedMotion, useScroll, type Variants } from 'motion/react'
import { experiences, type ExperienceItem } from '../data/experiences'
import { SectionHeading, type TitleSegment } from './SectionHeading'
import './experience.css'
import { EASE_OUT, loadFeatures } from '../lib/motion'

/*
  "A linha que costura os autos".
  Os processos eram costurados à mão com linha; aqui a linha do tempo é essa linha rubi.
  Uma agulha desce costurando conforme a página rola: a linha passa pelos furos da margem e dá um
  nó em cada estágio. Quando o nó é dado, o ano estica (Archivo de condensada a larga) e o texto
  do estágio entra em onda. O estágio atual ("Desde 2026") termina com a linha ainda solta,
  pontilhada: a costura continua.
  Coreografia: a agulha/linha é a principal (presa à rolagem, sem atraso); o nó é o acento;
  ano → cargo → local/descrição seguem o nó em 0 / 70 / 130 ms. Um gesto por estágio.
*/


const title: TitleSegment[] = [{ text: 'Prática' }, { text: 'jurídica.', em: true }]

const yearOf = (item: ExperienceItem) => Number(item.period.match(/\d{4}/)?.[0] ?? 0)
const fls = (index: number) => `fls. ${String(index + 1).padStart(2, '0')}`

/* do primeiro estágio ao atual */
const pages = [...experiences].sort((a, b) => yearOf(a) - yearOf(b))
const TIP = 0.62 // a ponta da agulha corre a 62% da altura da tela

type Geo = {
  d: string
  tail: string
  holes: { x: number; y: number }[]
  samples: { x: number; y: number; l: number }[]
  length: number
  line: Polyline
  tailLine: Polyline
  width: number
  height: number
  tailLength: number
  tailFrom: number
  tailTo: number
}

type Pt = { x: number; y: number }
type Seg = { kind: 'C'; p0: Pt; p1: Pt; p2: Pt; p3: Pt } | { kind: 'A'; from: Pt; to: Pt; r: number; large: boolean; sweep: boolean }

/* a costura: desce ondulando entre os furos e dá uma volta (o nó) em cada um */
function buildPath(x: number, holes: { y: number }[]) {
  const wave = 16
  let d = `M ${x} 0`
  let prev = 0
  const segs: Seg[] = []
  holes.forEach((hole, i) => {
    const gap = hole.y - prev
    const side = i % 2 === 0 ? 1 : -1
    const p1 = { x: x + wave * side, y: prev + gap * 0.35 }
    const p2 = { x: x - wave * side, y: hole.y - gap * 0.35 }
    d += ` C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${x} ${hole.y}`
    segs.push({ kind: 'C', p0: { x, y: prev }, p1, p2, p3: { x, y: hole.y } })
    // o nó: uma volta fechada em torno do furo
    d += ` a 11 11 0 1 ${side > 0 ? 1 : 0} 0.1 0`
    segs.push({ kind: 'A', from: { x, y: hole.y }, to: { x: x + 0.1, y: hole.y }, r: 11, large: true, sweep: side > 0 })
    prev = hole.y
  })
  const last = holes[holes.length - 1]?.y ?? 0
  // a linha solta desce depois do último nó: a costura continua
  const tail = `M ${x} ${last + 12} C ${x + 18} ${last + 90}, ${x - 18} ${last + 170}, ${x} ${last + 240}`
  const tailSegs: Seg[] = [{ kind: 'C', p0: { x, y: last + 12 }, p1: { x: x + 18, y: last + 90 }, p2: { x: x - 18, y: last + 170 }, p3: { x, y: last + 240 } }]
  return { d, tail, segs, tailSegs }
}

/*
  Os pontos da costura calculados aqui, não pelo navegador: getPointAtLength custa ~1,5 ms por ponto
  num caminho com arcos (os nós), e eram 600 pontos a cada medida — segundos de trava no celular.
  Cada trecho vira uma linha fina de pontinhos; o comprimento de cada um é acumulado numa tabela.
*/
type Polyline = { pts: Pt[]; acc: number[]; total: number }

function arcPoints(a: Extract<Seg, { kind: 'A' }>, steps: number): Pt[] {
  // centro do arco pela conversão do SVG (raio igual nos dois eixos, sem rotação)
  const dx = (a.from.x - a.to.x) / 2
  const dy = (a.from.y - a.to.y) / 2
  const r2 = a.r * a.r
  const den = dx * dx + dy * dy
  const coef = (a.large !== a.sweep ? 1 : -1) * Math.sqrt(Math.max(0, (r2 - den) / den))
  const cxp = coef * dy
  const cyp = -coef * dx
  const cx = cxp + (a.from.x + a.to.x) / 2
  const cy = cyp + (a.from.y + a.to.y) / 2
  const t1 = Math.atan2((dy - cyp) / a.r, (dx - cxp) / a.r)
  let dt = Math.atan2((-dy - cyp) / a.r, (-dx - cxp) / a.r) - t1
  if (a.sweep && dt < 0) dt += Math.PI * 2
  if (!a.sweep && dt > 0) dt -= Math.PI * 2
  const out: Pt[] = []
  for (let i = 1; i <= steps; i += 1) {
    const t = t1 + (dt * i) / steps
    out.push({ x: cx + a.r * Math.cos(t), y: cy + a.r * Math.sin(t) })
  }
  return out
}

function flatten(segs: Seg[]): Polyline {
  const first = segs[0]
  const pts: Pt[] = [first ? (first.kind === 'C' ? first.p0 : first.from) : { x: 0, y: 0 }]
  for (const seg of segs) {
    if (seg.kind === 'C') {
      const { p0, p1, p2, p3 } = seg
      const steps = 64
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps
        const u = 1 - t
        pts.push({
          x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
          y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
        })
      }
    } else pts.push(...arcPoints(seg, 96))
  }
  const acc = [0]
  for (let i = 1; i < pts.length; i += 1) acc.push(acc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
  return { pts, acc, total: acc[acc.length - 1] || 1 }
}

/* o ponto a uma fração do comprimento (0 a 1), por busca binária na tabela */
function pointAt(line: Polyline, fraction: number): Pt {
  const target = Math.min(1, Math.max(0, fraction)) * line.total
  let lo = 0
  let hi = line.acc.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (line.acc[mid] < target) lo = mid
    else hi = mid
  }
  const span = line.acc[hi] - line.acc[lo] || 1
  const k = (target - line.acc[lo]) / span
  return { x: line.pts[lo].x + (line.pts[hi].x - line.pts[lo].x) * k, y: line.pts[lo].y + (line.pts[hi].y - line.pts[lo].y) * k }
}

type EstagioProps = { item: ExperienceItem; index: number; tied: boolean; reduce: boolean; gap: number }

function Estagio({ item, index, tied, reduce, gap }: EstagioProps) {
  const shown = tied || reduce
  const year = item.period.match(/\d{4}/)?.[0] ?? item.period
  const prefix = item.period.replace(/\d{4}/, '').trim()
  const line = (delay: number): Variants => ({
    hidden: reduce ? { opacity: 1 } : { y: '105%' },
    shown: { y: '0%', transition: reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay } },
  })
  const fade = (delay: number): Variants => ({
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 14 },
    shown: { opacity: 1, y: 0, transition: reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay } },
  })

  return (
    <m.li
      className={shown ? 'lt-item is-tied' : 'lt-item'}
      data-index={index}
      style={{ '--gap': gap } as CSSProperties}
      initial={false}
      animate={shown ? 'shown' : 'hidden'}
    >
      <article aria-labelledby={`lt-${item.id}`} className="lt-art">
        {/* "Desde" fica pequeno acima: o ano tem o mesmo tamanho dos outros (o texto continua "Desde 2026") */}
        <p className="lt-ano">
          {prefix && <span className="lt-prefixo">{prefix} </span>}
          <span className="lt-ano-in">{year}</span>
        </p>
        <div className="lt-texto">
          <span className="lt-fls" aria-hidden="true">
            {fls(index)}
          </span>
          <h3 className="lt-cargo" id={`lt-${item.id}`}>
            <span className="lt-mask">
              <m.span variants={line(0.07)}>{item.role}</m.span>
            </span>
          </h3>
          <m.p className="lt-local" variants={fade(0.13)}>
            {item.place}
          </m.p>
          <m.p className="lt-desc" variants={fade(0.17)}>
            {item.description}
          </m.p>
        </div>
      </article>
    </m.li>
  )
}

export function Experience() {
  const reduce = Boolean(useReducedMotion())
  const wrapRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const needleRef = useRef<SVGGElement>(null)
  const geoRef = useRef<Geo | null>(null)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [tied, setTied] = useState(-1)
  const tailRef = useRef<SVGPathElement>(null)
  const { scrollY } = useScroll()

  // mede os furos (alinhados ao ano de cada estágio) e monta a costura
  const measure = useCallback(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const box = wrap.getBoundingClientRect()
    const lane = wrap.querySelector<HTMLElement>('.lt-raia')
    const laneX = lane ? lane.getBoundingClientRect().left - box.left + lane.offsetWidth / 2 : 40
    const holes = Array.from(wrap.querySelectorAll<HTMLElement>('.lt-ano-in')).map(node => {
      const r = node.getBoundingClientRect()
      return { x: laneX, y: r.top - box.top + r.height * 0.5 }
    })
    const { d, tail, segs, tailSegs } = buildPath(laneX, holes)
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    probe.setAttribute('d', d)
    const length = probe.getTotalLength()
    const line = flatten(segs)
    const samples: Geo['samples'] = []
    const steps = 600
    for (let i = 0; i <= steps; i += 1) {
      const p = pointAt(line, i / steps)
      samples.push({ x: p.x, y: p.y, l: (length * i) / steps })
    }
    probe.setAttribute('d', tail)
    const tailLength = probe.getTotalLength()
    const tailLine = flatten(tailSegs)
    const lastHole = holes[holes.length - 1]?.y ?? 0
    const next = {
      d,
      tail,
      holes,
      samples,
      length,
      line,
      tailLine,
      width: box.width,
      height: box.height,
      tailLength,
      tailFrom: lastHole + 12,
      tailTo: lastHole + 240,
    }
    geoRef.current = next
    setGeo(next)
  }, [])

  // mede no próximo quadro e uma vez só: cada medida lê posições da página e força o navegador a
  // recalcular o layout, o que no carregamento do celular (fontes e fotos chegando) virava uma fila de travas
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let frame = 0
    let lastW = -1
    let lastH = -1
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }
    const observer = new ResizeObserver(entries => {
      const box = entries[entries.length - 1].contentRect
      if (box.width === lastW && box.height === lastH) return
      lastW = box.width
      lastH = box.height
      schedule()
    })
    observer.observe(wrap)
    document.fonts?.ready.then(schedule)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [measure])

  // a ponta da agulha: o ponto da costura na altura TIP da tela
  const sew = useCallback(() => {
    const g = geoRef.current
    const wrap = wrapRef.current
    const path = pathRef.current
    if (!g || !wrap || !path) return
    const tipY = window.innerHeight * TIP - wrap.getBoundingClientRect().top
    let drawn = 0
    if (reduce) drawn = g.length
    else if (tipY > 0) {
      const hit = g.samples.find(s => s.y >= tipY)
      drawn = hit ? hit.l : g.length
    }
    path.style.strokeDashoffset = String(g.length - drawn)

    // quantos nós já foram dados
    let count = -1
    g.holes.forEach((hole, i) => {
      if (reduce || tipY >= hole.y + 4) count = i
    })
    setTied(prev => (prev === count ? prev : count))

    // a linha solta é costurada depois do último nó
    const tail = tailRef.current
    const tailT = reduce ? 1 : Math.min(1, Math.max(0, (tipY - g.tailFrom) / (g.tailTo - g.tailFrom)))
    const tailDrawn = g.tailLength * tailT
    if (tail) tail.style.strokeDashoffset = String(g.tailLength - tailDrawn)

    // a agulha segue a tangente da costura, com a ponta para a frente
    const needle = needleRef.current
    if (needle) {
      const onTail = drawn >= g.length - 1 && tail && tailDrawn > 0
      const along = onTail ? g.tailLine : g.line
      const at = onTail ? tailDrawn : drawn
      const total = onTail ? g.tailLength : g.length
      const a = pointAt(along, Math.max(0, at - 6) / total)
      const b = pointAt(along, Math.min(total, at + 0.01) / total)
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      needle.setAttribute('transform', `translate(${b.x} ${b.y}) rotate(${angle})`)
      const done = onTail ? tailT >= 1 : false
      needle.style.opacity = drawn <= 0 || done || reduce ? '0' : '1'
    }
  }, [reduce])

  useMotionValueEvent(scrollY, 'change', sew)
  useEffect(() => {
    sew()
  }, [geo, sew])

  return (
    <section className="section experience linha" id="experiencia" aria-labelledby="experience-title">
      <LazyMotion features={loadFeatures} strict>
        <div className="wrap">
          <SectionHeading
            eyebrow="Experiência profissional"
            title={title}
            titleId="experience-title"
          />

          <div className="lt-corpo" ref={wrapRef}>
            <span className="lt-raia" aria-hidden="true" />

            {geo && (
              <svg
                className="lt-svg"
                width="100%"
                height={geo.height}
                viewBox={`0 0 ${geo.width} ${geo.height}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* os furos da margem, por onde a linha passa */}
                {geo.holes.map((hole, i) => (
                  <g key={i} className={i <= tied ? 'lt-furo is-on' : 'lt-furo'}>
                    <circle cx={hole.x} cy={hole.y} r="5.5" />
                  </g>
                ))}
                <path
                  ref={pathRef}
                  className="lt-linha"
                  d={geo.d}
                  style={{ strokeDasharray: geo.length, strokeDashoffset: geo.length } as CSSProperties}
                />
                {/* a costura continua: a linha solta desce depois do estágio atual */}
                <defs>
                  <mask id="lt-solta-mask" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="12000" height="20000">
                    <path
                      ref={tailRef}
                      d={geo.tail}
                      fill="none"
                      stroke="#fff"
                      strokeWidth="8"
                      strokeLinecap="round"
                      style={{ strokeDasharray: geo.tailLength, strokeDashoffset: geo.tailLength } as CSSProperties}
                    />
                  </mask>
                </defs>
                <path className="lt-solta" d={geo.tail} mask="url(#lt-solta-mask)" />
                <g ref={needleRef} className="lt-agulha">
                  <path d="M -46 -1.6 L -4 -0.9 Q 2 0 -4 0.9 L -46 1.6 Q -50 0 -46 -1.6 Z" />
                  <ellipse cx="-43" cy="0" rx="2.6" ry="0.7" className="lt-olho" />
                </g>
              </svg>
            )}

            <ol className="lt-lista">
              {pages.map((item, i) => (
                <Estagio
                  key={item.id}
                  item={item}
                  index={i}
                  tied={i <= tied}
                  reduce={reduce}
                  gap={i === 0 ? 0 : Math.max(0, yearOf(item) - yearOf(pages[i - 1]) - 1)}
                />
              ))}
            </ol>
          </div>
        </div>
      </LazyMotion>
    </section>
  )
}
