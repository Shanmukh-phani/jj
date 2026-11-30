import { Plus, Trash2 } from 'lucide-react'
import ImageUploader from '../projects/ImageUploader.jsx'
import { CheckboxField, FormField, SelectInput, TextInput } from '../ui/FormField.jsx'
import { SecondaryButton } from '../ui/Toolbar.jsx'
import { cx } from '../../../utils/cx.js'

const OPTION_TYPES = [
  { value: 'material', label: 'Material' },
  { value: 'finish', label: 'Finish' },
  { value: 'shutter', label: 'Shutter' },
  { value: 'handle', label: 'Handle' },
  { value: 'glass', label: 'Glass' },
  { value: 'profile', label: 'Profile' },
  { value: 'door', label: 'Door' },
]

const MATERIAL_TYPES = [
  { value: '', label: '—' },
  { value: 'laminate', label: 'Laminate' },
  { value: 'acrylic', label: 'Acrylic' },
  { value: 'wood', label: 'Wood' },
  { value: 'glass', label: 'Glass' },
  { value: 'veneer', label: 'Veneer' },
  { value: 'metal', label: 'Metal' },
  { value: 'other', label: 'Other' },
]

function emptyOption() {
  return {
    key: `option-${Date.now().toString(36)}`,
    label: 'New option',
    swatchColor: '#E9DFD0',
    finish: 'Matte',
    materialType: 'laminate',
    previewImage: null,
  }
}

function emptyGroup() {
  const option = emptyOption()
  return {
    key: `group-${Date.now().toString(36)}`,
    label: 'Material options',
    type: 'material',
    layerKey: 'base',
    defaultOptionKey: option.key,
    options: [option],
  }
}

