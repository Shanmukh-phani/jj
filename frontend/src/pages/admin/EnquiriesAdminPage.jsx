import { useCallback, useMemo, useState } from 'react'
import { Eye, MessageCircle, Phone, Trash2 } from 'lucide-react'
import ConfirmDialog from '../../components/admin/ui/ConfirmDialog.jsx'
import DataTable from '../../components/admin/ui/DataTable.jsx'
import { FormField, SelectInput, TextArea } from '../../components/admin/ui/FormField.jsx'
import Modal from '../../components/admin/ui/Modal.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import Pagination from '../../components/admin/ui/Pagination.jsx'
import StatusBadge from '../../components/admin/ui/StatusBadge.jsx'
import { TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import Toolbar, { PrimaryButton, SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import { buildTelHref, buildWhatsAppHref, ENQUIRY_STATUSES } from '../../constants/cmsOptions.js'
import { useToast } from '../../context/ToastContext.jsx'
import { useAdminList } from '../../hooks/useAdminList.js'
import { adminEnquiriesApi } from '../../services/adminApi.js'
import { formatDate, titleCase } from '../../utils/format.js'

export default function EnquiriesAdminPage() {
  const toast = useToast()
  const fetcher = useCallback((params) => adminEnquiriesApi.list(params), [])
  const list = useAdminList(fetcher, { initialFilters: { status: '' } })
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ status: 'new', adminNotes: '' })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const openEnquiry = (enquiry) => {
    setSelected(enquiry)
    setForm({
      status: enquiry.status === 'closed' ? 'completed' : enquiry.status || 'new',
      adminNotes: enquiry.adminNotes || '',
    })
  }

  const onSave = async (event) => {
    event.preventDefault()
    if (!selected) return
    setSaving(true)
    try {
      const updated = await adminEnquiriesApi.update(selected._id || selected.id, {
        status: form.status,
        adminNotes: form.adminNotes.trim(),
      })
      setSelected(updated)
      toast.success('Enquiry updated')
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to update enquiry')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminEnquiriesApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Enquiry deleted')
      if ((selected?._id || selected?.id) === (deleteTarget._id || deleteTarget.id)) {
        setSelected(null)
      }
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete enquiry')
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Enquiry',
        render: (row) => (
          <div>
            <p className="font-medium">{row.name}</p>
            <p className="mt-0.5 text-xs text-muted">{row.email}</p>
          </div>
        ),
      },
      {
        key: 'location',
        header: 'Location',
        className: 'hidden md:table-cell',
        cellClassName: 'hidden md:table-cell',
        render: (row) => (
          <div>
            <p>{row.location}</p>
            <p className="mt-0.5 text-xs text-muted">{titleCase(row.propertyType)}</p>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => (
          <StatusBadge
            value={row.status === 'closed' ? 'completed' : row.status}
            label={titleCase(row.status === 'closed' ? 'completed' : row.status)}
          />
        ),
      },
      {
        key: 'createdAt',
        header: 'Received',
        className: 'hidden lg:table-cell',
        cellClassName: 'hidden lg:table-cell text-muted',
        render: (row) => formatDate(row.createdAt, { withTime: true }),
      },
      {
        key: 'actions',
        header: '',
        cellClassName: 'text-right',
        render: (row) => (
          <div className="flex justify-end gap-2">
            <a
              href={buildTelHref(row.phone)}
              className="inline-flex size-9 items-center justify-center border border-line text-charcoal transition hover:border-charcoal"
              aria-label={`Call ${row.name}`}
            >
              <Phone className="size-3.5" />
            </a>
            <a
              href={buildWhatsAppHref(row.phone, `Hello ${row.name}, this is J & J Interiors regarding your enquiry.`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex size-9 items-center justify-center border border-line text-charcoal transition hover:border-charcoal"
              aria-label={`WhatsApp ${row.name}`}
            >
              <MessageCircle className="size-3.5" />
            </a>
            <button type="button" onClick={() => openEnquiry(row)} className="inline-flex size-9 items-center justify-center border border-line hover:border-charcoal" aria-label={`View ${row.name}`}>
              <Eye className="size-3.5" />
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
        title="Enquiries"
        description="Review contact form submissions, update status, and follow up by phone or WhatsApp."
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search by name, email, location…"
        filters={[
          {
            id: 'enquiry-status',
            label: 'Status',
            value: list.filters.status ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, status: value })),
            options: [
              { value: '', label: 'All' },
              ...ENQUIRY_STATUSES,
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
            emptyTitle="No enquiries yet"
            emptyMessage="New website enquiries will appear here for follow-up."
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => !saving && setSelected(null)}
        title={selected?.name || 'Enquiry'}
        description={selected ? `${selected.email} · ${selected.phone}` : ''}
        size="lg"
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {selected ? (
                <>
                  <a
                    href={buildTelHref(selected.phone)}
                    className="inline-flex min-h-11 items-center gap-2 border border-line bg-white px-4 text-sm text-charcoal transition hover:border-charcoal"
                  >
                    <Phone className="size-4" />
                    Call
                  </a>
                  <a
                    href={buildWhatsAppHref(selected.phone, `Hello ${selected.name}, this is J & J Interiors regarding your enquiry.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-line bg-white px-4 text-sm text-charcoal transition hover:border-charcoal"
                  >
                    <MessageCircle className="size-4" />
                    WhatsApp
                  </a>
                </>
              ) : null}
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <SecondaryButton onClick={() => setSelected(null)} disabled={saving}>Close</SecondaryButton>
              <PrimaryButton type="submit" form="enquiry-form" disabled={saving}>{saving ? 'Saving…' : 'Save updates'}</PrimaryButton>
            </div>
          </div>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="grid gap-3 border border-line bg-ivory/50 p-4 text-sm sm:grid-cols-2">
              <p><span className="text-muted">Location:</span> {selected.location}</p>
              <p><span className="text-muted">Property:</span> {titleCase(selected.propertyType)}</p>
              <p><span className="text-muted">Received:</span> {formatDate(selected.createdAt, { withTime: true })}</p>
              <p><span className="text-muted">Status:</span> {titleCase(selected.status)}</p>
            </div>
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">Requirements</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-charcoal">{selected.requirements}</p>
            </div>
            <form id="enquiry-form" className="space-y-4" onSubmit={onSave}>
              <FormField id="enquiry-status-edit" label="Status">
                <SelectInput
                  id="enquiry-status-edit"
                  value={form.status}
                  onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                >
                  {ENQUIRY_STATUSES.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField id="enquiry-notes" label="Internal notes">
                <TextArea
                  id="enquiry-notes"
                  rows={4}
                  value={form.adminNotes}
                  onChange={(event) => setForm((current) => ({ ...current, adminNotes: event.target.value }))}
                  placeholder="Call back timing, budget notes, next steps…"
                />
              </FormField>
            </form>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete enquiry?"
        description={`The enquiry from “${deleteTarget?.name || ''}” will be removed.`}
        confirmLabel="Delete enquiry"
      />
    </div>
  )
}
