export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches


/* a curva de saída da página (a mesma de --ease-out), para as animações feitas com o Motion */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/* os recursos do Motion chegam sob demanda, num arquivo separado */
export const loadFeatures = () => import('./motionFeatures').then(module => module.default)
