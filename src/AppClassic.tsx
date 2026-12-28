import CustomCursor from '@/components/CustomCursor'
import Hero from '@/components/Hero'
import Navbar from '@/components/Navbar'
import ParticleBackground from '@/components/ParticleBackground'
import ScrollProgress from '@/components/ScrollProgress'

const SECTIONS = [
  { id: 'about', title: 'About', body: 'Who you are, in a paragraph or two.' },
  { id: 'projects', title: 'Projects', body: 'Project cards go here.' },
  { id: 'skills', title: 'Skills', body: 'Stack and tooling.' },
  { id: 'contact', title: 'Contact', body: 'Email and social links.' },
]

function App() {
  return (
    <>
      <ParticleBackground />
      <CustomCursor />
      <Navbar />
      <ScrollProgress />

      <main className="relative z-10">
        <Hero />

        {SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            // `scroll-mt` keeps anchor targets clear of the fixed navbar.
            className="flex min-h-svh scroll-mt-24 flex-col items-center justify-center gap-4 px-6 text-center"
          >
            <p className="text-accent text-xs font-medium tracking-[0.25em] uppercase">
              {section.id}
            </p>
            <h2 className="text-4xl font-bold sm:text-5xl md:text-6xl">
              {section.title}
            </h2>
            <p className="text-secondary max-w-md text-base font-light sm:text-lg">
              {section.body}
            </p>
          </section>
        ))}
      </main>
    </>
  )
}

export default App
