import { Link } from 'react-router-dom'
import BrandLogo from '../common/BrandLogo.jsx'
import { siteNav } from '../../data/homeContent.js'
import { useSiteContent } from '../../context/SiteContentContext.jsx'
import Container from './Container.jsx'

const copyrightYear = new Date().getFullYear()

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

function PinterestIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 3 5.78 3 10.56c0 3.03 1.7 5.36 4.36 5.36.57 0 1.08-.32 1.22-.9.06-.24.2-.84.26-1.1.13-.5.08-.67-.28-1.11-.7-.86-1.14-1.97-1.14-3.16 0-4.07 3.05-7.72 7.95-7.72 4.33 0 6.72 2.64 6.72 6.17 0 4.64-2.05 7.87-4.7 7.87-1.47 0-2.57-1.21-2.22-2.7.42-1.77 1.24-3.68 1.24-4.96 0-1.14-.61-2.1-1.88-2.1-1.49 0-2.69 1.54-2.69 3.61 0 1.32.45 2.21.45 2.21l-1.8 7.64c-.53 2.26-.08 5.03-.04 5.31.02.16.22.2.32.08.14-.18 1.96-2.43 2.58-4.67.18-.64 1.02-3.9 1.02-3.9.5.96 1.97 1.8 3.53 1.8 4.64 0 7.79-4.23 7.79-9.89C21.96 5.55 17.86 2 12.04 2z" />
    </svg>
  )
}

function LinkedInIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M6.94 8.5H3.75V20h3.19V8.5zM5.34 4A1.85 1.85 0 1 0 5.35 7.7 1.85 1.85 0 0 0 5.34 4zM20.25 20h-3.18v-5.6c0-1.34-.02-3.05-1.86-3.05-1.86 0-2.15 1.45-2.15 2.95V20H9.88V8.5h3.05v1.57h.04c.43-.8 1.47-1.65 3.02-1.65 3.23 0 3.83 2.13 3.83 4.9V20z" />
    </svg>
  )
}

const socialIcons = {
  Instagram: InstagramIcon,
  YouTube: YouTubeIcon,
  Youtube: YouTubeIcon,
  LinkedIn: LinkedInIcon,
  Pinterest: PinterestIcon,
}

export default function Footer() {
  const { settings, brandName } = useSiteContent()
  const address = settings.addressLines?.length
    ? settings.addressLines.join('\n')
    : settings.addressText
  const social = settings.social || []

  return (
    <footer className="footer-glow border-t border-pink/20 text-ivory">
      <Container className="py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr_0.8fr] lg:gap-16">
          <div>
            <BrandLogo inverted as="div" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/75">
              {settings.footer?.tagline || settings.tagline}
            </p>
            {settings.footer?.note ? (
              <p className="mt-3 max-w-sm text-sm text-ivory/55">{settings.footer.note}</p>
            ) : null}
            <div className="mt-8 flex items-center gap-3">
              {social.map((item, index) => {
                const Icon = socialIcons[item.label] ?? InstagramIcon
                const tones = [
                  'border-pink/40 text-pink-soft hover:bg-pink hover:text-ivory',
                  'border-blue/40 text-blue-soft hover:bg-blue hover:text-ivory',
                  'border-yellow/40 text-yellow-soft hover:bg-yellow hover:text-charcoal',
                ]
                return (
                  <a
                    key={`${item.label}-${item.href}`}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition ${tones[index % tones.length]}`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.28em] text-ivory/45">Navigate</p>
            <ul className="mt-5 space-y-3">
              {siteNav.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="text-sm text-ivory/75 transition hover:text-ivory">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.28em] text-ivory/45">Studio</p>
            <address className="mt-5 space-y-3 text-sm not-italic leading-relaxed text-ivory/75">
              {settings.locationLabel ? (
                <p className="uppercase tracking-[0.16em] text-olive">{settings.locationLabel}</p>
              ) : null}
              <p className="whitespace-pre-line">{address}</p>
              <p>
                <a href={`mailto:${settings.email}`} className="transition hover:text-ivory">
                  {settings.email}
                </a>
              </p>
              <p>
                <a href={`tel:${String(settings.phone || '').replace(/\s/g, '')}`} className="transition hover:text-ivory">
                  {settings.phone}
                </a>
              </p>
              <p>{settings.hours}</p>
              {settings.directionsUrl ? (
                <p>
                  <a
                    href={settings.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 transition hover:text-ivory hover:underline"
                  >
                    Get directions
                  </a>
                </p>
              ) : null}
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/10 pt-8 text-sm text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {copyrightYear} {brandName}
          </p>
          <p>Designing spaces. Creating experiences.</p>
        </div>
      </Container>
    </footer>
  )
}
