import { useCallback, useMemo, useRef, useState } from 'react'
import { ImagePlus, Pencil, Plus, Trash2, UploadCloud } from 'lucide-react'
import ConfirmDialog from '../../components/admin/ui/ConfirmDialog.jsx'
import DataTable from '../../components/admin/ui/DataTable.jsx'
import { CheckboxField, FormField, TextArea, TextInput } from '../../components/admin/ui/FormField.jsx'
import Modal from '../../components/admin/ui/Modal.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import Pagination from '../../components/admin/ui/Pagination.jsx'
import SingleImageField from '../../components/admin/ui/SingleImageField.jsx'
import StatusBadge from '../../components/admin/ui/StatusBadge.jsx'
import { TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import Toolbar, { PrimaryButton, SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '../../constants/projectOptions.js'
import { useToast } from '../../context/ToastContext.jsx'
import { useAdminList } from '../../hooks/useAdminList.js'
import { adminGalleryApi } from '../../services/adminApi.js'
import { uploadProjectImages } from '../../services/uploadService.js'
import { formatDate } from '../../utils/format.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

const emptyForm = {
  title: '',
  caption: '',
  category: '',
  order: 0,
  isPublished: true,
  image: { src: '', alt: '', publicId: '', provider: '' },
}

export default function GalleryAdminPage() {
  const toast = useToast()
  const bulkInputRef = useRef(null)
  const fetcher = useCallback((params) => adminGalleryApi.list(params), [])
  const list = useAdminList(fetcher, { initialFilters: { published: '' } })
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [bulkUploading, setBulkUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      title: item.title || '',
      caption: item.caption || '',
      category: item.category || '',
      order: item.order ?? 0,
      isPublished: Boolean(item.isPublished),
      image: {
        src: item.image?.src || '',
        alt: item.image?.alt || '',
        publicId: item.image?.publicId || '',
        provider: item.image?.provider || '',
      },
    })
    setModalOpen(true)
  }

  const onChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const onSave = async (event) => {
    event.preventDefault()
    if (!form.image?.src) {
      toast.error('Upload a gallery image first')
      return
    }

    setSaving(true)
    const payload = {
      title: form.title.trim(),
      caption: form.caption.trim(),
      category: form.category.trim(),
      order: Number(form.order) || 0,
      isPublished: form.isPublished,
      image: {
        src: form.image.src,
        alt: form.image.alt || form.title.trim() || 'Gallery image',
        publicId: form.image.publicId || '',
        provider: form.image.provider || '',
      },
    }

    try {
      if (editing) {
        await adminGalleryApi.update(editing._id || editing.id, payload)
        toast.success('Gallery item saved')
      } else {
        await adminGalleryApi.create(payload)
        toast.success('Gallery item created')
      }
      setModalOpen(false)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to save gallery item')
    } finally {
      setSaving(false)
    }
  }

  const onBulkUpload = async (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length || bulkUploading) return

    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: use JPEG, PNG, WebP, or GIF`)
        return
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name}: must be 5MB or smaller`)
        return
      }
    }

    setBulkUploading(true)
    try {
      const uploaded = await uploadProjectImages(files)
      const startOrder = list.items.length
      await adminGalleryApi.createBulk(
        uploaded.map((image, index) => ({
          title: '',
          caption: '',
          category: '',
          order: startOrder + index,
          isPublished: true,
          image: {
            src: image.src,
            alt: image.alt || 'Gallery image',
            publicId: image.publicId || '',
            provider: image.provider || '',
          },
        })),
      )
      toast.success(`${uploaded.length} image${uploaded.length === 1 ? '' : 's'} added to gallery`)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Bulk upload failed')
    } finally {
      setBulkUploading(false)
      if (bulkInputRef.current) bulkInputRef.current.value = ''
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminGalleryApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Gallery item deleted')
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete gallery item')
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
          row.image?.src ? (
            <img
              src={resolveMediaUrl(row.image.src)}
              alt={row.image.alt || row.title || 'Gallery'}
              className="size-14 object-cover"
            />
          ) : (
            <span className="text-xs text-muted">No image</span>
          ),
      },
      {
        key: 'title',
        header: 'Details',
        render: (row) => (
          <div>
            <p className="font-medium">{row.title || 'Untitled'}</p>
            <p className="mt-0.5 text-xs text-muted">{row.category || 'Uncategorised'}</p>
          </div>
        ),
      },
      {
        key: 'order',
        header: 'Order',
        className: 'hidden md:table-cell',
        cellClassName: 'hidden md:table-cell text-muted',
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge value={row.isPublished ? 'published' : 'draft'} />,
      },
      {
        key: 'updatedAt',
        header: 'Updated',
        className: 'hidden lg:table-cell',
        cellClassName: 'hidden lg:table-cell text-muted',
        render: (row) => formatDate(row.updatedAt),
      },
      {
        key: 'actions',
        header: '',
        cellClassName: 'text-right',
        render: (row) => (
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => openEdit(row)} className="inline-flex size-9 items-center justify-center border border-line hover:border-charcoal" aria-label="Edit">
              <Pencil className="size-3.5" />
            </button>
            <button type="button" onClick={() => setDeleteTarget(row)} className="inline-flex size-9 items-center justify-center border border-line text-red-900 hover:border-red-900" aria-label="Delete">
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
        title="Gallery"
        description="Upload and organise studio photographs. Published images appear on the public Gallery page."
        actions={
          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={() => bulkInputRef.current?.click()} disabled={bulkUploading}>
              <UploadCloud className="size-4" />
              {bulkUploading ? 'Uploading…' : 'Upload many'}
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <Plus className="size-4" />
              Add image
            </PrimaryButton>
            <input
              ref={bulkInputRef}
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(',')}
              multiple
              className="hidden"
              onChange={(event) => onBulkUpload(event.target.files)}
            />
          </div>
        }
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search title, caption, category…"
        filters={[
          {
            id: 'gallery-published',
            label: 'Status',
            value: list.filters.published ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, published: value })),
            options: [
              { value: '', label: 'All' },
              { value: 'true', label: 'Published' },
              { value: 'false', label: 'Draft' },
            ],
          },
        ]}
      />

      {list.error ? <p className="border border-red-900/15 bg-white px-4 py-3 text-sm text-red-900">{list.error}</p> : null}

      {list.loading ? (
        <TableSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={list.items}
            emptyTitle="Gallery is empty"
            emptyMessage="Upload project photographs so visitors can browse all your work."
            emptyAction={
              <PrimaryButton onClick={openCreate}>
                <ImagePlus className="size-4" />
                Add first image
              </PrimaryButton>
            }
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit gallery image' : 'Add gallery image'}
        description="Title and category help visitors filter your work."
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="gallery-form" disabled={saving}>{saving ? 'Saving…' : 'Save image'}</PrimaryButton>
          </div>
        }
      >
        <form id="gallery-form" className="space-y-4" onSubmit={onSave}>
          <SingleImageField
            label="Photograph"
            value={form.image}
            onChange={(image) => setForm((current) => ({ ...current, image }))}
            disabled={saving}
          />
          <FormField id="gallery-title" label="Title">
            <TextInput id="gallery-title" name="title" value={form.title} onChange={onChange} placeholder="Living pavilion" />
          </FormField>
          <FormField id="gallery-category" label="Category / room">
            <TextInput id="gallery-category" name="category" value={form.category} onChange={onChange} placeholder="Living Room" />
          </FormField>
          <FormField id="gallery-caption" label="Caption">
            <TextArea id="gallery-caption" name="caption" value={form.caption} onChange={onChange} rows={3} />
          </FormField>
          <FormField id="gallery-order" label="Display order">
            <TextInput id="gallery-order" name="order" type="number" min="0" value={form.order} onChange={onChange} />
          </FormField>
          <CheckboxField id="gallery-published" name="isPublished" label="Published on website" checked={form.isPublished} onChange={onChange} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete gallery image?"
        description={`“${deleteTarget?.title || 'This image'}” will be removed from the gallery.`}
        confirmLabel="Delete image"
      />
    </div>
  )
}
