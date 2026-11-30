import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'
import { cx } from '../../utils/cx.js'

const EASE = [0.22, 1, 0.36, 1]

/**
 * Aspect-ratio stage that stacks absolutely positioned layer images
 * (or a single photorealistic scene image). No CSS hue-rotate filters.
 */
export default function LayerCanvas({
  canvasWidth = 1200,
  canvasHeight = 1500,
  layers = [],
  previewMode = 'composite',
  mainPreviewSrc = '',
  mainPreviewAlt = '',
  compareMode = false,
  originalSrc = '',
  originalAlt = '',
  className,
}) {
  const reduceMotion = useReducedMotion()
  const ratio = `${canvasWidth} / ${canvasHeight}`

  const showOriginal = compareMode && originalSrc
  const sceneSrc = previewMode === 'scene' ? mainPreviewSrc : ''
  const showScene = !showOriginal && Boolean(sceneSrc)
  const showLayers = !showOriginal && !showScene

  return (
    <div
      className={cx(
        'relative w-full overflow-hidden rounded-sm bg-[#1c1914] shadow-[0_24px_60px_rgba(40,37,31,0.35)]',
        className,
      )}
      style={{ aspectRatio: ratio }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(248,246,241,0.08),transparent_65%)]" />

      <AnimatePresence mode="wait">
        {showOriginal ? (
          <motion.img
            key={`original-${originalSrc}`}
            src={resolveMediaUrl(originalSrc)}
            alt={originalAlt || 'Original design'}
            className="absolute inset-0 h-full w-full object-contain"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            draggable={false}
          />
        ) : null}

        {showScene ? (
          <motion.img
            key={`scene-${sceneSrc}`}
            src={resolveMediaUrl(sceneSrc)}
            alt={mainPreviewAlt || 'Customized design'}
            className="absolute inset-0 h-full w-full object-contain"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            draggable={false}
          />
        ) : null}

        {showLayers ? (
          <motion.div
            key="layer-stack"
            className="absolute inset-0"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {/* Soft ivory stage behind layers */}
            <div className="absolute inset-0 bg-ivory/5" />
            {layers.map((layer) => {
              const src = resolveMediaUrl(layer.image?.src)
              if (!src) return null
              return (
                <AnimatePresence key={layer.key} mode="wait">
                  <motion.img
                    key={`${layer.key}-${src}`}
                    src={src}
                    alt={layer.image?.alt || layer.label || ''}
                    className="absolute object-contain"
                    style={{
                      left: `${layer.x ?? 0}%`,
                      top: `${layer.y ?? 0}%`,
                      width: `${layer.width ?? 100}%`,
                      height: `${layer.height ?? 100}%`,
                      zIndex: layer.zIndex || 0,
                      opacity: layer.opacity == null ? 1 : layer.opacity,
                      mixBlendMode: layer.blendMode && layer.blendMode !== 'normal'
                        ? layer.blendMode
                        : undefined,
                    }}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: layer.opacity == null ? 1 : layer.opacity }}
                    exit={reduceMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    draggable={false}
                  />
                </AnimatePresence>
              )
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {compareMode ? (
        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-charcoal/70 px-3 py-1 text-[0.62rem] uppercase tracking-[0.2em] text-ivory sm:left-4 sm:top-4">
          Original
        </div>
      ) : null}
    </div>
  )
}
