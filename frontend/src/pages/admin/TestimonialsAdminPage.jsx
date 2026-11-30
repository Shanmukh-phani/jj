import { useCallback, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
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
import { adminTestimonialsApi } from '../../services/adminApi.js'
import { formatDate } from '../../utils/format.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

const emptyForm = {
  name: '',
  role: '',
  quote: '',
  rating: 5,
  order: 0,
  isPublished: true,
  avatar: { src: '', alt: '', publicId: '', provider: '' },
}

export default function TestimonialsAdminPage() {
  const toast = useToast()
  const fetcher = useCallback((params) => adminTestimonialsApi.list(params), [])
  const list = useAdminList(fetcher, { initialFilters: { published: '' } })
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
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
      name: item.name || '',
      role: item.role || '',
      quote: item.quote || '',
      rating: item.rating ?? 5,
      order: item.order ?? 0,
      isPublished: Boolean(item.isPublished),
      avatar: {
        src: item.avatar?.src || '',
        alt: item.avatar?.alt || '',
        publicId: item.avatar?.publicId || '',
        provider: item.avatar?.provider || '',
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
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      role: form.role.trim(),
      quote: form.quote.trim(),
      rating: Number(form.rating) || 5,
      order: Number(form.order) || 0,
      isPublished: form.isPublished,
      avatar: form.avatar?.src
        ? {
            src: form.avatar.src,
            alt: form.avatar.alt || form.name.trim(),
            publicId: form.avatar.publicId || '',
            provider: form.avatar.provider || '',
          }
        : { src: '', alt: '', publicId: '', provider: '' },
    }

    try {
      if (editing) {
        await adminTestimonialsApi.update(editing._id || editing.id, payload)
        toast.success('Testimonial saved')
      } else {
        await adminTestimonialsApi.create(payload)
        toast.success('Testimonial created')
      }
      setModalOpen(false)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to save testimonial')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminTestimonialsApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Testimonial deleted')
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete testimonial')
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Client',
        render: (row) => (
          <div className="flex items-center gap-3">
            {row.avatar?.src ? (
              <img src={resolveMediaUrl(row.avatar.src)} alt="" className="size-10 rounded-full object-cover" />
            ) : (
              <span className="flex size-10 items-center justify-center rounded-full border border-line bg-ivory text-xs text-muted">
                {(row.name || '?').slice(0, 1)}
              </span>
            )}
            <div>
              <p className="font-medium">{row.name}</p>
              <p className="mt-0.5 text-xs text-muted">{row.role || 'Client'} · {row.rating || 5}/5</p>
            </div>
          </div>
        ),
      },
      {
        key: 'quote',
        header: 'Quote',
        className: 'hidden md:table-cell',
        cellClassName: 'hidden md:table-cell max-w-md',
        render: (row) => <p className="line-clamp-2 text-muted">{row.quote}</p>,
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
            <button type="button" onClick={() => openEdit(row)} className="inline-flex size-9 items-center justify-center border border-line hover:border-charcoal" aria-label={`Edit ${row.name}`}>
              <Pencil className="size-3.5" />
            </button>
            <button type="button" onClick={() => setDeleteTarget(row)} className="inline-flex size-9 items-center justify-center border border-line text-red-900 hover:border-red-900" aria-label={`Delete ${row.name}`}>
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
        title="Testimonials"
        description="Share client voices that build trust. Published quotes appear on the homepage."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="size-4" />
            Add testimonial
          </PrimaryButton>
        }
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search testimonials…"
        filters={[
          {
            id: 'testimonial-published',
            label: 'Visibility',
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
            emptyTitle="No testimonials yet"
            emptyMessage="Add a short client quote with an optional photo."
            emptyAction={
              <PrimaryButton onClick={openCreate}>
                <Plus className="size-4" />
                Add testimonial
              </PrimaryButton>
            }
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit testimonial' : 'Add testimonial'}
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="testimonial-form" disabled={saving}>{saving ? 'Saving…' : 'Save testimonial'}</PrimaryButton>
          </div>
        }
      >
        <form id="testimonial-form" className="space-y-4" onSubmit={onSave}>
          <FormField id="testimonial-name" label="Customer name">
            <TextInput id="testimonial-name" name="name" value={form.name} onChange={onChange} required />
          </FormField>
          <FormField id="testimonial-role" label="Project or role">
            <TextInput id="testimonial-role" name="role" value={form.role} onChange={onChange} />
          </FormField>
          <FormField id="testimonial-quote" label="Testimonial">
            <TextArea id="testimonial-quote" name="quote" value={form.quote} onChange={onChange} rows={4} required />
          </FormField>
          <SingleImageField
            label="Customer photo (optional)"
            value={form.avatar}
            onChange={(avatar) => setForm((current) => ({ ...current, avatar }))}
            disabled={saving}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="testimonial-rating" label="Rating">
              <SelectInput id="testimonial-rating" name="rating" value={form.rating} onChange={onChange}>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>{value} stars</option>
                ))}
              </SelectInput>
            </FormField>
            <FormField id="testimonial-order" label="Display order">
              <TextInput id="testimonial-order" name="order" type="number" min="0" value={form.order} onChange={onChange} />
            </FormField>
          </div>
          <CheckboxField id="testimonial-published" name="isPublished" label="Published on website" checked={form.isPublished} onChange={onChange} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete testimonial?"
        description={`The quote from “${deleteTarget?.name || ''}” will be removed.`}
        confirmLabel="Delete testimonial"
      />
    </div>
  )
}
