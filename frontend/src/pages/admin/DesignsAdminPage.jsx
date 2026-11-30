import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import CustomizerEditor from '../../components/admin/designs/CustomizerEditor.jsx'
import ImageUploader from '../../components/admin/projects/ImageUploader.jsx'
import ConfirmDialog from '../../components/admin/ui/ConfirmDialog.jsx'
import DataTable from '../../components/admin/ui/DataTable.jsx'
import {
  CheckboxField,
  FormField,
  SelectInput,
  TextArea,
  TextInput,
} from '../../components/admin/ui/FormField.jsx'
import Modal from '../../components/admin/ui/Modal.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import Pagination from '../../components/admin/ui/Pagination.jsx'
import StatusBadge from '../../components/admin/ui/StatusBadge.jsx'
import { TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import Toolbar, { PrimaryButton, SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import {
  DESIGN_COLLECTIONS,
  DESIGN_FINISH_TYPES,
  finishTypeLabel,
  getCollectionMeta,
} from '../../constants/designCollections.js'
import { useToast } from '../../context/ToastContext.jsx'
import { useAdminList } from '../../hooks/useAdminList.js'
import { adminDesignsApi } from '../../services/adminApi.js'
import { formatDate } from '../../utils/format.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

const emptyCustomizer = {
  enabled: false,
  canvasWidth: 1200,
  canvasHeight: 1500,
  baseImage: null,
  optionGroups: [],
  layers: [],
}

const emptyForm = {
  title: '',
  description: '',
  collection: 'wardrobes',
  finishType: 'laminate',
  finish: '',
  color: '',
  materialsText: '',
  order: 0,
  featured: false,
  isPublished: true,
  images: [],
  coverKey: '',
  customizer: emptyCustomizer,
}

function toForm(item) {
  const images = Array.isArray(item.images) && item.images.length
    ? item.images
    : item.coverImage
      ? [item.coverImage]
      : []

  return {
    title: item.title || '',
    description: item.description || '',
    collection: item.collection || 'wardrobes',
    finishType: item.finishType || 'laminate',
    finish: item.finish || '',
    color: item.color || '',
    materialsText: Array.isArray(item.materials) ? item.materials.join(', ') : '',
    order: item.order ?? 0,
    featured: Boolean(item.featured),
    isPublished: Boolean(item.isPublished),
    images: images.map((entry, index) => ({ ...entry, order: entry.order ?? index })),
    coverKey: item.coverImage?.publicId || item.coverImage?.src || images[0]?.publicId || images[0]?.src || '',
    customizer: item.customizer
      ? {
          enabled: Boolean(item.customizer.enabled),
          canvasWidth: item.customizer.canvasWidth || 1200,
          canvasHeight: item.customizer.canvasHeight || 1500,
          baseImage: item.customizer.baseImage || null,
          optionGroups: Array.isArray(item.customizer.optionGroups)
            ? item.customizer.optionGroups
            : [],
          layers: Array.isArray(item.customizer.layers) ? item.customizer.layers : [],
        }
      : { ...emptyCustomizer },
  }
}

function buildPayload(form) {
  if (!form.images.length) {
    throw new Error('Upload at least one image before saving.')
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

  const materials = String(form.materialsText || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

  return {
    title: form.title.trim(),
    description: form.description.trim(),
    collection: form.collection,
    finishType: form.finishType,
    finish: form.finish.trim(),
    color: form.color.trim(),
    materials,
    order: Number(form.order) || 0,
    featured: form.featured,
    isPublished: form.isPublished,
    coverImage: {
      ...coverImage,
      alt: coverImage.alt || form.title.trim(),
    },
    images,
    customizer: form.customizer || emptyCustomizer,
  }
}

export default function DesignsAdminPage() {
  const toast = useToast()
  const fetcher = useCallback((params) => adminDesignsApi.list(params), [])
  const list = useAdminList(fetcher, {
    initialFilters: { published: '', collection: '', finishType: '', featured: '' },
  })

  const [collections, setCollections] = useState(DESIGN_COLLECTIONS)
  const [finishTypes, setFinishTypes] = useState(DESIGN_FINISH_TYPES)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    adminDesignsApi
      .meta()
      .then((data) => {
        if (Array.isArray(data?.collections) && data.collections.length) {
          setCollections(data.collections)
        }
        if (Array.isArray(data?.finishTypes) && data.finishTypes.length) {
          setFinishTypes(data.finishTypes)
        }
      })
      .catch(() => {})
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm(toForm(item))
    setModalOpen(true)
  }

  const onChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const onSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = buildPayload(form)
      if (editing) {
        await adminDesignsApi.update(editing._id || editing.id, payload)
        toast.success('Design saved')
      } else {
        await adminDesignsApi.create(payload)
        toast.success('Design created')
      }
      setModalOpen(false)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to save design')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminDesignsApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Design deleted')
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete design')
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'image',
        header: 'Image',
        render: (row) =>
          row.coverImage?.src ? (
            <img
              src={resolveMediaUrl(row.coverImage.src)}
              alt={row.coverImage.alt || row.title || 'Design'}
              className="size-14 object-cover"
            />
          ) : (
            <span className="text-xs text-muted">No image</span>
          ),
      },
      {
        key: 'title',
        header: 'Design',
        render: (row) => (
          <div>
            <p className="font-medium">{row.title || 'Untitled'}</p>
            <p className="mt-0.5 text-xs text-muted">
              {getCollectionMeta(row.collection)?.shortLabel || row.collection}
              {row.finishType ? ` · ${finishTypeLabel(row.finishType)}` : ''}
            </p>
          </div>
        ),
      },
      {
        key: 'flags',
        header: 'Flags',
        className: 'hidden md:table-cell',
        cellClassName: 'hidden md:table-cell',
        render: (row) => (
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge value={row.isPublished ? 'published' : 'draft'} />
            {row.featured ? <StatusBadge value="featured" /> : null}
          </div>
        ),
      },
      {
        key: 'order',
        header: 'Order',
        className: 'hidden lg:table-cell',
        cellClassName: 'hidden lg:table-cell text-muted',
      },
      {
        key: 'updatedAt',
        header: 'Updated',
        className: 'hidden xl:table-cell',
        cellClassName: 'hidden xl:table-cell text-muted',
        render: (row) => formatDate(row.updatedAt),
      },
      {
        key: 'actions',
        header: '',
        cellClassName: 'text-right',
        render: (row) => (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => openEdit(row)}
              className="inline-flex size-9 items-center justify-center border border-line hover:border-charcoal"
              aria-label="Edit"
            >
              <Pencil className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="inline-flex size-9 items-center justify-center border border-line text-red-900 hover:border-red-900"
              aria-label="Delete"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Designs"
        description="Manage the public design catalogue — wardrobes, kitchens, laminates, acrylic, and more."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="size-4" />
            Add design
          </PrimaryButton>
        }
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search title, finish, colour…"
        filters={[
          {
            id: 'designs-collection',
            label: 'Collection',
            value: list.filters.collection ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, collection: value })),
            options: [
              { value: '', label: 'All collections' },
              ...collections.map((item) => ({ value: item.value, label: item.shortLabel || item.label })),
            ],
          },
          {
            id: 'designs-finish',
            label: 'Finish',
            value: list.filters.finishType ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, finishType: value })),
            options: [
              { value: '', label: 'All finishes' },
              ...finishTypes.map((value) => ({ value, label: finishTypeLabel(value) })),
            ],
          },
          {
            id: 'designs-published',
            label: 'Status',
            value: list.filters.published ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, published: value })),
            options: [
              { value: '', label: 'All' },
              { value: 'true', label: 'Published' },
              { value: 'false', label: 'Draft' },
            ],
          },
          {
            id: 'designs-featured',
            label: 'Featured',
            value: list.filters.featured ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, featured: value })),
            options: [
              { value: '', label: 'Any' },
              { value: 'true', label: 'Featured' },
              { value: 'false', label: 'Not featured' },
            ],
          },
        ]}
      />

      {list.error ? (
        <p className="border border-red-900/15 bg-white px-4 py-3 text-sm text-red-900">{list.error}</p>
      ) : null}

      {list.loading ? (
        <TableSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={list.items}
            emptyTitle="No designs yet"
            emptyMessage="Create your first catalogue design with photographs and finish details."
            emptyAction={
              <PrimaryButton onClick={openCreate}>
                <Plus className="size-4" />
                Add first design
              </PrimaryButton>
            }
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit design' : 'Add design'}
        description="Upload images, choose a cover, and set collection / finish details."
        size="lg"
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="design-form" disabled={saving}>
              {saving ? 'Saving…' : 'Save design'}
            </PrimaryButton>
          </div>
        }
      >
        <form id="design-form" className="space-y-4" onSubmit={onSave}>
          <FormField id="design-title" label="Title">
            <TextInput
              id="design-title"
              name="title"
              value={form.title}
              onChange={onChange}
              required
              placeholder="Walnut sliding wardrobe"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="design-collection" label="Collection">
              <SelectInput
                id="design-collection"
                name="collection"
                value={form.collection}
                onChange={onChange}
                required
              >
                {collections.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <FormField id="design-finish-type" label="Finish type">
              <SelectInput
                id="design-finish-type"
                name="finishType"
                value={form.finishType}
                onChange={onChange}
              >
                {finishTypes.map((value) => (
                  <option key={value} value={value}>
                    {finishTypeLabel(value)}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="design-finish" label="Finish">
              <TextInput
                id="design-finish"
                name="finish"
                value={form.finish}
                onChange={onChange}
                placeholder="Matte walnut laminate"
              />
            </FormField>
            <FormField id="design-color" label="Colour">
              <TextInput
                id="design-color"
                name="color"
                value={form.color}
                onChange={onChange}
                placeholder="Warm walnut"
              />
            </FormField>
          </div>

          <FormField id="design-materials" label="Materials" hint="Comma-separated list">
            <TextInput
              id="design-materials"
              name="materialsText"
              value={form.materialsText}
              onChange={onChange}
              placeholder="Plywood, laminate, soft-close hinges"
            />
          </FormField>

          <FormField id="design-description" label="Description">
            <TextArea
              id="design-description"
              name="description"
              value={form.description}
              onChange={onChange}
              rows={4}
            />
          </FormField>

          <FormField id="design-order" label="Display order">
            <TextInput
              id="design-order"
              name="order"
              type="number"
              min="0"
              value={form.order}
              onChange={onChange}
            />
          </FormField>

          <div className="flex flex-wrap gap-5">
            <CheckboxField
              id="design-published"
              name="isPublished"
              label="Published on website"
              checked={form.isPublished}
              onChange={onChange}
            />
            <CheckboxField
              id="design-featured"
              name="featured"
              label="Featured on homepage"
              checked={form.featured}
              onChange={onChange}
            />
          </div>

          <div>
            <p className="mb-2 text-[0.68rem] uppercase tracking-[0.18em] text-muted">Photographs</p>
            <ImageUploader
              images={form.images}
              coverPublicId={form.coverKey}
              onChange={(images) => setForm((current) => ({ ...current, images }))}
              onCoverChange={(coverKey) => setForm((current) => ({ ...current, coverKey }))}
              disabled={saving}
            />
          </div>

          <CustomizerEditor
            value={form.customizer}
            designTitle={form.title}
            onChange={(customizer) => setForm((current) => ({ ...current, customizer }))}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete design?"
        description={`“${deleteTarget?.title || 'This design'}” will be removed from the catalogue.`}
        confirmLabel="Delete design"
      />
    </div>
  )
}
