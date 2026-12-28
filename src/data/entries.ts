import { image, type Img } from '../assets/images'

export type Category = 'trabalho' | 'atividade'

export type Photo = {
  image: Img
  alt: string
  focus: string
}

export type Entry = {
  id: number
  category: Category
  type: string
  title: string
  place: string
  period: string
  description: string
  photos: Photo[]
}

export const entries: Entry[] = [
  {
    id: 1,
    category: 'atividade',
    type: 'Atividade extracurricular',
    title: 'Comissão organizadora do 18º Seminário "Teoria Jurídica: Cidadania e Globalização"',
    place: 'Universidade Franciscana',
    period: '2026',
    description:
      'Integrante da comissão organizadora do seminário, coordenado pela Prof.ª Raquel Buzatti Souto e pelo Prof. Hígor Lameira Gasparetto.',
    photos: [
      {
        image: image('ativ-seminario', 1080, 1395),
        alt: 'Auditório preparado para o 18º Seminário de Teoria Jurídica',
        focus: 'center 60%',
      },
      {
        image: image('ativ-seminario-2', 1080, 1395),
        alt: 'Grupo de organizadoras reunidas em frente ao banner do 18º Seminário de Teoria Jurídica',
        focus: 'center 40%',
      },
    ],
  },
  /* ---------- atividades do zip Imagens_Site_Amanda ---------- */
  {
    id: 5,
    category: 'atividade',
    type: 'Atividade extracurricular',
    title: '17º Seminário "Teoria Jurídica: Cidadania e Globalização"',
    place: 'Universidade Franciscana',
    period: '19 e 20 de agosto de 2024',
    description:
      'Participação no 17º Seminário "Teoria Jurídica: Cidadania e Globalização", promovido pelo curso de Direito da Universidade Franciscana, com dois dias de debates sobre teoria jurídica, cidadania e globalização.',
    photos: [
      {
        image: image('ativ-seminario17', 540, 885),
        alt: 'Folder do 17º Seminário Teoria Jurídica: Cidadania e Globalização, de 19 e 20 de agosto',
        focus: 'center center',
      },
      {
        image: image('ativ-seminario17-2', 540, 858),
        alt: 'Palco do auditório com a balança da justiça sobre a cortina vermelha',
        focus: 'center 30%',
      },
    ],
  },
  {
    id: 6,
    category: 'atividade',
    type: 'Atividade extracurricular',
    title: 'Tarde de Direito Agrário',
    place: 'Universidade Franciscana',
    period: '4 de agosto de 2026',
    description:
      'Cursei uma optativa em agronegócio, onde aprendi e no estágio no escritório Elizandra Girardon coloquei em prática.',
    photos: [
      {
        image: image('ativ-agrario', 435, 506),
        alt: 'Sala de aula durante a Tarde de Direito Agrário, com a apresentação projetada e anotações no notebook',
        focus: 'center center',
      },
    ],
  },
  {
    id: 7,
    category: 'atividade',
    type: 'Atividade extracurricular',
    title: 'Escala 5.0',
    place: 'Recanto Maestro (Restinga Sêca/RS)',
    period: '30 e 31 de outubro de 2026',
    description:
      'Sexta-feira e sábado foram dias de muito aprendizado, aprofundamento e troca de experiências! Compreender, ainda durante a graduação, que a advocacia vai muito além do conhecimento jurídico e que a gestão também é parte essencial da profissão é uma oportunidade valiosa para quem está construindo sua trajetória. Agradeço pela oportunidade e pela companhia maravilhosa que tornou essa experiência ainda mais especial. Foi incrível!',
    photos: [
      {
        image: image('ativ-escala-retrato', 1100, 1467),
        alt: 'Retrato ao ar livre com o crachá do Escala 5.0',
        focus: 'center 40%',
      },
      {
        image: image('ativ-escala-grupo-2', 1100, 1467),
        alt: 'Grupo de participantes com crachás do Escala 5.0 diante de um quadro abstrato vermelho e dourado',
        focus: 'center 55%',
      },
      {
        image: image('ativ-escala-palestra', 1100, 1467),
        alt: 'Palestra do Escala 5.0 sobre as mudanças da reforma tributária ao longo de sete anos',
        focus: 'center 50%',
      },
      {
        image: image('ativ-escala-grupo-1', 1100, 1467),
        alt: 'Participantes do Escala 5.0 reunidas para uma foto em grupo',
        focus: 'center 55%',
      },
      {
        image: image('ativ-escala-selfie', 1100, 1467),
        alt: 'Selfie com o crachá do Escala 5.0 no salão do evento',
        focus: 'center 35%',
      },
      {
        image: image('ativ-escala-salao', 1100, 1467),
        alt: 'Teto de madeira do salão do evento com um lustre aceso',
        focus: 'center 50%',
      },
    ],
  },
  {
    id: 8,
    category: 'atividade',
    type: 'Atividade extracurricular',
    title: 'Exercendo o papel de juíza no júri simulado',
    place: 'Universidade Franciscana',
    period: '4 de novembro de 2026',
    description:
      'No júri simulado da turma 48 (noturno), assumiu o papel de juíza: conduziu a sessão, fez a leitura dos quesitos ao Conselho de Sentença e organizou o tempo dos debates entre acusação e defesa.',
    photos: [
      {
        image: image('ativ-juri', 1080, 1430),
        alt: 'Mesa da juíza no júri simulado, com o martelo e o roteiro da sessão no tablet, e o plenário ao fundo',
        focus: 'center 60%',
      },
    ],
  },
  {
    id: 2,
    category: 'atividade',
    type: 'Atividade extracurricular',
    title: 'Grupo de Estudos de Direito Eleitoral (GEDE)',
    place: 'Universidade Franciscana',
    period: '2025.2 e 2026.1',
    description:
      'Aprovada em dois semestres consecutivos, sob coordenação da Prof.ª Gislaine Ferreira Oliveira. No primeiro, análise de artigos científicos; no segundo, estudo da obra "Como as Democracias Morrem", de Levitsky e Ziblatt.',
    photos: [
      {
        image: image('ativ-gede-2', 1080, 1396),
        alt: 'Grupo de estudantes reunidos nos semestres 2025.2 e 2026.1 do GEDE',
        focus: 'center 30%',
      },
      {
        image: image('ativ-gede', 1080, 1396),
        alt: 'Leitura da obra "Como as Democracias Morrem" em tablet durante os estudos do GEDE',
        focus: 'center 88%',
      },
    ],
  },
  {
    id: 3,
    category: 'trabalho',
    type: 'Resumo expandido',
    title: 'Inteligência Artificial, Deepfakes e Propaganda Eleitoral no Brasil',
    place: 'Direito Eleitoral',
    period: '2025',
    description:
      'Trabalho apresentado na 40ª Jornada Acadêmica Integrada (JAI) da UFSM, em coautoria com a Prof.ª Gislaine Ferreira Oliveira. A pesquisa nasceu das discussões do Grupo de Estudos de Direito Eleitoral e investiga os impactos do uso de inteligência artificial e de deepfakes na propaganda eleitoral brasileira.',
    photos: [
      {
        image: image('trabalho-jai', 1080, 1395),
        alt: 'Amanda Quadros ao lado do pôster da pesquisa apresentada na 40ª Jornada Acadêmica Integrada da UFSM',
        focus: 'center 20%',
      },
    ],
  },
  {
    id: 4,
    category: 'atividade',
    type: 'Atividade extracurricular',
    title: 'Ações extensionistas',
    place: 'Universidade Franciscana',
    period: 'Ao longo da graduação',
    description:
      'Participação em diferentes ações de extensão promovidas pela universidade, aproximando o estudo jurídico da comunidade.',
    photos: [
      {
        image: image('ativ-extensao', 1080, 1395),
        alt: 'Sala de aula do curso de Direito durante atividade acadêmica',
        focus: 'center 18%',
      },
      {
        image: image('ativ-extensao-grupo', 1080, 1395),
        alt: 'Mosaico de fotos das ações extensionistas: visita à Casa Papa Francisco, oficinas e atividades com a comunidade',
        focus: 'center center',
      },
      {
        image: image('ativ-extensao-3', 280, 414),
        alt: 'Participantes durante uma oficina de ação extensionista',
        focus: 'center 70%',
      },
    ],
  },
]

/* "local · período", usado na lista, no artigo em destaque e no visualizador */
export const entryMeta = (entry: Entry) => `${entry.place} · ${entry.period}`

export const groupLabels: Record<Category, string> = {
  trabalho: 'Trabalhos acadêmicos',
  atividade: 'Atividades extracurriculares',
}
