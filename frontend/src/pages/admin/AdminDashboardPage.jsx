import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FolderKanban,
  Inbox,
  Layers3,
  MessageSquareQuote,
  Plus,
  Sparkles,
} from 'lucide-react'
import BarChart from '../../components/admin/charts/BarChart.jsx'
import DonutChart from '../../components/admin/charts/DonutChart.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import StatCard from '../../components/admin/ui/StatCard.jsx'
import StatusBadge from '../../components/admin/ui/StatusBadge.jsx'
import { StatCardSkeleton, TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import AdminEmptyState from '../../components/admin/ui/AdminEmptyState.jsx'
import { adminDashboardApi } from '../../services/adminApi.js'
import { formatDate, titleCase } from '../../utils/format.js'
import { useToast } from '../../context/ToastContext.jsx'

export default function AdminDashboardPage() {
  const toast = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const overview = await adminDashboardApi.getOverview()
        if (!cancelled) setData(overview)
      } catch (error) {
        if (!cancelled) {
          toast.error(error.message || 'Unable to load dashboard')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
    // Intentionally load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const stats = data?.stats
  const enquirySegments = [
    { label: 'New', value: data?.enquiryStatus?.new || 0, color: '#7aa2c7' },
    { label: 'Contacted', value: data?.enquiryStatus?.contacted || 0, color: '#9a7b4f' },
    { label: 'In progress', value: data?.enquiryStatus?.['in-progress'] || 0, color: '#c4b09a' },
    { label: 'Completed', value: data?.enquiryStatus?.completed || 0, color: '#5c4033' },
  ]

  const projectBars = [
    { label: 'Published', value: stats?.publishedProjects || 0 },
    { label: 'Drafts', value: Math.max(0, (stats?.totalProjects || 0) - (stats?.publishedProjects || 0)) },
    { label: 'Categories', value: stats?.totalCategories || 0 },
    { label: 'Services', value: stats?.totalServices || 0 },
    { label: 'Testimonials', value: stats?.totalTestimonials || 0 },
  ]

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="A calm overview of your studio content, enquiries, and recent activity."
        actions={
          <>
            <Link
              to="/admin/enquiries"
              className="hidden min-h-11 items-center border border-line bg-white px-4 text-sm text-charcoal transition hover:border-charcoal sm:inline-flex"
            >
              Review enquiries
            </Link>
            <Link
              to="/admin/projects"
              className="inline-flex min-h-11 items-center gap-2 border border-charcoal bg-charcoal px-4 text-sm text-ivory transition hover:border-walnut-deep hover:bg-walnut-deep"
            >
              <Plus className="size-4" aria-hidden />
              Add project
            </Link>
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, index) => <StatCardSkeleton key={index} />)
          : [
              {
                label: 'Total Projects',
                value: stats?.totalProjects,
                icon: FolderKanban,
                hint: 'All portfolio entries',
              },
              {
                label: 'Published Projects',
                value: stats?.publishedProjects,
                icon: Sparkles,
                hint: 'Visible on the website',
              },
              {
                label: 'Total Enquiries',
                value: stats?.totalEnquiries,
                icon: Inbox,
                hint: 'Contact form submissions',
              },
              {
                label: 'Total Categories',
                value: stats?.totalCategories,
                icon: Layers3,
                hint: 'Project groupings',
              },
              {
                label: 'Total Testimonials',
                value: stats?.totalTestimonials,
                icon: MessageSquareQuote,
                hint: 'Client quotes',
              },
            ].map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="border border-line bg-white p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-charcoal">Enquiry status overview</h2>
          <p className="mt-1 text-sm text-muted">How new leads are progressing.</p>
          <div className="mt-6">
            {loading ? (
              <TableSkeleton rows={3} />
            ) : (
              <DonutChart segments={enquirySegments} />
            )}
          </div>
        </div>

        <div className="border border-line bg-white p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-charcoal">Content snapshot</h2>
          <p className="mt-1 text-sm text-muted">Published work versus drafts and supporting content.</p>
          <div className="mt-6">
            {loading ? <TableSkeleton rows={4} /> : <BarChart items={projectBars} />}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-2xl text-charcoal">Recent projects</h2>
            <Link to="/admin/projects" className="text-xs uppercase tracking-[0.14em] text-muted hover:text-charcoal">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="p-4">
              <TableSkeleton rows={4} />
            </div>
          ) : !data?.recentProjects?.length ? (
            <div className="p-4">
              <AdminEmptyState
                title="No projects yet"
                message="Add your first project to start building the portfolio."
                action={
                  <Link to="/admin/projects" className="text-sm text-charcoal underline underline-offset-4">
                    Go to projects
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentProjects.map((project) => (
                <li key={project._id} className="flex items-start gap-3 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-charcoal">{project.title}</p>
                    <p className="mt-1 text-xs text-muted">
                      {project.location}
                      {project.category?.name ? ` · ${project.category.name}` : ''}
                    </p>
                  </div>
                  <StatusBadge value={project.isPublished ? 'published' : 'draft'} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-2xl text-charcoal">Latest enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs uppercase tracking-[0.14em] text-muted hover:text-charcoal">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="p-4">
              <TableSkeleton rows={4} />
            </div>
          ) : !data?.latestEnquiries?.length ? (
            <div className="p-4">
              <AdminEmptyState
                title="No enquiries yet"
                message="New contact form submissions will appear here."
              />
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {data.latestEnquiries.map((enquiry) => (
                <li key={enquiry._id} className="flex items-start gap-3 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-charcoal">{enquiry.name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {enquiry.location} · {formatDate(enquiry.createdAt)}
                    </p>
                  </div>
                  <StatusBadge value={enquiry.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-serif text-2xl text-charcoal">Recent activity</h2>
          </div>
          {loading ? (
            <div className="p-4">
              <TableSkeleton rows={5} />
            </div>
          ) : !data?.recentActivity?.length ? (
            <div className="p-4">
              <AdminEmptyState title="Quiet for now" message="Edits and new submissions will show up here." />
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentActivity.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3.5 text-sm">
                  <span className="w-24 shrink-0 text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                    {titleCase(item.type)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-charcoal">{item.title}</span>
                  <span className="hidden text-xs text-muted sm:inline">{formatDate(item.updatedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-line bg-white p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-charcoal">Quick actions</h2>
          <p className="mt-1 text-sm text-muted">Common tasks for keeping the studio site current.</p>
          <div className="mt-6 grid gap-3">
            {[
              { to: '/admin/projects', label: 'Manage projects' },
              { to: '/admin/enquiries', label: 'Follow up enquiries' },
              { to: '/admin/testimonials', label: 'Update testimonials' },
              { to: '/admin/settings', label: 'Edit website settings' },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="border border-line bg-ivory/50 px-4 py-3 text-sm text-charcoal transition hover:border-charcoal hover:bg-white"
              >
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
