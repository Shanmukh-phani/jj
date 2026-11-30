import DesignCard from './DesignCard.jsx'
import { cx } from '../../utils/cx.js'

export default function DesignGrid({ designs = [], className, onCustomize }) {
  if (!designs.length) return null

  return (
    <div className={cx('grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7', className)}>
      {designs.map((design, index) => (
        <DesignCard
          key={design.id || design.slug}
          design={design}
          index={index}
          onCustomize={onCustomize}
        />
      ))}
    </div>
  )
}
