import About from '@/sections/About'
import Contact from '@/sections/Contact'
import Cursor from '@/sections/Cursor'
import Dock from '@/sections/Dock'
import Projects from '@/sections/Projects'
import Resume from '@/sections/Resume'
import Skills from '@/sections/Skills'
import SurfaceHero from '@/sections/SurfaceHero'
import ThemeToggle from '@/sections/ThemeToggle'
import Work from '@/sections/Work'

export default function App() {
  return (
    <>
      <a href="#about" className="skip-link">
        Skip to content
      </a>
      <Dock />
      <ThemeToggle />
      <main>
        <SurfaceHero />
        <About />
        <Work />
        <Projects />
        <Skills />
        <Resume />
        <Contact />
      </main>
      <Cursor />
    </>
  )
}
