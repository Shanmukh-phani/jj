import { useCallback, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, UploadCloud } from 'lucide-react'
import ConfirmDialog from '../../components/admin/ui/ConfirmDialog.jsx'
import DataTable from '../../components/admin/ui/DataTable.jsx'
import { CheckboxField, FormField, SelectInput, TextArea, TextInput } from '../../components/admin/ui/FormField.jsx'
import Modal from '../../components/admin/ui/Modal.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import Pagination from '../../components/admin/ui/Pagination.jsx'
import SingleImageField from '../../components/admin/ui/SingleImageField.jsx'
import StatusBadge from '../../components/admin/ui/StatusBadge.jsx'
import { TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import Toolbar, { PrimaryButton, SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useAdminList } from '../../hooks/useAdminList.js'
import { adminVideosApi } from '../../services/adminApi.js'
import { deleteUploadedVideo, uploadVideoFile } from '../../services/uploadService.js'
import { formatDate } from '../../utils/format.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

const MAX_VIDEO_BYTES = 50 * 1024 * 1024
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm']

const emptyForm = {
  title: '',
  description: '',
  category: '',
  sourceType: 'instagram',
  instagramUrl: '',
  order: 0,
  isPublished: true,
  featured: false,
  thumbnail: { src: '', alt: '', publicId: '', provider: '' },
  video: { src: '', publicId: '', provider: '', format: '', bytes: 0, duration: 0, width: 0, height: 0 },
}

export default function VideosAdminPage() {
  const toast = useToast()
  const videoInputRef = useRef(null)
  const fetcher = useCallback((params) => adminVideosApi.list(params), [])
  const list = useAdminList(fetcher, { initialFilters: { published: '', sourceType: '' } })
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [reordering, setReordering] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, order: list.items.length })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      title: item.title || '',
      description: item.description || '',
      category: item.category || '',
      sourceType: item.sourceType || 'instagram',
      instagramUrl: item.instagramUrl || '',
      order: item.order ?? 0,
      isPublished: Boolean(item.isPublished),
      featured: Boolean(item.featured),
      thumbnail: {
        src: item.thumbnail?.src || '',
        alt: item.thumbnail?.alt || '',
        publicId: item.thumbnail?.publicId || '',
        provider: item.thumbnail?.provider || '',
      },
      video: {
        src: item.video?.src || '',
        publicId: item.video?.publicId || '',
        provider: item.video?.provider || '',
        format: item.video?.format || '',
        bytes: item.video?.bytes || 0,
        duration: item.video?.duration || 0,
        width: item.video?.width || 0,
        height: item.video?.height || 0,
      },
    })
    setModalOpen(true)
  }

  const onChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const onUploadVideo = async (fileList) => {
    const file = Array.from(fileList || [])[0]
    if (!file || uploadingVideo) return

    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      toast.error('Use MP4, MOV, or WebM')
      return
    }
    if (file.size > MAX_VIDEO_BYTES) {
      toast.error('Video must be 50MB or smaller')
      return
    }

    setUploadingVideo(true)
    setUploadProgress(0)
    try {
      if (form.video?.publicId) {
        await deleteUploadedVideo(form.video).catch(() => {})
      }
      const uploaded = await uploadVideoFile(file, { onProgress: setUploadProgress })
      setForm((current) => ({
        ...current,
        sourceType: 'upload',
        video: uploaded,
      }))
      toast.success('Video uploaded')
    } catch (error) {
      toast.error(error.message || 'Video upload failed')
    } finally {
      setUploadingVideo(false)
      setUploadProgress(0)
      if (videoInputRef.current) videoInputRef.current.value = ''
    }
  }

  const onSave = async (event) => {
    event.preventDefault()
    if (form.sourceType === 'instagram' && !form.instagramUrl.trim()) {
      toast.error('Add an Instagram Reel URL')
      return
    }
    if (form.sourceType === 'upload' && !form.video?.src) {
      toast.error('Upload an MP4 video first')
      return
    }

    setSaving(true)
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      sourceType: form.sourceType,
      instagramUrl: form.instagramUrl.trim(),
      order: Number(form.order) || 0,
      isPublished: form.isPublished,
      featured: form.featured,
      thumbnail: form.thumbnail?.src
        ? {
            src: form.thumbnail.src,
            alt: form.thumbnail.alt || form.title.trim(),
            publicId: form.thumbnail.publicId || '',
            provider: form.thumbnail.provider || '',
          }
        : { src: '', alt: '', publicId: '', provider: '' },
      video: form.sourceType === 'upload' ? form.video : undefined,
    }

    try {
      if (editing) {
        await adminVideosApi.update(editing._id || editing.id, payload)
        toast.success('Video saved')
      } else {
        await adminVideosApi.create(payload)
        toast.success('Video created')
      }
      setModalOpen(false)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to save video')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      if (deleteTarget.sourceType === 'upload' && deleteTarget.video?.publicId) {
        await deleteUploadedVideo(deleteTarget.video).catch(() => {})
      }
      await adminVideosApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Video deleted')
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete video')
    } finally {
      setDeleting(false)
    }
  }

  const moveItem = async (row, direction) => {
    if (reordering) return
    const ids = list.items.map((item) => item._id || item.id)
    const index = ids.indexOf(row._id || row.id)
    const nextIndex = index + direction
    if (index < 0 || nextIndex < 0 || nextIndex >= ids.length) return

    const next = [...ids]
    const [removed] = next.splice(index, 1)
    next.splice(nextIndex, 0, removed)

    setReordering(true)
    try {
      await adminVideosApi.reorder(next)
      toast.success('Order updated')
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to reorder')
    } finally {
      setReordering(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'thumbnail',
        header: 'Preview',
        render: (row) =>
          row.thumbnail?.src ? (
            <img
              src={resolveMediaUrl(row.thumbnail.src)}
              alt={row.thumbnail.alt || row.title}
              className="size-14 object-cover"
            />
          ) : (
            <span className="text-xs uppercase tracking-[0.16em] text-muted">
              {row.sourceType === 'instagram' ? 'IG' : 'MP4'}
            </span>
          ),
      },
      {
        key: 'title',
        header: 'Video',
        render: (row) => (
          <div>
            <p className="font-medium">{row.title}</p>
            <p className="mt-0.5 text-xs text-muted">
              {row.sourceType === 'instagram' ? 'Instagram Reel' : 'Uploaded MP4'}
              {row.category ? ` · ${row.category}` : ''}
              {row.featured ? ' · Featured' : ''}
            </p>
          </div>
        ),
      },
      {
        key: 'order',
        header: 'Order',
        className: 'hidden md:table-cell',
        cellClassName: 'hidden md:table-cell',
        render: (row) => (
          <div className="flex items-center gap-1">
            <button type="button" className="inline-flex size-8 items-center justify-center border border-line hover:border-charcoal" onClick={() => moveItem(row, -1)} aria-label="Move up" disabled={reordering}>
              <ArrowUp className="size-3.5" />
            </button>
            <button type="button" className="inline-flex size-8 items-center justify-center border border-line hover:border-charcoal" onClick={() => moveItem(row, 1)} aria-label="Move down" disabled={reordering}>
              <ArrowDown className="size-3.5" />
            </button>
          </div>
        ),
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
    [list.items, reordering],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Video Gallery"
        description="Manage Instagram Reels and Cloudinary MP4 uploads. Featured videos appear on the homepage."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="size-4" />
            Add video
          </PrimaryButton>
        }
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search title, description, category…"
        filters={[
          {
            id: 'video-published',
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
            id: 'video-source',
            label: 'Source',
            value: list.filters.sourceType ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, sourceType: value })),
            options: [
              { value: '', label: 'All sources' },
              { value: 'instagram', label: 'Instagram' },
              { value: 'upload', label: 'Uploaded MP4' },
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
            emptyTitle="No videos yet"
            emptyMessage="Add Instagram Reels or upload MP4 project videos."
            emptyAction={
              <PrimaryButton onClick={openCreate}>
                <Plus className="size-4" />
                Add first video
              </PrimaryButton>
            }
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && !uploadingVideo && setModalOpen(false)}
        title={editing ? 'Edit video' : 'Add video'}
        description="Use an official Instagram Reel URL or upload an MP4 via Cloudinary."
        size="lg"
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving || uploadingVideo}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="video-form" disabled={saving || uploadingVideo}>
              {saving ? 'Saving…' : 'Save video'}
            </PrimaryButton>
          </div>
        }
      >
        <form id="video-form" className="space-y-4" onSubmit={onSave}>
          <FormField id="video-source-type" label="Video source">
            <SelectInput id="video-source-type" name="sourceType" value={form.sourceType} onChange={onChange}>
              <option value="instagram">Instagram Reel URL</option>
              <option value="upload">Uploaded MP4</option>
            </SelectInput>
          </FormField>

          {form.sourceType === 'instagram' ? (
            <FormField id="video-instagram" label="Instagram Reel URL" hint="Paste a public Instagram reel/post link. We use Instagram’s official embed.">
              <TextInput
                id="video-instagram"
                name="instagramUrl"
                value={form.instagramUrl}
                onChange={onChange}
                placeholder="https://www.instagram.com/reel/…"
                required
              />
            </FormField>
          ) : (
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">MP4 upload</p>
              <div className="mt-2 border border-dashed border-line bg-ivory/50 p-4">
                {form.video?.src ? (
                  <div className="space-y-3">
                    <video
                      src={resolveMediaUrl(form.video.src)}
                      className="aspect-video w-full bg-charcoal object-contain"
                      controls
                      preload="metadata"
                    />
                    <SecondaryButton type="button" onClick={() => videoInputRef.current?.click()} disabled={uploadingVideo}>
                      Replace video
                    </SecondaryButton>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={uploadingVideo}
                    className="flex min-h-28 w-full flex-col items-center justify-center gap-2 text-sm text-muted transition hover:text-charcoal"
                  >
                    <UploadCloud className="size-5" />
                    {uploadingVideo ? `Uploading… ${uploadProgress}%` : 'Upload MP4 (up to 50MB)'}
                  </button>
                )}
                <input
                  ref={videoInputRef}
                  type="file"
                  accept={ALLOWED_VIDEO_TYPES.join(',')}
                  className="hidden"
                  onChange={(event) => onUploadVideo(event.target.files)}
                />
              </div>
            </div>
          )}

          <SingleImageField
            label="Custom thumbnail"
            value={form.thumbnail}
            onChange={(thumbnail) => setForm((current) => ({ ...current, thumbnail }))}
            disabled={saving || uploadingVideo}
            hint="Recommended for Instagram cards and grid previews."
          />

          <FormField id="video-title" label="Title">
            <TextInput id="video-title" name="title" value={form.title} onChange={onChange} required />
          </FormField>
          <FormField id="video-description" label="Description">
            <TextArea id="video-description" name="description" value={form.description} onChange={onChange} rows={3} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="video-category" label="Category">
              <TextInput id="video-category" name="category" value={form.category} onChange={onChange} placeholder="Living Room" />
            </FormField>
            <FormField id="video-order" label="Display order">
              <TextInput id="video-order" name="order" type="number" min="0" value={form.order} onChange={onChange} />
            </FormField>
          </div>
          <CheckboxField id="video-published" name="isPublished" label="Published on website" checked={form.isPublished} onChange={onChange} />
          <CheckboxField id="video-featured" name="featured" label="Feature on homepage" checked={form.featured} onChange={onChange} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete video?"
        description={`“${deleteTarget?.title || 'This video'}” will be removed from the site.`}
        confirmLabel="Delete video"
      />
    </div>
  )
}
