import Modal from '../ui/Modal.jsx'
import StatusBadge from '../ui/StatusBadge.jsx'
import { SecondaryButton } from '../ui/Toolbar.jsx'
import { PROJECT_PROPERTY_TYPES } from '../../../constants/projectOptions.js'
import { resolveMediaUrl } from '../../../utils/mediaUrl.js'
import { titleCase } from '../../../utils/format.js'

export default function ProjectPreviewModal({ open, onClose, project, categoryName }) {
  if (!project) return null

  const propertyLabel =
    PROJECT_PROPERTY_TYPES.find((item) => item.value === project.propertyType)?.label
    || titleCase(project.propertyType)

  const cover = project.coverImage || project.images?.[0]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Project preview"
      description="This is how the project will appear once published."
      size="lg"
      footer={
        <div className="flex justify-end">
          <SecondaryButton onClick={onClose}>Close preview</SecondaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <StatusBadge value={project.isPublished ? 'published' : 'draft'} />
          {project.featured ? <StatusBadge value="featured" /> : null}
        </div>

        {cover?.src ? (
          <div className="overflow-hidden bg-sand">
            <img
              src={resolveMediaUrl(cover.src)}
              alt={cover.alt || project.title}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        ) : null}

        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">
            {categoryName || 'Category'} · {project.location || 'Location'} · {propertyLabel}
          </p>
          <h3 className="mt-2 font-serif text-3xl tracking-tight text-charcoal">
            {project.title || 'Untitled project'}
          </h3>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">
            {project.description || 'Add a description to complete this preview.'}
          </p>
        </div>

        {project.images?.length > 1 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {project.images.slice(0, 8).map((image, index) => (
              <img
                key={image.publicId || image.src || index}
                src={resolveMediaUrl(image.src)}
                alt={image.alt || `Preview ${index + 1}`}
                className="aspect-square w-full object-cover"
              />
            ))}
          </div>
        ) : null}
      </div>
    </Modal>
  )
}
