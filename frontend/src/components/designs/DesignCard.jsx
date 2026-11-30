import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react'
import OptimizedImage from '../common/OptimizedImage.jsx'
import { finishTypeLabel, getCollectionMeta } from '../../constants/designCollections.js'
import { cx } from '../../utils/cx.js'

export default function DesignCard({ design, index = 0, className, to, onCustomize }) {
  const reduceMotion = useReducedMotion()
  const collection = getCollectionMeta(design.collection)
  const finish = finishTypeLabel(design.finishType)
  const href = to || (design.slug ? `/designs/${design.slug}` : collection?.href || '/collections')
  const canCustomize = Boolean(design.customizer?.enabled && typeof onCustomize === 'function')

  const media = (
    <>
      <div className="relative overflow-hidden bg-beige">
        <OptimizedImage
          src={design.coverImage?.src}
          alt={design.coverImage?.alt || design.title}
          className="aspect-[4/5] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
          width={900}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 opacity-0 transition duration-500 group-hover:opacity-100 sm:p-5">
          <p className="text-[0.65rem] uppercase tracking-[0.22em] text-ivory/85">
            {canCustomize ? 'Customize' : 'View design'}
          </p>
          {canCustomize ? (
            <SlidersHorizontal className="h-4 w-4 text-ivory" aria-hidden="true" />
          ) : (
            <ArrowUpRight className="h-4 w-4 text-ivory" aria-hidden="true" />
          )}
        </div>
        {canCustomize ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-2.5 py-1 text-[0.58rem] uppercase tracking-[0.16em] text-walnut shadow-sm">
            <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
            Interactive
          </span>
        ) : null}
      </div>

      <div className="mt-4 pr-1">
        <div className="flex flex-wrap gap-2">
          {collection ? (
            <span className="chip chip-pink px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em]">
              {collection.shortLabel}
            </span>
          ) : null}
          {finish ? (
            <span className="chip chip-green px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em]">
              {finish}
            </span>
          ) : null}
          {design.finish ? (
            <span className="chip chip-yellow px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em]">
              {design.finish}
            </span>
          ) : null}
        </div>
        <h3 className="mt-3 font-serif text-2xl tracking-tight text-charcoal transition group-hover:text-walnut sm:text-[1.65rem]">
          {design.title}
        </h3>
        {design.color || design.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {design.color || design.description}
          </p>
        ) : null}
      </div>
    </>
  )

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 8) * 0.04 }}
      className={cx('group', className)}
    >
      {canCustomize ? (
        <button
          type="button"
          onClick={() => onCustomize(design)}
          className="block w-full cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
        >
          {media}
        </button>
      ) : (
        <Link
          to={href}
          className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
        >
          {media}
        </Link>
      )}
    </motion.article>
  )
}
