import { useCallback, useMemo, useState } from 'react'
import { resolveMediaUrl } from '../utils/mediaUrl.js'

const MAX_HISTORY = 30

/**
 * Build default selections from optionGroups (groupKey → defaultOptionKey).
 */
export function getDefaultSelections(optionGroups = []) {
  const defaults = {}
  for (const group of optionGroups) {
    if (!group?.key) continue
    const fallback = group.options?.[0]?.key || ''
    defaults[group.key] = group.defaultOptionKey || fallback
  }
  return defaults
}

function findOption(group, optionKey) {
  if (!group?.options?.length) return null
  return group.options.find((option) => option.key === optionKey) || null
}

/**
 * Resolve the image for a single layer given current selections.
 *
 * Priority:
 * 1. layer.variants matching the controlling group's selected optionKey
 * 2. selected option.layerImage (full layer replacement)
 * 3. selected option.textureImage (transparent overlay / texture)
 * 4. layer.image (default)
 * 5. for type === 'base', customizer.baseImage
 */
function resolveLayerImage(layer, optionGroups, selections, baseImage) {
  const controllingGroup = optionGroups.find((group) => group.layerKey === layer.key)
  const selectedKey = controllingGroup
    ? selections[controllingGroup.key] || controllingGroup.defaultOptionKey
    : null
  const selectedOption = controllingGroup ? findOption(controllingGroup, selectedKey) : null

  if (selectedKey && Array.isArray(layer.variants) && layer.variants.length) {
    const variant = layer.variants.find((entry) => entry.optionKey === selectedKey)
    if (variant?.image?.src) {
      return {
        src: resolveMediaUrl(variant.image.src),
        alt: variant.image.alt || layer.label || '',
      }
    }
  }

  if (selectedOption?.layerImage?.src) {
    return {
      src: resolveMediaUrl(selectedOption.layerImage.src),
      alt: selectedOption.layerImage.alt || selectedOption.label || layer.label || '',
    }
  }

  if (selectedOption?.textureImage?.src) {
    return {
      src: resolveMediaUrl(selectedOption.textureImage.src),
      alt: selectedOption.textureImage.alt || selectedOption.label || layer.label || '',
    }
  }

  if (layer.image?.src) {
    return {
      src: resolveMediaUrl(layer.image.src),
      alt: layer.image.alt || layer.label || '',
    }
  }

  if (layer.type === 'base' && baseImage?.src) {
    return {
      src: resolveMediaUrl(baseImage.src),
      alt: baseImage.alt || layer.label || '',
    }
  }

  return null
}

/**
 * mainPreview resolution
 * -----------------------
 * Two modes drive the primary preview:
 *
 * **Scene mode** — Prefer photorealistic pre-generated variants.
 * Walk optionGroups in declaration order (earlier = higher priority).
 * The first group whose selection differs from its default AND whose
 * selected option has `previewImage` wins. That image replaces the
 * entire preview (no layer stack needed for the main view).
 *
 * **Composite mode** — When no non-default option carries a previewImage,
 * the preview is the stacked `activeLayers` (base + shutter/handle/etc.
 * replacements and texture overlays). `mainPreviewSrc` falls back to
 * `customizer.baseImage` (or design cover) for compare/original and as
 * the canvas backdrop.
 *
 * `preferScene` (default true) enables scene mode. When false, always
 * composite even if previewImages exist (useful for download of layers).
 */
export function resolveMainPreview(customizer, selections, { preferScene = true } = {}) {
  const optionGroups = customizer?.optionGroups || []
  const defaults = getDefaultSelections(optionGroups)
  const baseSrc = resolveMediaUrl(
    customizer?.baseImage?.src || '',
  )

  if (preferScene) {
    for (const group of optionGroups) {
      const selectedKey = selections[group.key] ?? defaults[group.key]
      if (!selectedKey || selectedKey === defaults[group.key]) continue
      const option = findOption(group, selectedKey)
      if (option?.previewImage?.src) {
        return {
          mode: 'scene',
          src: resolveMediaUrl(option.previewImage.src),
          alt: option.previewImage.alt || option.label || '',
          drivingGroupKey: group.key,
          drivingOptionKey: selectedKey,
        }
      }
    }
  }

  return {
    mode: 'composite',
    src: baseSrc,
    alt: customizer?.baseImage?.alt || '',
    drivingGroupKey: null,
    drivingOptionKey: null,
  }
}

