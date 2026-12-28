import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LazyMotion, m, type PanInfo } from 'motion/react'
import { ViewerContext, type ViewerPhoto, type ViewerRequest } from './viewerContext'
import { loadFeatures, prefersReducedMotion } from '../lib/motion'
import './viewer.css'

type ViewerState = Omit<ViewerRequest, 'index'> & { index: number }

/* o arrasto (swipe) usa os recursos completos do Motion, carregados só quando o visualizador abre */

const SWIPE_DISTANCE = 60
const SWIPE_VELOCITY = 450
const CLOSE_MS = 160
const SWAP_MS = 260

export function PhotoViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ViewerState | null>(null)
  const [previous, setPrevious] = useState<ViewerPhoto | null>(null)
  const [closing, setClosing] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const swapTimer = useRef(0)
  const closeTimer = useRef(0)

  const open = useCallback((request: ViewerRequest) => {
    setClosing(false)
    setPrevious(null)
    setState({ ...request, index: request.index ?? 0 })
  }, [])

  const value = useMemo(() => ({ open }), [open])

  // abre o <dialog> nativo quando há uma solicitação
  useEffect(() => {
    const dialog = dialogRef.current
    if (!state || !dialog) return
    if (!dialog.open) dialog.showModal()
    document.body.classList.add('is-locked')
    closeRef.current?.focus()
  }, [state])

  useEffect(
    () => () => {
      window.clearTimeout(swapTimer.current)
      window.clearTimeout(closeTimer.current)
    },
    [],
  )

  const total = state?.photos.length ?? 0

  // troca de foto: a anterior fica por baixo enquanto a nova surge (crossfade, sem quadro vazio)
  const move = (step: number) => {
    if (!state || total < 2 || closing) return
    const next = (state.index + step + total) % total
    window.clearTimeout(swapTimer.current)
    if (!prefersReducedMotion()) {
      setPrevious(state.photos[state.index])
      swapTimer.current = window.setTimeout(() => setPrevious(null), SWAP_MS)
    }
    setState({ ...state, index: next })
  }

  // fechamento com saída curta (mais rápida que a entrada)
  const requestClose = () => {
    const dialog = dialogRef.current
    if (!dialog?.open || closing) return
    if (prefersReducedMotion()) {
      dialog.close()
      return
    }
    setClosing(true)
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => dialog.close(), CLOSE_MS)
  }

  const handleClose = () => {
    document.body.classList.remove('is-locked')
    const trigger = state?.trigger
    setState(null)
    setPrevious(null)
    setClosing(false)
    trigger?.focus({ preventScroll: true })
  }

  const onDragEnd = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) move(1)
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) move(-1)
  }

  const photo = state?.photos[state.index]

  return (
    <ViewerContext.Provider value={value}>
      {children}
      <dialog
        ref={dialogRef}
        className={closing ? 'viewer is-closing' : 'viewer'}
        aria-labelledby={state?.title ? 'viewer-title' : undefined}
        aria-label={state?.title ? undefined : state?.label}
        onClose={handleClose}
        onCancel={event => {
          event.preventDefault()
          requestClose()
        }}
        onClick={event => {
          if (event.target === dialogRef.current) requestClose()
        }}
        onKeyDown={event => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            move(1)
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            move(-1)
          }
        }}
      >
        {state && photo && (
          <div className="viewer-panel">
            <button
              ref={closeRef}
              className="viewer-close"
              type="button"
              aria-label="Fechar"
              onClick={requestClose}
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 4l12 12M16 4L4 16" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>

            <LazyMotion features={loadFeatures} strict>
              <m.div
                className="viewer-stage"
                drag={total > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                dragTransition={{ bounceStiffness: 420, bounceDamping: 34 }}
                onDragEnd={onDragEnd}
              >
                {previous && (
                  <img
                    className="viewer-image viewer-image--previous"
                    src={previous.image.src}
                    alt=""
                    width={previous.image.width}
                    height={previous.image.height}
                    draggable={false}
                  />
                )}
                <img
                  key={photo.image.src}
                  className={previous ? 'viewer-image is-entering' : 'viewer-image'}
                  src={photo.image.src}
                  alt={photo.alt}
                  width={photo.image.width}
                  height={photo.image.height}
                  draggable={false}
                />
              </m.div>
            </LazyMotion>

            <div className="viewer-side">
              {state.type && <p className="viewer-type">{state.type}</p>}
              {state.title && (
                <h2 className="viewer-title" id="viewer-title">
                  {state.title}
                </h2>
              )}
              {state.meta && <p className="viewer-meta">{state.meta}</p>}
              <p className="viewer-caption">{photo.alt}</p>

              {total > 1 && (
                <div className="viewer-bar">
                  <button
                    className="viewer-nav"
                    type="button"
                    onClick={() => move(-1)}
                    aria-label="Foto anterior"
                  >
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M12 4 6 10l6 6" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                  <span className="viewer-counter" aria-live="polite">
                    {state.index + 1} de {total}
                  </span>
                  <button
                    className="viewer-nav"
                    type="button"
                    onClick={() => move(1)}
                    aria-label="Próxima foto"
                  >
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M8 4l6 6-6 6" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </ViewerContext.Provider>
  )
}
