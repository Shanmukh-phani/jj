import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import OptimizedImage from '../common/OptimizedImage.jsx'
import Reveal from '../common/Reveal.jsx'
import SectionHeading from '../common/SectionHeading.jsx'
import Container from '../layout/Container.jsx'
import { fetchFeaturedProjects } from '../../services/projectService.js'

export default function FeaturedProjects() {
  const [projects, setProjects] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    setStatus('loading')
    fetchFeaturedProjects(3)
      .then((items) => {
        if (!active) return
        setProjects(items)
        setStatus(items.length ? 'ready' : 'empty')
      })
      .catch(() => {
        if (!active) return
        setProjects([])
        setStatus('error')
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <section id="projects" className="scroll-mt-24 bg-sand/60 py-20 sm:py-24 lg:py-32">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Selected Work"
              title="Featured interior projects"
              subtitle="A glimpse of residences and private spaces shaped with quiet luxury."
            />
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-walnut transition hover:text-charcoal"
            >
              View all
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {status === 'loading' ? (
          <p className="mt-12 text-sm text-muted lg:mt-16">Loading featured projects…</p>
        ) : null}

        {status === 'error' ? (
          <p className="mt-12 border border-line bg-panel px-4 py-3 text-sm text-muted lg:mt-16">
            Featured projects could not be loaded. Browse the full portfolio instead.
          </p>
        ) : null}

        {status === 'empty' ? (
          <p className="mt-12 text-sm text-muted lg:mt-16">Published featured projects will appear here.</p>
        ) : null}

        {projects.length ? (
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-7">
            {projects.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.08} className="group">
                <article>
                  <Link to={`/projects/${project.slug}`} className="block">
                    <div className="overflow-hidden bg-panel">
                      <OptimizedImage
                        src={project.coverImage.src}
                        alt={project.coverImage.alt}
                        className="aspect-[4/5] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
                        width={900}
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="mt-5 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[0.65rem] uppercase tracking-[0.24em] text-muted">
                          {project.categoryLabel} · {project.location.split(',')[0]}
                        </p>
                        <h3 className="mt-2 font-serif text-2xl tracking-tight text-charcoal transition group-hover:text-walnut sm:text-[1.7rem]">
                          {project.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-muted">{project.description}</p>
                      </div>
                      <span className="shrink-0 pt-1 text-xs tracking-[0.18em] text-walnut">
                        {project.year}
                      </span>
                    </div>
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  )
}
