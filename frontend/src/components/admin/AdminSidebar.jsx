import { NavLink } from 'react-router-dom'
import {
  FolderKanban,
  Images,
  LayoutDashboard,
  Layers3,
  LogOut,
  KeyRound,
  MessageSquareQuote,
  Inbox,
  Settings2,
  ImageSparkles,
  Sofa,
  Sparkles,
  Video,
  X,
} from 'lucide-react'
import { cx } from '../../utils/cx.js'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/designs', label: 'Designs', icon: Sofa },
  { to: '/admin/videos', label: 'Videos', icon: Video },
  { to: '/admin/ai-visualizer', label: 'AI Visualizer', icon: ImageSparkles },
  { to: '/admin/categories', label: 'Categories', icon: Layers3 },
  { to: '/admin/services', label: 'Services', icon: Sparkles },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings2 },
  { to: '/admin/change-password', label: 'Change Password', icon: KeyRound },
]

export default function AdminSidebar({ open, onClose, onLogout, adminName }) {
  return (
    <>
      <div
        className={cx(
          'fixed inset-0 z-40 bg-charcoal/30 transition lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-[17.5rem] flex-col border-r border-line bg-white transition-transform duration-300 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-start justify-between border-b border-line px-5 py-5">
          <div>
            <p className="font-serif text-2xl tracking-tight text-charcoal">J&amp;J</p>
            <p className="mt-1 text-[0.65rem] uppercase tracking-[0.28em] text-walnut">Interiors Admin</p>
          </div>
          <button
            type="button"
            className="text-muted transition hover:text-charcoal lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 px-3 py-2.5 text-sm transition',
                  isActive
                    ? 'bg-ivory text-charcoal'
                    : 'text-muted hover:bg-ivory/70 hover:text-charcoal',
                )
              }
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line px-4 py-4">
          <p className="truncate px-1 text-xs text-muted">{adminName || 'Studio Admin'}</p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex w-full items-center gap-3 px-3 py-2.5 text-sm text-muted transition hover:bg-ivory hover:text-charcoal"
          >
            <LogOut className="size-4" aria-hidden />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
