import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Eye, Save } from 'lucide-react'
import ImageUploader from '../../components/admin/projects/ImageUploader.jsx'
import ProjectPreviewModal from '../../components/admin/projects/ProjectPreviewModal.jsx'
import {
  CheckboxField,
  FormField,
  SelectInput,
  TextArea,
  TextInput,
} from '../../components/admin/ui/FormField.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import { TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import { PrimaryButton, SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import { PROJECT_PROPERTY_TYPES } from '../../constants/projectOptions.js'
import { useToast } from '../../context/ToastContext.jsx'
import { adminCategoriesApi, adminProjectsApi } from '../../services/adminApi.js'

const emptyForm = {
  title: '',
  description: '',
  location: '',
  propertyType: 'apartment',
  year: new Date().getFullYear().toString(),
  category: '',
  featured: false,
  isPublished: false,
  order: 0,
  images: [],
  coverKey: '',
}

function toForm(project) {
  const images = Array.isArray(project.images) && project.images.length
    ? project.images
    : project.coverImage
      ? [project.coverImage]
      : []

  return {
    title: project.title || '',
    description: project.description || '',
    location: project.location || '',
    propertyType: project.propertyType || 'apartment',
    year: project.year || '',
    category: project.category?._id || project.category || '',
    featured: Boolean(project.featured),
    isPublished: Boolean(project.isPublished),
    order: project.order ?? 0,
    images: images.map((item, index) => ({ ...item, order: item.order ?? index })),
    coverKey: project.coverImage?.publicId || project.coverImage?.src || images[0]?.publicId || images[0]?.src || '',
  }
}

function buildPayload(form) {
  if (!form.images.length) {
    throw new Error('Add at least one project image before saving.')
  }

  const images = form.images.map((item, index) => ({
    src: item.src,
    alt: item.alt || form.title.trim(),
    publicId: item.publicId || '',
    width: item.width || 0,
    height: item.height || 0,
    format: item.format || '',
    bytes: item.bytes || 0,
    order: index,
    provider: item.provider || (item.src?.startsWith('/uploads/') ? 'local' : 'cloudinary'),
  }))

  const coverImage =
    images.find((item) => (item.publicId || item.src) === form.coverKey) || images[0]

  return {
    title: form.title.trim(),
    description: form.description.trim(),
    location: form.location.trim(),
    propertyType: form.propertyType,
    year: form.year.trim(),
    category: form.category,
    featured: form.featured,
    isPublished: form.isPublished,
    order: Number(form.order) || 0,
    coverImage: {
      ...coverImage,
      alt: coverImage.alt || form.title.trim(),
    },
    images,
  }
}

