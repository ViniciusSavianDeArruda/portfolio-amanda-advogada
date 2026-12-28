import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { profile } from '../data/profile'
import { footerLinks } from '../data/sections'
import './footer.css'

/*
  05 Contato — "a cortina na ordem certa".
  No computador o rodapé fica preso por baixo e a página sobe revelando-o de baixo para cima;
  por isso o nome grande foi para o alto: a revelação mostra o ©, logo o e-mail e, por último,
  o nome, com as letras subindo quando a cortina termina de abrir.
*/

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth={1.5} />
      <circle cx="12" cy="12" r="4" strokeWidth={1.5} />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" strokeWidth={1.5} />
      <path d="M7.4 10.4v6.2M7.4 7.6v.1" strokeWidth={1.5} strokeLinecap="round" />
      <path
        d="M11.4 16.6v-6.2m0 1.8a2.6 2.6 0 0 1 5.2 0v4.4"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/*
  Quanto do rodapé já está à mostra (0 a 1), pela rolagem da página.
  Vale com a cortina (rodapé preso) e sem ela: o que falta rolar até o fim é o que ainda está coberto.
*/
function useRevealed(ref: React.RefObject<HTMLElement | null>) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      const doc = document.documentElement
      const remaining = doc.scrollHeight - (window.scrollY + window.innerHeight)
      const h = el.offsetHeight || 1
      setShown(Math.max(0, Math.min(1, (h - remaining) / h)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [ref])
  return shown
}

/* liga uma vez e não desliga mais (a entrada acontece uma vez só) */
function useOnce(condition: boolean) {
  const [on, setOn] = useState(condition)
  if (condition && !on) setOn(true)
  return on
}

/* o nome medido para ocupar exatamente a largura do site; as letras sobem de dentro da máscara */
function NomeLarguraTotal({ on }: { on: boolean }) {
  const boxRef = useRef<HTMLParagraphElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const box = boxRef.current
    const text = textRef.current
    if (!box || !text) return
    // a Imbue muda o desenho conforme o tamanho (tamanho óptico), então a largura não cresce em linha reta:
    // aplica a conta e corrige pela largura real até encaixar
    const fit = () => {
      const target = box.clientWidth * 0.995
      let size = parseFloat(getComputedStyle(box).fontSize) || 100
      for (let step = 0; step < 4; step++) {
        box.style.fontSize = `${size}px`
        const width = text.getBoundingClientRect().width
        if (!width || Math.abs(width - target) < 1) break
        size *= target / width
      }
    }
    fit()
    document.fonts?.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  const letters = [...profile.name.toUpperCase()]
  return (
    <p ref={boxRef} className={on ? 'footer-name is-on' : 'footer-name'} aria-hidden="true">
      <span ref={textRef} className="footer-name-linha">
        {letters.map((char, i) => (
          <span key={i} className="footer-letra" style={{ '--i': i } as CSSProperties}>
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </span>
    </p>
  )
}

/* copia o e-mail e confirma por 2 s: o ✓ entra com um leve desfoque, sem o botão mudar de largura */
function CopyEmailButton() {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button className={copied ? 'copy-email is-copied' : 'copy-email'} type="button" onClick={copy}>
      <span className="copy-rotulos" aria-hidden="true">
        <span className="copy-rotulo copy-rotulo-copiar">Copiar e-mail</span>
        <span className="copy-rotulo copy-rotulo-feito">
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none">
            <path d="m3 8.5 3.2 3L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          E-mail copiado
        </span>
      </span>
      <span className="footer-sr" aria-live="polite">
        {copied ? 'E-mail copiado' : 'Copiar e-mail'}
      </span>
    </button>
  )
}

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null)
  const shown = useRevealed(footerRef)
  // o contato entra assim que o primeiro terço aparece; o nome, quando a cortina está quase aberta
  const contatoOn = useOnce(shown > 0.3)
  const nomeOn = useOnce(shown > 0.82)

  return (
    <footer ref={footerRef} className="site-footer" id="contato" aria-labelledby="contact-title" data-surface="ruby">
      <div className="wrap footer-wrap">
        <NomeLarguraTotal on={nomeOn} />

        <div className={contatoOn ? 'footer-corpo is-on' : 'footer-corpo'}>
          <div className="footer-head">
            <h2 id="contact-title" className="footer-kicker">
              Contato
            </h2>
            <a className="footer-email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <div className="footer-actions">
              <CopyEmailButton />
              <p className="footer-city">{profile.city}</p>
            </div>
          </div>

          <div className="footer-lado">
            <ul className="footer-social">
              {profile.instagram.map(account => (
                <li key={account.handle}>
                  <a className="social-link" href={account.url} target="_blank" rel="noreferrer" aria-label={`Instagram @${account.handle}`}>
                    <InstagramIcon />
                    <span aria-hidden="true">@{account.handle}</span>
                  </a>
                </li>
              ))}
            </ul>

            <nav className="footer-nav" aria-label="Navegação do rodapé">
              {footerLinks.map(link => (
                <a key={link.id} href={`#${link.id}`}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* a base: um degrau de tom mais escuro, sem fio */}
      <div className="footer-base-faixa">
        <div className="wrap footer-base">
          <p className="footer-rights">© {new Date().getFullYear()} Amanda Quadros. Todos os direitos reservados.</p>
          <p className="footer-credit">
            <span>{profile.credit.text}</span>
            <a className="credit-link" href={profile.credit.linkedinUrl} target="_blank" rel="noreferrer" aria-label={profile.credit.linkedinLabel}>
              <LinkedinIcon />
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
