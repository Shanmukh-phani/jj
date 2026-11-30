import { Link } from 'react-router-dom'
import { useSiteContent } from '../../context/SiteContentContext.jsx'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'
import { cx } from '../../utils/cx.js'

const DEFAULT_LOGO = {
  src: '/logo/jnj-logo.png',
  alt: 'J&J Interiors',
}

/**
 * J&J Interiors brand mark — uses logo from /public/logo (or CMS upload).
 */
export default function BrandLogo({
  to = '/',
  inverted = false,
  compact = false,
  className,
  onClick,
  as: Component = Link,
}) {
  const { settings, brandName } = useSiteContent()
  const name = brandName || 'J&J Interiors'
  const logo = settings.logo?.src
    ? { src: settings.logo.src, alt: settings.logo.alt || name }
    : DEFAULT_LOGO

  const common = {
    className: cx('group inline-flex min-w-0 items-center gap-2.5', className),
    'aria-label': name,
    onClick,
  }

  const mark = (
    <img
      src={resolveMediaUrl(logo.src)}
      alt={logo.alt || name}
      className={cx(
        'w-auto object-contain',
        compact ? 'h-9 sm:h-10' : 'h-10 sm:h-12',
        // Keep gold-on-black logo intact; slight ring helps on light nav.
        !inverted && 'rounded-sm shadow-[0_0_0_1px_rgba(28,25,23,0.06)]',
      )}
      width={compact ? 40 : 48}
      height={compact ? 40 : 48}
      decoding="async"
    />
  )

  if (Component === 'div') {
    return <div {...common}>{mark}</div>
  }

  return (
    <Component to={to} {...common}>
      {mark}
    </Component>
  )
}
