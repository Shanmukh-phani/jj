import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Images } from 'lucide-react'
import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import Reveal from '../components/common/Reveal.jsx'
import Seo from '../components/common/Seo.jsx'
import CategoryFilter from '../components/portfolio/CategoryFilter.jsx'
import ProjectGrid from '../components/portfolio/ProjectGrid.jsx'
import Container from '../components/layout/Container.jsx'
import { PROJECT_PAGE_SIZE } from '../data/projects.js'
import { fetchProjectCategories, fetchProjects } from '../services/projectService.js'

export default function ProjectsPage() {
  const reduceMotion = useReducedMotion()
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || 'all'

  const [categories, setCategories] = useState([])
  const [projects, setProjects] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loadedCategory, setLoadedCategory] = useState(null)
  const [failed, setFailed] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  const status =
    failed ? 'error' : loadedCategory !== category ? 'loading' : 'ready'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [reduceMotion])

  useEffect(() => {
    let active = true

    fetchProjectCategories().then((items) => {
      if (active) setCategories(items)
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    fetchProjects({ category, page: 1, pageSize: PROJECT_PAGE_SIZE })
      .then((result) => {
        if (!active) return
        setProjects(result.items)
        setTotal(result.total)
        setPage(1)
        setFailed(false)
        setLoadedCategory(category)
      })
      .catch(() => {
        if (!active) return
        setFailed(true)
        setLoadedCategory(category)
      })

    return () => {
      active = false
    }
  }, [category])

  const hasMore = projects.length < total
  const activeLabel = useMemo(
    () => categories.find((item) => item.slug === category)?.label || 'Projects',
    [categories, category],
  )

  const onCategoryChange = (nextCategory) => {
    const params = new URLSearchParams(searchParams)
    if (nextCategory === 'all') params.delete('category')
    else params.set('category', nextCategory)
    setSearchParams(params, { replace: true })
  }

  const onLoadMore = async () => {
    const nextPage = page + 1
    setLoadingMore(true)
    try {
      const result = await fetchProjects({
        category,
        page: nextPage,
        pageSize: PROJECT_PAGE_SIZE,
      })
      setProjects(result.items)
      setTotal(result.total)
      setPage(nextPage)
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title={category === 'all' ? 'Projects' : activeLabel}
        description="Explore interiors across living rooms, kitchens, bedrooms, and complete homes—each project composed for atmosphere first."
        path={category === 'all' ? '/projects' : `/projects?category=${category}`}
      />
      <Container>
        <Reveal>
          <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">
            Portfolio
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Spaces told through material, light, and photograph.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Explore interiors across living rooms, kitchens, bedrooms, and complete homes—each project
            composed for atmosphere first.
          </p>
        </Reveal>

        <div className="mt-10 sm:mt-12">
          <CategoryFilter
            categories={categories}
            active={category}
            onChange={onCategoryChange}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-y border-line py-4 text-sm text-muted">
          <p>
            Showing{' '}
            <span className="text-charcoal">
              {status === 'ready' ? projects.length : 0} of {status === 'ready' ? total : '—'}
            </span>{' '}
            in {activeLabel}
          </p>
          {category !== 'all' ? (
            <button
              type="button"
              onClick={() => onCategoryChange('all')}
              className="text-[0.7rem] uppercase tracking-[0.2em] text-walnut transition hover:text-charcoal"
            >
              Clear filter
            </button>
          ) : null}
        </div>

        <div className="mt-10 min-h-[20rem] sm:mt-12">
          {status === 'loading' ? (
            <LoadingState title="Loading portfolio" message="Gathering project photographs." />
          ) : null}

          {status === 'error' ? (
            <EmptyState
              title="Projects could not be loaded"
              message="Please refresh the page and try again."
              action={<Button onClick={() => window.location.reload()}>Refresh</Button>}
            />
          ) : null}

          {status === 'ready' && projects.length === 0 ? (
            <EmptyState
              title="No projects in this category"
              message="Try another room type, or view the full portfolio."
              icon={<Images className="h-5 w-5" aria-hidden="true" />}
              action={<Button onClick={() => onCategoryChange('all')}>View all projects</Button>}
            />
          ) : null}

          {status === 'ready' && projects.length > 0 ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={category}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProjectGrid projects={projects} />
              </motion.div>
            </AnimatePresence>
          ) : null}
        </div>

        {status === 'ready' && hasMore ? (
          <div className="mt-12 flex justify-center sm:mt-14">
            <Button onClick={onLoadMore} variant="secondary" disabled={loadingMore}>
              {loadingMore ? 'Loading…' : 'Load more projects'}
            </Button>
          </div>
        ) : null}
      </Container>
    </div>
  )
}
