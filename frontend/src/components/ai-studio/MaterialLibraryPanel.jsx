import { FormField } from '../admin/ui/FormField.jsx'
import { cx } from '../../utils/cx.js'

function normalizeHexInput(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed) return ''
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`
  return withHash.toUpperCase()
}

function isValidHex(value) {
  return /^#[0-9A-Fa-f]{6}$/.test(value)
}

export default function MaterialLibraryPanel({
  libraries = [],
  activeLibraryId,
  onLibraryChange,
  selectedMaterials = [],
  onToggleMaterial,
  regions = [],
  region,
  onRegionChange,
  colorRoles = [],
  colors = {},
  hexDrafts = {},
  onColorChange,
  quickCombos = [],
  activeQuick,
  onApplyCombo,
  roomTypes = [],
  roomType,
  onRoomTypeChange,
  disabled = false,
}) {
  const activeLibrary = libraries.find((lib) => lib.id === activeLibraryId) || libraries[0]
  const items = activeLibrary?.items || []

  return (
    <div className="space-y-4">
      <FormField id="studio-room-type" label="Room type">
        <select
          id="studio-room-type"
          value={roomType}
          disabled={disabled}
          onChange={(event) => onRoomTypeChange?.(event.target.value)}
          className="w-full border border-line bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:border-charcoal disabled:opacity-60"
        >
          {roomTypes.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="studio-region" label="Target region" hint="Used on the next edit together with materials.">
        <select
          id="studio-region"
          value={region}
          disabled={disabled}
          onChange={(event) => onRegionChange?.(event.target.value)}
          className="w-full border border-line bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:border-charcoal disabled:opacity-60"
        >
          {regions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </FormField>

      <div>
        <p className="text-sm font-medium text-charcoal">Material library</p>
        <p className="mt-1 text-xs text-muted">Multi-select finishes for the next edit.</p>
        <div className="mt-3 flex flex-wrap gap-1 border-b border-line pb-2">
          {libraries.map((lib) => (
            <button
              key={lib.id}
              type="button"
              disabled={disabled}
              onClick={() => onLibraryChange?.(lib.id)}
              className={cx(
                'px-2.5 py-1.5 text-xs tracking-[0.04em] transition',
                (activeLibrary?.id || activeLibraryId) === lib.id
                  ? 'bg-charcoal text-ivory'
                  : 'bg-sand/50 text-charcoal hover:bg-sand',
              )}
            >
              {lib.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
          {items.map((item) => {
            const selected = selectedMaterials.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                title={item.label}
                onClick={() => onToggleMaterial?.(item.id)}
                className={cx(
                  'overflow-hidden border text-left transition',
                  selected
                    ? 'border-charcoal ring-2 ring-charcoal/15'
                    : 'border-line hover:border-walnut/50',
                  disabled && 'opacity-60',
                )}
              >
                <span
                  className="block h-10 w-full border-b border-line/60"
                  style={{ backgroundColor: item.swatch || '#E9DFD0' }}
                  aria-hidden
                />
                <span className="block truncate bg-white px-2 py-1.5 text-[0.65rem] text-charcoal">
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
        {selectedMaterials.length ? (
          <p className="mt-2 text-[0.7rem] text-muted">{selectedMaterials.length} material(s) selected</p>
        ) : null}
      </div>

      <div>
        <p className="text-sm font-medium text-charcoal">Colours</p>
        <div className="mt-2 grid max-h-36 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
          {quickCombos.map((combo) => {
            const selected = activeQuick === combo.value
            return (
              <button
                key={combo.value}
                type="button"
                disabled={disabled}
                title={combo.label}
                onClick={() => onApplyCombo?.(combo)}
                className={cx(
                  'overflow-hidden border text-left',
                  selected ? 'border-charcoal ring-1 ring-charcoal/20' : 'border-line',
                )}
              >
                <span className="flex h-7 w-full">
                  <span className="w-1/2" style={{ backgroundColor: combo.colors?.primary }} />
                  <span className="w-1/2" style={{ backgroundColor: combo.colors?.secondary }} />
                </span>
                <span className="block truncate px-1.5 py-1 text-[0.6rem] text-charcoal">{combo.label}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-3 grid gap-2">
          {colorRoles.map((role) => {
            const hex = colors[role.key] || '#FFFFFF'
            const draft = hexDrafts[role.key] || hex
            return (
              <label key={role.key} className="flex items-center gap-2.5 border border-line bg-sand/30 px-2.5 py-2">
                <span className="relative size-9 shrink-0 overflow-hidden border border-line">
                  <span className="absolute inset-0" style={{ backgroundColor: hex }} aria-hidden />
                  <input
                    type="color"
                    disabled={disabled}
                    value={isValidHex(hex) ? hex : '#FFFFFF'}
                    onChange={(event) => onColorChange?.(role.key, normalizeHexInput(event.target.value))}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    aria-label={`${role.label} picker`}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-charcoal">{role.label}</span>
                  <input
                    type="text"
                    disabled={disabled}
                    value={draft}
                    onChange={(event) => onColorChange?.(role.key, normalizeHexInput(event.target.value))}
                    spellCheck={false}
                    className={cx(
                      'mt-0.5 w-full border bg-white px-2 py-1 font-mono text-[0.65rem] uppercase outline-none focus:border-charcoal',
                      isValidHex(draft) ? 'border-line text-charcoal' : 'border-rose/50 text-rose',
                    )}
                  />
                </span>
              </label>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export { isValidHex, normalizeHexInput }
