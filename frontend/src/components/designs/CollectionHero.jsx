import Reveal from '../common/Reveal.jsx'
import { cx } from '../../utils/cx.js'

export default function CollectionHero({
  eyebrow = 'Collections',
  title,
  subtitle,
  className,
}) {
  return (
    <Reveal className={cx('max-w-4xl', className)}>
      {eyebrow ? (
        <p className="eyebrow-glow text-[0.7rem] font-medium uppercase tracking-[0.32em]">{eyebrow}</p>
      ) : null}
      <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>
      ) : null}
    </Reveal>
  )
}
