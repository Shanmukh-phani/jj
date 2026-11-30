import { useCallback, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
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
import { useToast } from '../../context/ToastContext.jsx'
import { useAdminList } from '../../hooks/useAdminList.js'
import { adminCategoriesApi } from '../../services/adminApi.js'
import { formatDate } from '../../utils/format.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

const emptyForm = {
  name: '',
  description: '',
  order: 0,
  isPublished: true,
  image: { src: '', alt: '', publicId: '', provider: '' },
}

export default function CategoriesAdminPage() {
  const toast = useToast()
  const fetcher = useCallback((params) => adminCategoriesApi.list(params), [])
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

  const openEdit = (category) => {
    setEditing(category)
    setForm({
      name: category.name || '',
      description: category.description || '',
      order: category.order ?? 0,
      isPublished: Boolean(category.isPublished),
      image: {
        src: category.image?.src || '',
        alt: category.image?.alt || '',
        publicId: category.image?.publicId || '',
        provider: category.image?.provider || '',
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
    if (!form.name.trim()) {
      toast.error('Category name is required')
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      order: Number(form.order) || 0,
      isPublished: form.isPublished,
      image: form.image?.src
        ? {
            src: form.image.src,
            alt: form.image.alt || form.name.trim(),
            publicId: form.image.publicId || '',
            provider: form.image.provider || '',
          }
        : { src: '', alt: '', publicId: '', provider: '' },
    }

    try {
      if (editing) {
        await adminCategoriesApi.update(editing._id || editing.id, payload)
        toast.success('Category saved')
      } else {
        await adminCategoriesApi.create(payload)
        toast.success('Category created')
      }
      setModalOpen(false)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to save category')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminCategoriesApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Category deleted')
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete category')
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Category',
        render: (row) => (
          <div className="flex items-center gap-3">
            {row.image?.src ? (
              <img src={resolveMediaUrl(row.image.src)} alt="" className="hidden size-12 object-cover sm:block" />
            ) : (
              <span className="hidden size-12 border border-line bg-ivory sm:block" />
            )}
            <div>
              <p className="font-medium">{row.name}</p>
              <p className="mt-0.5 line-clamp-1 text-xs text-muted">{row.description || 'No description'}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'order',
        header: 'Order',
        className: 'hidden sm:table-cell',
        cellClassName: 'hidden sm:table-cell text-muted',
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge value={row.isPublished ? 'published' : 'draft'} label={row.isPublished ? 'Enabled' : 'Disabled'} />,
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
        title="Categories"
        description="Organize the portfolio into rooms and project types. Disabled categories stay hidden on the website."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="size-4" />
            Add category
          </PrimaryButton>
        }
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search categories…"
        filters={[
          {
            id: 'category-published',
            label: 'Visibility',
            value: list.filters.published ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, published: value })),
            options: [
              { value: '', label: 'All' },
              { value: 'true', label: 'Enabled' },
              { value: 'false', label: 'Disabled' },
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
            emptyTitle="No categories yet"
            emptyMessage="Add categories like Living Room or Modular Kitchen."
            emptyAction={
              <PrimaryButton onClick={openCreate}>
                <Plus className="size-4" />
                Add category
              </PrimaryButton>
            }
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit category' : 'Add category'}
        description="Name, description, thumbnail, and whether it appears on the website."
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="category-form" disabled={saving}>{saving ? 'Saving…' : 'Save category'}</PrimaryButton>
          </div>
        }
      >
        <form id="category-form" className="space-y-4" onSubmit={onSave}>
          <FormField id="category-name" label="Category name">
            <TextInput id="category-name" name="name" value={form.name} onChange={onChange} required />
          </FormField>
          <FormField id="category-description" label="Description">
            <TextArea id="category-description" name="description" value={form.description} onChange={onChange} />
          </FormField>
          <SingleImageField
            label="Thumbnail"
            value={form.image}
            onChange={(image) => setForm((current) => ({ ...current, image }))}
            disabled={saving}
          />
          <FormField id="category-order" label="Display order">
            <TextInput id="category-order" name="order" type="number" min="0" value={form.order} onChange={onChange} />
          </FormField>
          <CheckboxField id="category-published" name="isPublished" label="Enabled on website" checked={form.isPublished} onChange={onChange} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete category?"
        description={`“${deleteTarget?.name || ''}” will be removed permanently.`}
        confirmLabel="Delete category"
      />
    </div>
  )
}
