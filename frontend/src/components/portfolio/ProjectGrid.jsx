import { AnimatePresence } from 'framer-motion'
import ProjectCard from './ProjectCard.jsx'

export default function ProjectGrid({ projects }) {
  return (
    <div className="columns-1 gap-x-6 sm:columns-2 lg:columns-3">
      <AnimatePresence mode="popLayout">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </AnimatePresence>
    </div>
  )
}
