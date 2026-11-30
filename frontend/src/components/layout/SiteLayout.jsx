import { Outlet } from 'react-router-dom'
import WhatsAppFab from '../common/WhatsAppFab.jsx'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'

export default function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-ivory text-charcoal">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  )
}
