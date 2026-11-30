import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import OptimizedImage from '../components/common/OptimizedImage.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import ProjectGallery from '../components/portfolio/ProjectGallery.jsx'
import Container from '../components/layout/Container.jsx'
import {
  fetchProjectBySlug,
  fetchRelatedProjects,
} from '../services/projectService.js'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const [project, setProject] = useState(null)
  const [related, setRelated] = useState([])
  const [loadedSlug, setLoadedSlug] = useState(null)
  const [failed, setFailed] = useState(false)

  const status =
    failed
      ? 'error'
      : loadedSlug !== slug
        ? 'loading'
        : project
          ? 'ready'
          : 'empty'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [slug])

  useEffect(() => {
    let active = true

    fetchProjectBySlug(slug)
      .then(async (result) => {
        if (!active) return
        if (!result) {
          setProject(null)
          setRelated([])
          setFailed(false)
          setLoadedSlug(slug)
          return
        }

        const relatedProjects = await fetchRelatedProjects(result, 3)
        if (!active) return
        setProject(result)
        setRelated(relatedProjects)
        setFailed(false)
        setLoadedSlug(slug)
      })
      .catch(() => {
        if (!active) return
        setFailed(true)
        setProject(null)
        setRelated([])
        setLoadedSlug(slug)
      })

    return () => {
      active = false
    }
  }, [slug])

  if (status === 'loading') {
    return (
      <div className="pt-28 sm:pt-32">
        <Seo title="Loading project" path={`/projects/${slug}`} noIndex />
        <LoadingState title="Opening project" message="Preparing photographs and details." />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="pt-28 sm:pt-32">
        <Seo title="Unable to load project" path={`/projects/${slug}`} noIndex />
        <ErrorState
          title="Unable to load project"
          message="Please check your connection and try again."
          action={<Button href="/projects">Back to projects</Button>}
        />
      </div>
    )
  }

  if (status === 'empty' || !project) {
    return (
      <div className="pt-28 sm:pt-32">
        <Seo title="Project not found" path={`/projects/${slug}`} noIndex />
        <EmptyState
          title="Project not found"
          message="This project is not in the current portfolio."
          action={<Button href="/projects">Back to projects</Button>}
        />
      </div>
    )
  }

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title={project.title}
        description={project.description}
        image={project.coverImage?.src}
        path={`/projects/${project.slug}`}
      />
      <Container>
        <Reveal>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-muted transition hover:text-charcoal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All projects
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <Reveal>
            <p className="eyebrow-glow text-[0.7rem] uppercase tracking-[0.28em]">
              {project.categoryLabel}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {project.title}
            </h1>
          </Reveal>

          <Reveal delay={0.08}>
            <dl className="grid grid-cols-2 gap-6 border-t border-line pt-6 text-sm sm:grid-cols-3 lg:border-t-0 lg:pt-0">
              <div>
                <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Location</dt>
                <dd className="mt-2 text-charcoal">{project.location}</dd>
              </div>
              <div>
                <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Year</dt>
                <dd className="mt-2 text-charcoal">{project.year}</dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Category</dt>
                <dd className="mt-2 text-charcoal">{project.categoryLabel}</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-muted sm:mt-10 sm:text-lg">
            {project.description}
          </p>
        </Reveal>

        <div className="mt-12 sm:mt-14">
          <ProjectGallery images={project.images} />
        </div>

        <Reveal>
          <div className="mt-16 flex flex-col gap-5 border-y border-line py-10 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.28em] text-walnut">Next step</p>
              <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
                Begin a conversation about your space.
              </h2>
            </div>
            <Button href="/contact" size="lg">
              Request a consultation
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Reveal>

        {related.length > 0 ? (
          <section className="mt-16 sm:mt-20" aria-labelledby="related-heading">
            <Reveal>
              <div className="flex items-end justify-between gap-4">
                <h2 id="related-heading" className="font-serif text-3xl tracking-tight sm:text-4xl">
                  Related projects
                </h2>
                <Link
                  to={`/projects?category=${project.category}`}
                  className="hidden text-[0.7rem] uppercase tracking-[0.22em] text-walnut transition hover:text-charcoal sm:inline-flex"
                >
                  More in {project.categoryLabel}
                </Link>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Reveal key={item.id}>
                  <Link to={`/projects/${item.slug}`} className="group block">
                    <div className="overflow-hidden bg-sand">
                      <OptimizedImage
                        src={item.coverImage.src}
                        alt={item.coverImage.alt}
                        className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                        width={800}
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    </div>
                    <p className="mt-4 text-[0.62rem] uppercase tracking-[0.22em] text-muted">
                      {item.location.split(',')[0]}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl tracking-tight transition group-hover:text-walnut">
                      {item.title}
                    </h3>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </div>
  )
}
