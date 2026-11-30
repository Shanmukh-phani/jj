import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { ToastProvider } from '../../context/ToastContext.jsx'
import AdminSidebar from './AdminSidebar.jsx'

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-ivory lg:flex">
        <AdminSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onLogout={handleLogout}
          adminName={admin?.name}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-white/90 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex size-10 items-center justify-center border border-line bg-white text-charcoal lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </button>
              <div>
                <p className="font-serif text-xl text-charcoal lg:hidden">J & J Interiors</p>
                <p className="hidden text-sm text-muted lg:block">
                  Signed in as <span className="text-charcoal">{admin?.email}</span>
                </p>
              </div>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="text-[0.7rem] uppercase tracking-[0.16em] text-muted transition hover:text-charcoal"
            >
              View site
            </a>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
