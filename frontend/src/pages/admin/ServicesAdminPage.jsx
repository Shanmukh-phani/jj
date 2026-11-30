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
import { SERVICE_ICON_OPTIONS } from '../../constants/cmsOptions.js'
import { useToast } from '../../context/ToastContext.jsx'
import { useAdminList } from '../../hooks/useAdminList.js'
import { adminServicesApi } from '../../services/adminApi.js'
import { formatDate } from '../../utils/format.js'

const emptyForm = {
  title: '',
  summary: '',
  description: '',
  icon: 'Sparkles',
  image: { src: '', alt: '', publicId: '', provider: '' },
  order: 0,
  isPublished: true,
}

export default function ServicesAdminPage() {
  const toast = useToast()
  const fetcher = useCallback((params) => adminServicesApi.list(params), [])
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

  const openEdit = (service) => {
    setEditing(service)
    setForm({
      title: service.title || '',
      summary: service.summary || '',
      description: service.description || '',
      icon: service.icon || 'Sparkles',
      image: {
        src: service.image?.src || '',
        alt: service.image?.alt || '',
        publicId: service.image?.publicId || '',
        provider: service.image?.provider || '',
      },
      order: service.order ?? 0,
      isPublished: Boolean(service.isPublished),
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
      title: form.title.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      icon: form.icon,
      order: Number(form.order) || 0,
      isPublished: form.isPublished,
      image: form.image?.src
        ? {
            src: form.image.src,
            alt: form.image.alt || form.title.trim(),
            publicId: form.image.publicId || '',
            provider: form.image.provider || '',
          }
        : { src: '', alt: '', publicId: '', provider: '' },
    }

    try {
      if (editing) {
        await adminServicesApi.update(editing._id || editing.id, payload)
        toast.success('Service saved')
      } else {
        await adminServicesApi.create(payload)
        toast.success('Service created')
      }
      setModalOpen(false)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to save service')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminServicesApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Service deleted')
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete service')
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'title',
        header: 'Service',
        render: (row) => (
          <div>
            <p className="font-medium">{row.title}</p>
            <p className="mt-0.5 line-clamp-1 text-xs text-muted">{row.summary}</p>
          </div>
        ),
      },
      {
        key: 'icon',
        header: 'Icon',
        className: 'hidden md:table-cell',
        cellClassName: 'hidden md:table-cell text-muted',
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
            <button type="button" onClick={() => openEdit(row)} className="inline-flex size-9 items-center justify-center border border-line hover:border-charcoal" aria-label={`Edit ${row.title}`}>
              <Pencil className="size-3.5" />
            </button>
            <button type="button" onClick={() => setDeleteTarget(row)} className="inline-flex size-9 items-center justify-center border border-line text-red-900 hover:border-red-900" aria-label={`Delete ${row.title}`}>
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
        title="Services"
        description="Describe what the studio offers. Published services appear on the homepage and services page."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus className="size-4" />
            Add service
          </PrimaryButton>
        }
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search services…"
        filters={[
          {
            id: 'service-published',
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
            emptyTitle="No services yet"
            emptyMessage="Add services such as Complete Home Interiors or Modular Kitchens."
            emptyAction={
              <PrimaryButton onClick={openCreate}>
                <Plus className="size-4" />
                Add service
              </PrimaryButton>
            }
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit service' : 'Add service'}
        size="lg"
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="service-form" disabled={saving}>{saving ? 'Saving…' : 'Save service'}</PrimaryButton>
          </div>
        }
      >
        <form id="service-form" className="space-y-4" onSubmit={onSave}>
          <FormField id="service-title" label="Title">
            <TextInput id="service-title" name="title" value={form.title} onChange={onChange} required />
          </FormField>
          <FormField id="service-summary" label="Short summary">
            <TextInput id="service-summary" name="summary" value={form.summary} onChange={onChange} required />
          </FormField>
          <FormField id="service-description" label="Description">
            <TextArea id="service-description" name="description" value={form.description} onChange={onChange} rows={5} required />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="service-icon" label="Icon">
              <SelectInput id="service-icon" name="icon" value={form.icon} onChange={onChange}>
                {SERVICE_ICON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </SelectInput>
            </FormField>
            <FormField id="service-order" label="Display order">
              <TextInput id="service-order" name="order" type="number" min="0" value={form.order} onChange={onChange} />
            </FormField>
          </div>
          <SingleImageField
            label="Service image"
            value={form.image}
            onChange={(image) => setForm((current) => ({ ...current, image }))}
            disabled={saving}
          />
          <CheckboxField id="service-published" name="isPublished" label="Published on website" checked={form.isPublished} onChange={onChange} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete service?"
        description={`“${deleteTarget?.title || ''}” will be removed permanently.`}
        confirmLabel="Delete service"
      />
    </div>
  )
}
