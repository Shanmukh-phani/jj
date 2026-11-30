import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, LayoutGrid } from 'lucide-react'
import CollectionHero from '../components/designs/CollectionHero.jsx'
import DesignGrid from '../components/designs/DesignGrid.jsx'
import DesignCustomizer from '../components/customizer/DesignCustomizer.jsx'
import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import Seo from '../components/common/Seo.jsx'
import Container from '../components/layout/Container.jsx'
import {
  DESIGN_COLLECTIONS,
  DESIGN_FINISH_TYPES,
  finishTypeLabel,
  getCollectionMeta,
} from '../constants/designCollections.js'
import { fetchDesignMeta, fetchDesigns } from '../services/designService.js'
import { cx } from '../utils/cx.js'

const chipTones = [
  { idle: 'chip-pink', active: 'chip-pink-active' },
  { idle: 'chip-blue', active: 'chip-blue-active' },
  { idle: 'chip-green', active: 'chip-green-active' },
  { idle: 'chip-yellow', active: 'chip-yellow-active' },
  { idle: 'chip-violet', active: 'chip-violet-active' },
  { idle: 'chip-coral', active: 'chip-coral-active' },
]

export default function CollectionPage() {
  const { collection: collectionParam } = useParams()
  const meta = getCollectionMeta(collectionParam)

  const [finishTypes, setFinishTypes] = useState(DESIGN_FINISH_TYPES)
  const [finishType, setFinishType] = useState('all')
  const [designs, setDesigns] = useState([])
  const [status, setStatus] = useState('loading')
  const [customizerDesign, setCustomizerDesign] = useState(null)

  const handleCustomize = useCallback((design) => {
    setCustomizerDesign(design)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [collectionParam])

  useEffect(() => {
    setFinishType('all')
  }, [collectionParam])

  useEffect(() => {
    let active = true
    fetchDesignMeta().then((result) => {
      if (!active) return
      if (Array.isArray(result.finishTypes) && result.finishTypes.length) {
        setFinishTypes(result.finishTypes)
      }
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!meta) {
      setDesigns([])
      setStatus('empty')
      return undefined
    }

    let active = true
    setStatus('loading')
    fetchDesigns({
      collection: collectionParam,
      finishType: finishType === 'all' ? '' : finishType,
      limit: 48,
      page: 1,
    })
      .then((result) => {
        if (!active) return
        setDesigns(result.items)
        setStatus(result.items.length ? 'ready' : 'empty')
      })
      .catch(() => {
        if (!active) return
        setDesigns([])
        setStatus('error')
      })

    return () => {
      active = false
    }
  }, [collectionParam, finishType, meta])

  const filters = useMemo(
    () => [
      { value: 'all', label: 'All finishes' },
      ...finishTypes.map((value) => ({ value, label: finishTypeLabel(value) })),
    ],
    [finishTypes],
  )

  if (!meta) {
    return (
      <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32">
        <Seo title="Collection not found" path={`/collections/${collectionParam}`} noIndex />
        <Container>
          <EmptyState
            title="Collection not found"
            message="This collection is not part of the current catalogue."
            action={<Button href="/collections">Browse collections</Button>}
          />
          <div className="mt-10 flex flex-wrap gap-2">
            {DESIGN_COLLECTIONS.map((item) => (
              <Link
                key={item.value}
                to={item.href}
                className="chip chip-pink px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em]"
              >
                {item.shortLabel}
              </Link>
            ))}
          </div>
        </Container>
      </div>
    )
  }

  return (
    <div className="page-shell pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-32">
      <Seo
        title={meta.label}
        description={meta.description}
        path={meta.href}
      />
      <Container>
        <Link
          to="/collections"
          className="inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-muted transition hover:text-charcoal"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All collections
        </Link>

        <div className="mt-8">
          <CollectionHero
            eyebrow={meta.shortLabel}
            title={meta.label}
            subtitle={meta.description}
          />
        </div>

        <div className="chip-rail mt-10 flex flex-wrap gap-2 border-y py-4 sm:mt-12">
          {filters.map((filter, index) => {
            const tone = chipTones[index % chipTones.length]
            const isActive = finishType === filter.value
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setFinishType(filter.value)}
                className={cx(
                  'chip min-h-10 px-4 text-[0.68rem] uppercase tracking-[0.18em]',
                  isActive ? tone.active : tone.idle,
                )}
              >
                {filter.label}
              </button>
            )
          })}
        </div>

        <div className="mt-10 min-h-[16rem] sm:mt-12">
          {status === 'loading' ? (
            <LoadingState title="Loading designs" message="Gathering finishes and photographs." />
          ) : null}

          {status === 'error' ? (
            <EmptyState
              title="Designs could not be loaded"
              message="Please refresh the page and try again."
              action={<Button href="/collections">Back to collections</Button>}
            />
          ) : null}

          {status === 'empty' ? (
            <EmptyState
              title="No designs in this collection yet"
              message="Published designs for this finish will appear here soon."
              icon={<LayoutGrid className="h-5 w-5" aria-hidden="true" />}
              action={<Button href="/contact">Enquire about this collection</Button>}
            />
          ) : null}

          {status === 'ready' ? (
            <DesignGrid designs={designs} onCustomize={handleCustomize} />
          ) : null}
        </div>
      </Container>

      {customizerDesign ? (
        <DesignCustomizer
          key={customizerDesign.slug || customizerDesign.id}
          design={customizerDesign}
          open
          onClose={() => setCustomizerDesign(null)}
        />
      ) : null}
    </div>
  )
}