export default function ProjectEditorPage() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState(emptyForm)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    adminCategoriesApi
      .list({ limit: 100 })
      .then((data) => setCategories(data.items || []))
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (!isEditing) return undefined
    let cancelled = false

    ;(async () => {
      setLoading(true)
      try {
        const project = await adminProjectsApi.get(id)
        if (!cancelled) setForm(toForm(project))
      } catch (error) {
        if (!cancelled) {
          toast.error(error.message || 'Unable to load project')
          navigate('/admin/projects', { replace: true })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEditing, navigate])

  const categoryName = useMemo(
    () => categories.find((item) => item._id === form.category)?.name || '',
    [categories, form.category],
  )

  const onChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const onSave = async (event, { publish } = {}) => {
    event?.preventDefault?.()
    setSaving(true)

    try {
      const payload = buildPayload({
        ...form,
        isPublished: publish === undefined ? form.isPublished : publish,
      })

      if (isEditing) {
        await adminProjectsApi.update(id, payload)
        toast.success(publish ? 'Project published' : 'Project saved')
      } else {
        const created = await adminProjectsApi.create(payload)
        toast.success(publish ? 'Project published' : 'Project created')
        navigate(`/admin/projects/${created._id || created.id}/edit`, { replace: true })
        return
      }

      if (publish !== undefined) {
        setForm((current) => ({ ...current, isPublished: publish }))
      }
    } catch (error) {
      toast.error(error.message || 'Unable to save project')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={isEditing ? 'Edit project' : 'New project'} />
        <TableSkeleton rows={8} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEditing ? 'Edit project' : 'New project'}
        description="Add photographs, details, and publish when the story feels ready."
        actions={
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/projects"
              className="inline-flex min-h-11 items-center gap-2 border border-line bg-white px-4 text-sm text-charcoal transition hover:border-charcoal"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to list
            </Link>
            <SecondaryButton type="button" onClick={() => setPreviewOpen(true)} disabled={saving}>
              <Eye className="size-4" aria-hidden />
              Preview
            </SecondaryButton>
          </div>
        }
      />

      <form className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]" onSubmit={(event) => onSave(event)}>
        <div className="space-y-6">
          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Project details</h2>
            <p className="mt-1 text-sm text-muted">Keep this clear and simple for website visitors.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormField id="project-title" label="Project title" className="sm:col-span-2">
                <TextInput id="project-title" name="title" value={form.title} onChange={onChange} required />
              </FormField>
              <FormField id="project-location" label="Location">
                <TextInput id="project-location" name="location" value={form.location} onChange={onChange} required />
              </FormField>
              <FormField id="project-property-type" label="Property type">
                <SelectInput
                  id="project-property-type"
                  name="propertyType"
                  value={form.propertyType}
                  onChange={onChange}
                  required
                >
                  {PROJECT_PROPERTY_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField id="project-category" label="Category">
                <SelectInput id="project-category" name="category" value={form.category} onChange={onChange} required>
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField id="project-year" label="Year">
                <TextInput id="project-year" name="year" value={form.year} onChange={onChange} />
              </FormField>
              <FormField id="project-description" label="Description" className="sm:col-span-2">
                <TextArea
                  id="project-description"
                  name="description"
                  value={form.description}
                  onChange={onChange}
                  rows={6}
                  required
                />
              </FormField>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Photographs</h2>
            <p className="mt-1 text-sm text-muted">
              Upload multiple images, choose a cover, reorder, and remove any you do not need.
            </p>
            <div className="mt-5">
              <ImageUploader
                images={form.images}
                coverPublicId={form.coverKey}
                disabled={saving}
                onChange={(images) => setForm((current) => ({ ...current, images }))}
                onCoverChange={(coverKey) => setForm((current) => ({ ...current, coverKey }))}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Publishing</h2>
            <p className="mt-1 text-sm text-muted">
              Published projects appear on the website immediately—no redeploy needed.
            </p>
            <div className="mt-5 space-y-4">
              <CheckboxField
                id="project-published"
                name="isPublished"
                label="Published on website"
                checked={form.isPublished}
                onChange={onChange}
              />
              <CheckboxField
                id="project-featured"
                name="featured"
                label="Featured on homepage"
                checked={form.featured}
                onChange={onChange}
              />
              <FormField id="project-order" label="Display order">
                <TextInput
                  id="project-order"
                  name="order"
                  type="number"
                  min="0"
                  value={form.order}
                  onChange={onChange}
                />
              </FormField>
            </div>

            <div className="mt-6 grid gap-3">
              <PrimaryButton type="submit" disabled={saving}>
                <Save className="size-4" aria-hidden />
                {saving ? 'Saving…' : 'Save project'}
              </PrimaryButton>
              <SecondaryButton
                type="button"
                disabled={saving}
                onClick={(event) => onSave(event, { publish: true })}
              >
                Save & publish
              </SecondaryButton>
              {form.isPublished ? (
                <SecondaryButton
                  type="button"
                  disabled={saving}
                  onClick={(event) => onSave(event, { publish: false })}
                >
                  Unpublish
                </SecondaryButton>
              ) : null}
            </div>
          </section>

          <section className="border border-line bg-ivory/60 p-5 text-sm text-muted">
            <p className="font-medium text-charcoal">Quick tip</p>
            <p className="mt-2 leading-relaxed">
              Start as a draft, preview the story, then publish when the photographs and description feel complete.
            </p>
          </section>
        </aside>
      </form>

      <ProjectPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        categoryName={categoryName}
        project={{
          ...form,
          coverImage: form.images.find((item) => (item.publicId || item.src) === form.coverKey) || form.images[0],
        }}
      />
    </div>
  )
}
