import { SiteHeader } from './components/SiteHeader'
import { Hero } from './components/Hero'
import { Presentation } from './components/Presentation'
import { Experience } from './components/Experience'
import { Works } from './components/Works'
import { AcademicLife } from './components/AcademicLife'
import { SiteFooter } from './components/SiteFooter'
import { PhotoViewerProvider } from './components/PhotoViewer'
import { useScrollSpy } from './hooks/useScrollSpy'
import { useAnchorJump } from './hooks/useAnchorJump'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { sectionIds } from './data/sections'

function App() {
  const activeId = useScrollSpy(sectionIds)
  useSmoothScroll()
  useAnchorJump()

  return (
    <PhotoViewerProvider>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <SiteHeader activeId={activeId} />
      <main id="conteudo" tabIndex={-1}>
        {/* cena "folha sobre o hero": o hero fica fixo e a seção 01 sobe por cima */}
        <div className="hero-stage">
          <Hero />
          <Presentation />
        </div>
        <Experience />
        <Works />
        <AcademicLife />
      </main>
      <SiteFooter />
    </PhotoViewerProvider>
  )
}

export default App
