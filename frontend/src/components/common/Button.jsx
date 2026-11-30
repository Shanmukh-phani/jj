import { Link } from 'react-router-dom'
import { cx } from '../../utils/cx.js'

const variants = {
  primary:
    'border-transparent bg-walnut text-ivory shadow-[0_10px_28px_rgba(136,116,92,0.28)] hover:bg-charcoal',
  secondary:
    'border-walnut/25 bg-beige text-charcoal hover:border-walnut hover:bg-walnut hover:text-ivory',
  light:
    'border-white/40 bg-white text-charcoal hover:bg-beige',
  ghost:
    'border-transparent bg-transparent text-charcoal underline-offset-4 hover:underline',
}

const sizes = {
  md: 'min-h-11 px-6 text-sm',
  lg: 'min-h-12 px-8 text-sm sm:min-h-13 sm:text-[0.95rem]',
}

export default function Button({
  href,
  to,
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) {
  const classes = cx(
    'inline-flex items-center justify-center gap-2 rounded-full border font-medium tracking-[0.04em] transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass',
    variants[variant],
    sizes[size],
    className,
  )

  const destination = to ?? href

  if (destination) {
    if (
      destination.startsWith('http') ||
      destination.startsWith('mailto:') ||
      destination.startsWith('tel:')
    ) {
      const { target, rel, ...rest } = props
      const isExternalHttp = destination.startsWith('http')
      return (
        <a
          href={destination}
          className={classes}
          {...(isExternalHttp
            ? { target: target ?? '_blank', rel: rel ?? 'noopener noreferrer' }
            : { target, rel })}
          {...rest}
        >
          {children}
        </a>
      )
    }

    if (destination.startsWith('/#' ) || destination.startsWith('#')) {
      return (
        <a href={destination} className={classes} {...props}>
          {children}
        </a>
      )
    }

    return (
      <Link to={destination} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  const { type = 'button', ...buttonProps } = props

  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  )
}