export function resolveActiveLayers(customizer, selections) {
  const layers = customizer?.layers || []
  const optionGroups = customizer?.optionGroups || []
  const baseImage = customizer?.baseImage

  return [...layers]
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    .map((layer) => {
      const image = resolveLayerImage(layer, optionGroups, selections, baseImage)
      if (!image?.src) return null
      return {
        key: layer.key,
        label: layer.label || layer.key,
        type: layer.type || 'overlay',
        zIndex: layer.zIndex || 0,
        x: layer.x ?? 0,
        y: layer.y ?? 0,
        width: layer.width ?? 100,
        height: layer.height ?? 100,
        blendMode: layer.blendMode || 'normal',
        opacity: layer.opacity == null ? 1 : layer.opacity,
        image,
      }
    })
    .filter(Boolean)
}

export function buildSelectedSummary(customizer, selections) {
  const optionGroups = customizer?.optionGroups || []
  return optionGroups
    .map((group) => {
      const optionKey = selections[group.key] || group.defaultOptionKey
      const option = findOption(group, optionKey)
      if (!option) return null
      return {
        groupKey: group.key,
        group: group.label || group.key,
        optionKey: option.key,
        option: option.label || option.key,
        finish: option.finish || '',
        materialType: option.materialType || '',
        swatchColor: option.swatchColor || '',
      }
    })
    .filter(Boolean)
}

/**
 * Interactive design customizer state: selections, undo history, compare mode,
 * and derived preview/layers/summary.
 */
export default function useCustomizerState(customizer, { initialSelections } = {}) {
  const defaults = useMemo(
    () => getDefaultSelections(customizer?.optionGroups || []),
    [customizer],
  )

  const [selections, setSelections] = useState(() => ({
    ...defaults,
    ...(initialSelections || {}),
  }))
  const [history, setHistory] = useState([])
  const [compareMode, setCompareMode] = useState(false)

  const select = useCallback((groupKey, optionKey) => {
    setSelections((prev) => {
      if (prev[groupKey] === optionKey) return prev
      setHistory((stack) => {
        const next = [...stack, prev]
        if (next.length > MAX_HISTORY) next.shift()
        return next
      })
      return { ...prev, [groupKey]: optionKey }
    })
  }, [])

  const undo = useCallback(() => {
    setHistory((stack) => {
      if (!stack.length) return stack
      const previous = stack[stack.length - 1]
      setSelections(previous)
      return stack.slice(0, -1)
    })
  }, [])

  const reset = useCallback(() => {
    setSelections((prev) => {
      const same =
        Object.keys(defaults).length === Object.keys(prev).length &&
        Object.keys(defaults).every((key) => defaults[key] === prev[key])
      if (same) return prev
      setHistory((stack) => {
        const next = [...stack, prev]
        if (next.length > MAX_HISTORY) next.shift()
        return next
      })
      return { ...defaults }
    })
    setCompareMode(false)
  }, [defaults])

  const toggleCompare = useCallback(() => {
    setCompareMode((value) => !value)
  }, [])

  const setCompare = useCallback((value) => {
    setCompareMode(Boolean(value))
  }, [])

  const hydrate = useCallback((nextSelections) => {
    if (!nextSelections || typeof nextSelections !== 'object') return
    setSelections({ ...defaults, ...nextSelections })
    setHistory([])
    setCompareMode(false)
  }, [defaults])

  const mainPreview = useMemo(
    () => resolveMainPreview(customizer, selections),
    [customizer, selections],
  )

  const activeLayers = useMemo(
    () => resolveActiveLayers(customizer, selections),
    [customizer, selections],
  )

  const selectedSummary = useMemo(
    () => buildSelectedSummary(customizer, selections),
    [customizer, selections],
  )

  const canUndo = history.length > 0
  const isDirty = useMemo(() => {
    return Object.keys(defaults).some((key) => selections[key] !== defaults[key])
  }, [defaults, selections])

  return {
    selections,
    defaults,
    select,
    undo,
    reset,
    canUndo,
    isDirty,
    compareMode,
    toggleCompare,
    setCompare,
    hydrate,
    mainPreview,
    mainPreviewSrc: mainPreview.src,
    previewMode: mainPreview.mode,
    activeLayers,
    selectedSummary,
  }
}
