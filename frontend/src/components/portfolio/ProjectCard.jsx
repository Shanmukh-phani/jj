import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import OptimizedImage from '../common/OptimizedImage.jsx'
import { cx } from '../../utils/cx.js'

const aspectClasses = {
  portrait: 'aspect-[4/5]',
  landscape: 'aspect-[5/4]',
  tall: 'aspect-[3/4]',
}

export default function ProjectCard({ project, index = 0 }) {
  const reduceMotion = useReducedMotion()
  const aspect = index % 5 === 1 || index % 5 === 3 ? 'landscape' : index % 5 === 2 ? 'tall' : 'portrait'

  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 6) * 0.04 }}
      className="group mb-6 break-inside-avoid sm:mb-7"
    >
      <Link to={`/projects/${project.slug}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass">
        <div className="relative overflow-hidden bg-sand">
          <OptimizedImage
            src={project.coverImage.src}
            alt={project.coverImage.alt}
            className={cx(
              'w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]',
              aspectClasses[aspect],
            )}
            width={900}
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 opacity-0 transition duration-500 group-hover:opacity-100 sm:p-5">
            <p className="text-[0.65rem] uppercase tracking-[0.22em] text-ivory/85">
              View project
            </p>
            <ArrowUpRight className="h-4 w-4 text-ivory" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-4 pr-2">
          <p className="text-[0.62rem] uppercase tracking-[0.22em] text-muted">
            {project.categoryLabel} · {project.location.split(',')[0]}
          </p>
          <h3 className="mt-2 font-serif text-2xl tracking-tight text-charcoal transition group-hover:text-walnut sm:text-[1.65rem]">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {project.description}
          </p>
        </div>
      </Link>
    </motion.article>
  )
}
