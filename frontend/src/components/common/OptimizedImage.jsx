import { optimizedImageProps } from '../../utils/mediaUrl.js'
import { cx } from '../../utils/cx.js'

export default function OptimizedImage({
  src,
  alt = '',
  className,
  width = 1200,
  sizes = '(max-width: 768px) 100vw, 50vw',
  widths,
  loading = 'lazy',
  decoding = 'async',
  ...props
}) {
  const imageProps = optimizedImageProps(src, { width, sizes, widths, loading, decoding })

  return (
    <img
      {...imageProps}
      alt={alt}
      className={cx(className)}
      {...props}
    />
  )
}
