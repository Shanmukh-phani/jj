import { cx } from '../../utils/cx.js'

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  tone = 'dark',
  className,
}) {
  const isCenter = align === 'center'
  const light = tone === 'light'

  return (
    <div className={cx(isCenter ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl', className)}>
      {eyebrow ? (
        <p
          className={cx(
            'text-[0.7rem] font-medium uppercase tracking-[0.32em] sm:text-xs',
            light ? 'text-champagne' : 'eyebrow-glow',
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      {title ? (
        <h2
          className={cx(
            'mt-4 font-serif text-3xl leading-[1.12] tracking-tight text-balance sm:text-4xl lg:text-5xl',
            light ? 'text-ivory' : 'text-charcoal',
          )}
        >
          {title}
        </h2>
      ) : null}
      {subtitle ? (
        <p
          className={cx(
            'mt-5 text-base leading-relaxed sm:text-lg',
            light ? 'text-ivory/75' : 'text-muted',
            isCenter ? 'mx-auto max-w-2xl' : 'max-w-2xl',
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  )
}
