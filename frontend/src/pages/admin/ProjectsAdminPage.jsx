import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import ConfirmDialog from '../../components/admin/ui/ConfirmDialog.jsx'
import DataTable from '../../components/admin/ui/DataTable.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import Pagination from '../../components/admin/ui/Pagination.jsx'
import StatusBadge from '../../components/admin/ui/StatusBadge.jsx'
import { TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import Toolbar, { SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import { PROJECT_PROPERTY_TYPES } from '../../constants/projectOptions.js'
import { useToast } from '../../context/ToastContext.jsx'
import { useAdminList } from '../../hooks/useAdminList.js'
import { adminCategoriesApi, adminProjectsApi } from '../../services/adminApi.js'
import { formatDate, titleCase } from '../../utils/format.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

export default function ProjectsAdminPage() {
  const toast = useToast()
  const fetcher = useCallback((params) => adminProjectsApi.list(params), [])
  const list = useAdminList(fetcher, {
    initialFilters: { published: '', category: '', propertyType: '' },
    limit: 10,
  })
  const [categories, setCategories] = useState([])
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState('')

  useEffect(() => {
    adminCategoriesApi
      .list({ limit: 100 })
      .then((data) => setCategories(data.items || []))
      .catch(() => setCategories([]))
  }, [])

  const onDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminProjectsApi.remove(deleteTarget._id || deleteTarget.id)
      toast.success('Project deleted')
      setDeleteTarget(null)
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to delete project')
    } finally {
      setDeleting(false)
    }
  }

  const togglePublish = async (project) => {
    const id = project._id || project.id
    setTogglingId(id)
    try {
      await adminProjectsApi.update(id, { isPublished: !project.isPublished })
      toast.success(project.isPublished ? 'Project unpublished' : 'Project published')
      list.reload()
    } catch (error) {
      toast.error(error.message || 'Unable to update publish status')
    } finally {
      setTogglingId('')
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'title',
        header: 'Project',
        render: (row) => (
          <div className="flex items-center gap-3">
            <img
              src={resolveMediaUrl(row.coverImage?.src)}
              alt=""
              className="hidden size-14 object-cover sm:block"
            />
            <div className="min-w-0">
              <p className="truncate font-medium text-charcoal">{row.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                {row.location}
                {row.propertyType ? ` · ${titleCase(row.propertyType)}` : ''}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        header: 'Category',
        className: 'hidden md:table-cell',
        cellClassName: 'hidden md:table-cell',
        render: (row) => row.category?.name || '—',
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => (
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge value={row.isPublished ? 'published' : 'draft'} />
            {row.featured ? <StatusBadge value="featured" /> : null}
          </div>
        ),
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
        render: (row) => {
          const id = row._id || row.id
          return (
            <div className="flex justify-end gap-2">
              <SecondaryButton
                className="min-h-9 px-3 text-xs"
                disabled={togglingId === id}
                onClick={() => togglePublish(row)}
              >
                {row.isPublished ? 'Unpublish' : 'Publish'}
              </SecondaryButton>
              <Link
                to={`/admin/projects/${id}/edit`}
                className="inline-flex size-9 items-center justify-center border border-line text-charcoal transition hover:border-charcoal"
                aria-label={`Edit ${row.title}`}
              >
                <Pencil className="size-3.5" />
              </Link>
              {row.isPublished ? (
                <a
                  href={`/projects/${row.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex size-9 items-center justify-center border border-line text-charcoal transition hover:border-charcoal"
                  aria-label={`View ${row.title} on website`}
                >
                  <Eye className="size-3.5" />
                </a>
              ) : null}
              <button
                type="button"
                onClick={() => setDeleteTarget(row)}
                className="inline-flex size-9 items-center justify-center border border-line text-red-900 transition hover:border-red-900"
                aria-label={`Delete ${row.title}`}
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          )
        },
      },
    ],
    [togglingId],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Create, photograph, and publish portfolio projects for the website."
        actions={
          <Link
            to="/admin/projects/new"
            className="inline-flex min-h-11 items-center gap-2 border border-charcoal bg-charcoal px-4 text-sm text-ivory transition hover:border-walnut-deep hover:bg-walnut-deep"
          >
            <Plus className="size-4" />
            Add project
          </Link>
        }
      />

      <Toolbar
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search by title, location…"
        filters={[
          {
            id: 'project-published',
            label: 'Visibility',
            value: list.filters.published ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, published: value })),
            options: [
              { value: '', label: 'All' },
              { value: 'true', label: 'Published' },
              { value: 'false', label: 'Draft' },
            ],
          },
          {
            id: 'project-category',
            label: 'Category',
            value: list.filters.category ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, category: value })),
            options: [
              { value: '', label: 'All categories' },
              ...categories.map((category) => ({
                value: category._id,
                label: category.name,
              })),
            ],
          },
          {
            id: 'project-property-type',
            label: 'Property',
            value: list.filters.propertyType ?? '',
            onChange: (value) => list.setFilters((current) => ({ ...current, propertyType: value })),
            options: [
              { value: '', label: 'All types' },
              ...PROJECT_PROPERTY_TYPES.map((option) => ({
                value: option.value,
                label: option.label,
              })),
            ],
          },
        ]}
      />

      {list.error ? (
        <p className="border border-red-900/15 bg-white px-4 py-3 text-sm text-red-900" role="alert">
          {list.error}
        </p>
      ) : null}

      {list.loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={list.items}
            emptyTitle="No projects yet"
            emptyMessage="Create your first project with photographs and publish it to the website."
            emptyAction={
              <Link
                to="/admin/projects/new"
                className="inline-flex min-h-11 items-center gap-2 border border-charcoal bg-charcoal px-4 text-sm text-ivory transition hover:border-walnut-deep hover:bg-walnut-deep"
              >
                <Plus className="size-4" />
                Add project
              </Link>
            }
          />
          <Pagination pagination={list.pagination} onPageChange={list.setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete project?"
        description={`“${deleteTarget?.title || ''}” and its stored images will be removed.`}
        confirmLabel="Delete project"
      />
    </div>
  )
}
