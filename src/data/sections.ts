/*
  Fonte única das seções da página: alimenta o scroll-spy, o menu do topo
  e a navegação do rodapé.
*/
export type SectionId = 'inicio' | 'apresentacao' | 'experiencia' | 'percurso' | 'vida' | 'contato'

type Section = {
  id: SectionId
  label: string
  inHeader: boolean
  inFooter: boolean
}

export const sections: readonly Section[] = [
  /* "Início" fica só na marca (logo), que já leva ao topo */
  { id: 'inicio', label: 'Início', inHeader: false, inFooter: false },
  { id: 'apresentacao', label: 'Apresentação', inHeader: true, inFooter: true },
  { id: 'experiencia', label: 'Experiência', inHeader: true, inFooter: true },
  { id: 'percurso', label: 'Percurso', inHeader: true, inFooter: true },
  { id: 'vida', label: 'Vida acadêmica', inHeader: true, inFooter: true },
  { id: 'contato', label: 'Contato', inHeader: true, inFooter: false },
]

export const sectionIds = sections.map(section => section.id)

export const headerLinks = sections.filter(section => section.inHeader)
export const footerLinks = sections.filter(section => section.inFooter)
