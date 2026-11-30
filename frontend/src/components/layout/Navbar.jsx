import { useEffect, useId, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import BrandLogo from '../common/BrandLogo.jsx'
import { siteNav } from '../../data/homeContent.js'
import { useSiteContent } from '../../context/SiteContentContext.jsx'
import { cx } from '../../utils/cx.js'
import Container from './Container.jsx'

function InstagramIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

function YouTubeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M22.5 7.2a3.1 3.1 0 0 0-2.18-2.2C18.5 4.5 12 4.5 12 4.5s-6.5 0-8.32.5A3.1 3.1 0 0 0 1.5 7.2 32.6 32.6 0 0 0 1 12a32.6 32.6 0 0 0 .5 4.8 3.1 3.1 0 0 0 2.18 2.2c1.82.5 8.32.5 8.32.5s6.5 0 8.32-.5a3.1 3.1 0 0 0 2.18-2.2A32.6 32.6 0 0 0 23 12a32.6 32.6 0 0 0-.5-4.8zM10 15.2V8.8L15.5 12 10 15.2z" />
    </svg>
  )
}

const navSocialIcons = {
  Instagram: InstagramIcon,
  YouTube: YouTubeIcon,
  Youtube: YouTubeIcon,
}

function NavLink({ href, children, onNavigate, className, overHero }) {
  const isHash = href.includes('#')
  const classes = cx(
    'text-[0.72rem] font-medium uppercase tracking-[0.22em] transition duration-300',
    overHero
      ? 'text-ivory/85 hover:text-ivory'
      : 'text-charcoal/80 hover:text-charcoal',
    className,
  )

  if (isHash) {
    return (
      <a href={href} className={classes} onClick={onNavigate}>
        {children}
      </a>
    )
  }

  return (
    <Link to={href} className={classes} onClick={onNavigate}>
      {children}
    </Link>
  )
}

export default function Navbar() {
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const menuId = useId()
  const { settings } = useSiteContent()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const onHome = location.pathname === '/'
  const overHero = onHome && !scrolled && !open
  const social = (settings.social || []).filter((item) => navSocialIcons[item.label])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const closeMenu = () => setOpen(false)

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition duration-500',
        overHero
          ? 'bg-transparent'
          : 'border-b border-line/80 bg-white/90 backdrop-blur-md',
      )}
    >
      <Container className="flex items-center justify-between gap-4 py-4 sm:py-5">
        <BrandLogo inverted={overHero} onClick={closeMenu} />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {siteNav
            .filter((item) => item.label !== 'Login')
            .map((item) => (
              <NavLink key={item.label} href={item.href} overHero={overHero}>
                {item.label}
              </NavLink>
            ))}
          {social.length ? (
            <div className="ml-1 flex items-center gap-2 border-l border-current/15 pl-5">
              {social.map((item) => {
                const Icon = navSocialIcons[item.label]
                return (
                  <a
                    key={`${item.label}-${item.href}`}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className={cx(
                      'inline-flex size-9 items-center justify-center rounded-full border transition',
                      overHero
                        ? 'border-ivory/25 text-ivory/85 hover:border-ivory/50 hover:text-ivory'
                        : 'border-line text-charcoal/75 hover:border-pink hover:text-pink',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          ) : null}
          <Link
            to="/admin/login"
            className={cx(
              'inline-flex min-h-10 items-center rounded-full px-4 text-[0.72rem] font-semibold uppercase tracking-[0.18em] transition',
              overHero
                ? 'bg-ivory text-charcoal hover:bg-yellow-soft'
                : 'bg-pink text-ivory hover:bg-rose',
            )}
          >
            Login
          </Link>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          {social.map((item) => {
            const Icon = navSocialIcons[item.label]
            return (
              <a
                key={`mobile-${item.label}-${item.href}`}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                aria-label={item.label}
                className={cx(
                  'inline-flex size-10 items-center justify-center rounded-full border transition',
                  overHero
                    ? 'border-ivory/30 text-ivory'
                    : 'border-line text-charcoal',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </a>
            )
          })}
          <button
            type="button"
            className={cx(
              'inline-flex h-11 w-11 items-center justify-center rounded-full border transition',
              overHero
                ? 'border-ivory/30 text-ivory'
                : 'border-line text-charcoal',
            )}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            className="border-t border-line bg-ivory lg:hidden"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav className="flex flex-col gap-1 px-4 py-6 sm:px-6" aria-label="Mobile">
              {siteNav.map((item) => (
                <NavLink
                  key={item.label}
                  href={item.href}
                  overHero={false}
                  className="rounded-xl px-3 py-3 text-[0.8rem]"
                  onNavigate={closeMenu}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
