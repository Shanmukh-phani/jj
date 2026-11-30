import { resolveMediaUrl } from '../../utils/mediaUrl.js'
import { cx } from '../../utils/cx.js'

export default function VersionHistory({
  versions = [],
  activeVersionIndex = 0,
  onSelect,
  disabled = false,
}) {
  if (!versions.length) {
    return (
      <div className="border border-dashed border-line bg-sand/20 px-4 py-6 text-center text-sm text-muted">
        Version history appears after the first generate.
      </div>
    )
  }

  return (
    <div className="border border-line bg-white">
      <div className="border-b border-line px-4 py-2.5">
        <p className="text-sm font-medium text-charcoal">Versions</p>
        <p className="text-[0.7rem] text-muted">Click a thumbnail to set it active.</p>
      </div>
      <div className="flex gap-2 overflow-x-auto px-3 py-3">
        {versions.map((version) => {
          const index = version.index ?? versions.indexOf(version)
          const active = index === activeVersionIndex
          return (
            <button
              key={`${index}-${version.generationId || version.instruction || index}`}
              type="button"
              disabled={disabled}
              onClick={() => onSelect?.(index)}
              className={cx(
                'w-28 shrink-0 overflow-hidden border text-left transition',
                active ? 'border-charcoal ring-2 ring-charcoal/20' : 'border-line hover:border-walnut/50',
                disabled && 'opacity-60',
              )}
            >
              <div className="aspect-square bg-sand/40">
                {version.image?.src ? (
                  <img
                    src={resolveMediaUrl(version.image.src)}
                    alt={version.instruction || `Version ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="space-y-0.5 px-2 py-1.5">
                <p className="text-[0.65rem] font-medium uppercase tracking-[0.12em] text-walnut">
                  v{index + 1}
                </p>
                <p className="line-clamp-2 text-[0.65rem] text-muted">
                  {version.instruction || 'Design version'}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