export default function CustomizerEditor({ value, onChange, designTitle = '' }) {
  const customizer = value || {
    enabled: false,
    canvasWidth: 1200,
    canvasHeight: 1500,
    baseImage: null,
    optionGroups: [],
    layers: [],
  }

  const set = (patch) => onChange({ ...customizer, ...patch })

  const updateGroup = (index, patch) => {
    const optionGroups = customizer.optionGroups.map((group, i) =>
      i === index ? { ...group, ...patch } : group,
    )
    set({ optionGroups })
  }

  const updateOption = (groupIndex, optionIndex, patch) => {
    const optionGroups = customizer.optionGroups.map((group, i) => {
      if (i !== groupIndex) return group
      const options = group.options.map((option, j) =>
        j === optionIndex ? { ...option, ...patch } : option,
      )
      return { ...group, options }
    })
    set({ optionGroups })
  }

  return (
    <div className="space-y-4 border border-line bg-sand/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-charcoal">Interactive customizer</p>
          <p className="mt-1 text-xs text-muted">
            Layer / photorealistic preview variants. Customers customize inside the design image.
          </p>
        </div>
        <CheckboxField
          id="customizer-enabled"
          name="customizerEnabled"
          label="Enable customizer"
          checked={Boolean(customizer.enabled)}
          onChange={(event) => set({ enabled: event.target.checked })}
        />
      </div>

      {!customizer.enabled ? null : (
        <>
          <FormField id="customizer-base" label="Base furniture image" hint="Default preview before options change.">
            <ImageUploader
              images={customizer.baseImage?.src ? [customizer.baseImage] : []}
              onChange={(images) => {
                const image = images[0]
                  ? { ...images[0], alt: images[0].alt || `${designTitle} base` }
                  : null
                set({
                  baseImage: image,
                  layers: [
                    {
                      key: 'base',
                      label: 'Furniture base',
                      type: 'base',
                      zIndex: 1,
                      x: 0,
                      y: 0,
                      width: 100,
                      height: 100,
                      opacity: 1,
                      image,
                      variants: [],
                    },
                  ],
                })
              }}
            />
          </FormField>

          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-charcoal">Option groups</p>
            <SecondaryButton
              type="button"
              onClick={() => set({ optionGroups: [...(customizer.optionGroups || []), emptyGroup()] })}
            >
              <Plus className="size-4" aria-hidden />
              Add group
            </SecondaryButton>
          </div>

          <div className="space-y-4">
            {(customizer.optionGroups || []).map((group, groupIndex) => (
              <div key={group.key || groupIndex} className="border border-line bg-white p-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField id={`group-label-${groupIndex}`} label="Group label">
                    <TextInput
                      id={`group-label-${groupIndex}`}
                      value={group.label}
                      onChange={(event) => updateGroup(groupIndex, { label: event.target.value })}
                    />
                  </FormField>
                  <FormField id={`group-type-${groupIndex}`} label="Type">
                    <SelectInput
                      id={`group-type-${groupIndex}`}
                      value={group.type || 'material'}
                      onChange={(event) => updateGroup(groupIndex, { type: event.target.value })}
                    >
                      {OPTION_TYPES.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">Options</p>
                  <div className="flex gap-2">
                    <SecondaryButton
                      type="button"
                      onClick={() =>
                        updateGroup(groupIndex, {
                          options: [...(group.options || []), emptyOption()],
                        })
                      }
                    >
                      <Plus className="size-3.5" aria-hidden />
                      Option
                    </SecondaryButton>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-xs text-muted hover:text-charcoal"
                      onClick={() =>
                        set({
                          optionGroups: customizer.optionGroups.filter((_, i) => i !== groupIndex),
                        })
                      }
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                      Remove group
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-3">
                  {(group.options || []).map((option, optionIndex) => (
                    <div
                      key={option.key || optionIndex}
                      className={cx('border border-line bg-sand/30 p-3')}
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField id={`opt-label-${groupIndex}-${optionIndex}`} label="Label">
                          <TextInput
                            id={`opt-label-${groupIndex}-${optionIndex}`}
                            value={option.label}
                            onChange={(event) =>
                              updateOption(groupIndex, optionIndex, { label: event.target.value })
                            }
                          />
                        </FormField>
                        <FormField id={`opt-swatch-${groupIndex}-${optionIndex}`} label="Swatch">
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={/^#[0-9A-Fa-f]{6}$/.test(option.swatchColor || '') ? option.swatchColor : '#E9DFD0'}
                              onChange={(event) =>
                                updateOption(groupIndex, optionIndex, {
                                  swatchColor: event.target.value.toUpperCase(),
                                })
                              }
                              className="size-10 cursor-pointer border border-line bg-white"
                            />
                            <TextInput
                              id={`opt-swatch-${groupIndex}-${optionIndex}`}
                              value={option.swatchColor || ''}
                              onChange={(event) =>
                                updateOption(groupIndex, optionIndex, {
                                  swatchColor: event.target.value,
                                })
                              }
                            />
                          </div>
                        </FormField>
                        <FormField id={`opt-finish-${groupIndex}-${optionIndex}`} label="Finish">
                          <TextInput
                            id={`opt-finish-${groupIndex}-${optionIndex}`}
                            value={option.finish || ''}
                            onChange={(event) =>
                              updateOption(groupIndex, optionIndex, { finish: event.target.value })
                            }
                            placeholder="Matte / Glossy"
                          />
                        </FormField>
                        <FormField id={`opt-mat-${groupIndex}-${optionIndex}`} label="Material type">
                          <SelectInput
                            id={`opt-mat-${groupIndex}-${optionIndex}`}
                            value={option.materialType || ''}
                            onChange={(event) =>
                              updateOption(groupIndex, optionIndex, {
                                materialType: event.target.value,
                              })
                            }
                          >
                            {MATERIAL_TYPES.map((item) => (
                              <option key={item.value || 'none'} value={item.value}>
                                {item.label}
                              </option>
                            ))}
                          </SelectInput>
                        </FormField>
                      </div>

                      <div className="mt-3">
                        <p className="mb-2 text-xs text-muted">
                          Photorealistic preview image for this option (recommended)
                        </p>
                        <ImageUploader
                          images={option.previewImage?.src ? [option.previewImage] : []}
                          onChange={(images) =>
                            updateOption(groupIndex, optionIndex, {
                              previewImage: images[0] || null,
                            })
                          }
                        />
                      </div>

                      <div className="mt-2 flex flex-wrap gap-3">
                        <label className="inline-flex items-center gap-2 text-xs text-charcoal">
                          <input
                            type="radio"
                            name={`default-${group.key || groupIndex}`}
                            checked={group.defaultOptionKey === option.key}
                            onChange={() =>
                              updateGroup(groupIndex, { defaultOptionKey: option.key })
                            }
                          />
                          Default option
                        </label>
                        <button
                          type="button"
                          className="text-xs text-muted hover:text-charcoal"
                          onClick={() =>
                            updateGroup(groupIndex, {
                              options: group.options.filter((_, i) => i !== optionIndex),
                            })
                          }
                        >
                          Remove option
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
