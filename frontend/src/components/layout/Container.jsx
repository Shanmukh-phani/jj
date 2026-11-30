import { cx } from '../../utils/cx.js'

export default function Container({ className, children, as: Component = 'div' }) {
  return (
    <Component className={cx('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>
      {children}
    </Component>
  )
}
