import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download, Loader2, UploadCloud } from 'lucide-react'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import { FormField, TextArea } from '../../components/admin/ui/FormField.jsx'
import { PrimaryButton, SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import MaskCanvas from '../../components/ai-studio/MaskCanvas.jsx'
import BeforeAfterSlider from '../../components/ai-studio/BeforeAfterSlider.jsx'
import MaterialLibraryPanel, {
  isValidHex,
  normalizeHexInput,
} from '../../components/ai-studio/MaterialLibraryPanel.jsx'
import StudioChat from '../../components/ai-studio/StudioChat.jsx'
import VersionHistory from '../../components/ai-studio/VersionHistory.jsx'
import StudioToolbar from '../../components/ai-studio/StudioToolbar.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import {
  adminAiStudioApi,
  adminAiVisualizerApi,
  adminGalleryApi,
} from '../../services/adminApi.js'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '../../constants/projectOptions.js'
import { resolveMediaUrl } from '../../utils/mediaUrl.js'

const fallbackRoomTypes = [
  { value: 'living-room', label: 'Living Room' },
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'modular-kitchen', label: 'Modular Kitchen' },
  { value: 'tv-unit', label: 'TV Unit Wall' },
  { value: 'pooja-room', label: 'Pooja Room' },
]

const fallbackRoles = [
  { key: 'primary', label: 'Color 1' },
  { key: 'secondary', label: 'Color 2' },
]

const fallbackDefaultColors = {
  primary: '#F8F6F1',
  secondary: '#88745C',
}

const fallbackQuickCombos = [
  { value: 'ivory-walnut', label: 'Ivory & Walnut', colors: { primary: '#F8F6F1', secondary: '#88745C' } },
  { value: 'beige-charcoal', label: 'Beige & Charcoal', colors: { primary: '#E9DFD0', secondary: '#28251F' } },
  { value: 'blush-sky', label: 'Blush & Sky', colors: { primary: '#FCE7F3', secondary: '#93C5FD' } },
  { value: 'mint-lemon', label: 'Mint & Lemon', colors: { primary: '#D1FAE5', secondary: '#FDE68A' } },
  { value: 'navy-cream', label: 'Navy & Cream', colors: { primary: '#1F2A44', secondary: '#F3EDE3' } },
]

const fallbackRegions = [
  { value: 'full-wardrobe', label: 'Full wardrobe', hint: 'All wardrobe shutters and carcass' },
  { value: 'custom-mask', label: 'Custom brush mask', hint: 'Paint the exact area to edit' },
]

const VARIATIONS_INSTRUCTION =
  'Generate three tasteful material variations of the current design; preserve geometry.'

const RESET_INSTRUCTION =
  'Reset finishes toward original photo while keeping current structure'

function versionList(session) {
  return Array.isArray(session?.versions) ? session.versions : []
}

function activeVersionFrom(session, pointer) {
  const versions = versionList(session)
  if (!versions.length) return null
  const idx = pointer ?? session?.activeVersionIndex ?? 0
  return versions.find((item) => (item.index ?? versions.indexOf(item)) === idx) || versions[0]
}

export default function AiVisualizerAdminPage() {
  const toast = useToast()
  const inputRef = useRef(null)
  const maskRef = useRef(null)

  const [options, setOptions] = useState({
    roomTypes: fallbackRoomTypes,
    colorRoles: fallbackRoles,
    quickCombos: fallbackQuickCombos,
    regions: fallbackRegions,
    materialLibraries: [],
    suggestedChips: [],
    configured: false,
    model: 'gpt-image-1.5',
    limitations: {},
  })
  const [roomType, setRoomType] = useState('living-room')
  const [region, setRegion] = useState('full-wardrobe')
  const [colors, setColors] = useState(fallbackDefaultColors)
  const [hexDrafts, setHexDrafts] = useState(fallbackDefaultColors)
  const [activeQuick, setActiveQuick] = useState('ivory-walnut')
  const [selectedMaterials, setSelectedMaterials] = useState([])
  const [activeLibraryId, setActiveLibraryId] = useState('laminate')
  const [notes, setNotes] = useState('')
  const [maskDataUrl, setMaskDataUrl] = useState('')

  const [sourceFile, setSourceFile] = useState(null)
  const [sourcePreview, setSourcePreview] = useState('')
  const [session, setSession] = useState(null)
  const [versionPointer, setVersionPointer] = useState(0)
  const [compareMode, setCompareMode] = useState(false)
  const [showOriginalCenter, setShowOriginalCenter] = useState(false)

  const [busy, setBusy] = useState(false)
  const [savingGallery, setSavingGallery] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyDownloadingId, setHistoryDownloadingId] = useState('')

  const versions = versionList(session)
  const activeVersion = activeVersionFrom(session, versionPointer)
  const activeImageSrc = showOriginalCenter
    ? sourcePreview || resolveMediaUrl(session?.originalImage?.src)
    : resolveMediaUrl(activeVersion?.image?.src)
  const originalSrc = sourcePreview || resolveMediaUrl(session?.originalImage?.src)
  const canUndo = Boolean(session && versionPointer > 0)
  const canRedo = Boolean(session && versionPointer < versions.length - 1)
  const regionNote = options.limitations?.regionEdit || ''

  const applySession = useCallback((next) => {
    setSession(next)
    const idx = next?.activeVersionIndex ?? 0
    setVersionPointer(idx)
    setShowOriginalCenter(false)
    if (next?.config?.colors) {
      setColors((prev) => ({ ...prev, ...next.config.colors }))
      setHexDrafts((prev) => ({ ...prev, ...next.config.colors }))
    }
    if (Array.isArray(next?.config?.materials)) {
      setSelectedMaterials(next.config.materials)
    }
    if (next?.config?.region) setRegion(next.config.region)
  }, [])

  const loadHistory = async () => {
    setHistoryLoading(true)
    try {
      const data = await adminAiVisualizerApi.listGenerations({ limit: 24, page: 1 })
      setHistory(data?.items || [])
    } catch {
      setHistory([])
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    adminAiStudioApi
      .options()
      .then((data) => {
        if (!active || !data) return
        const defaults = data.defaultColors || fallbackDefaultColors
        const libraries = data.materialLibraries || []
        setOptions({
          roomTypes: data.roomTypes?.length ? data.roomTypes : fallbackRoomTypes,
          colorRoles: data.colorRoles?.length ? data.colorRoles : fallbackRoles,
          quickCombos: data.quickCombos?.length ? data.quickCombos : fallbackQuickCombos,
          regions: data.regions?.length ? data.regions : fallbackRegions,
          materialLibraries: libraries,
          suggestedChips: data.suggestedChips || [],
          configured: Boolean(data.configured),
          model: data.model || 'gpt-image-1.5',
          limitations: data.limitations || {},
        })
        if (libraries[0]?.id) setActiveLibraryId(libraries[0].id)
        if (data.roomTypes?.[0]?.value) setRoomType(data.roomTypes[0].value)
        if (data.regions?.[0]?.value) setRegion(data.regions[0].value)
        setColors(defaults)
        setHexDrafts(defaults)
        if (data.quickCombos?.[0]?.value) setActiveQuick(data.quickCombos[0].value)
      })
      .catch(() => {
        /* keep fallbacks; still try legacy options for configured flag */
        adminAiVisualizerApi
          .options()
          .then((data) => {
            if (!active || !data) return
            setOptions((prev) => ({
              ...prev,
              configured: Boolean(data.configured),
              model: data.model || prev.model,
              roomTypes: data.roomTypes?.length ? data.roomTypes : prev.roomTypes,
              colorRoles: data.colorRoles?.length ? data.colorRoles : prev.colorRoles,
              quickCombos: data.quickCombos?.length ? data.quickCombos : prev.quickCombos,
            }))
          })
          .catch(() => {})
      })
    loadHistory()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (sourcePreview) URL.revokeObjectURL(sourcePreview)
    }
  }, [sourcePreview])

  const applyCombo = (combo) => {
    if (!combo?.colors) return
    const next = {
      primary: combo.colors.primary,
      secondary: combo.colors.secondary,
    }
    setColors(next)
    setHexDrafts(next)
    setActiveQuick(combo.value)
  }

  const updateColor = (key, hex) => {
    const next = normalizeHexInput(hex)
    setHexDrafts((prev) => ({ ...prev, [key]: next }))
    if (!isValidHex(next)) return
    setColors((prev) => ({ ...prev, [key]: next }))
    setActiveQuick('')
  }

  const toggleMaterial = (id) => {
    setSelectedMaterials((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const onPickFile = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Use JPEG, PNG, WebP, or GIF')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image is too large')
      return
    }
    if (sourcePreview) URL.revokeObjectURL(sourcePreview)
    setSourceFile(file)
    setSourcePreview(URL.createObjectURL(file))
    setSession(null)
    setVersionPointer(0)
    setCompareMode(false)
    setShowOriginalCenter(false)
    setMaskDataUrl('')
  }

  const validateColors = () => {
    const invalid = options.colorRoles.find((role) => !isValidHex(colors[role.key]))
    if (invalid) {
      toast.error(`Pick a valid color for ${invalid.label}`)
      return false
    }
    return true
  }

  const createSession = async () => {
    if (!sourceFile) {
      toast.error('Upload a room or furniture photo first')
      return
    }
    if (!options.configured) {
      toast.error('Add OPENAI_API_KEY in backend/.env and restart the API')
      return
    }
    if (!validateColors()) return

    setBusy(true)
    try {
      const data = await adminAiStudioApi.createSession({
        file: sourceFile,
        roomType,
        colors,
        materials: selectedMaterials,
        region,
        notes,
      })
      applySession(data)
      toast.success('Studio session ready')
      loadHistory()
    } catch (error) {
      toast.error(error.message || 'Could not create studio session')
    } finally {
      setBusy(false)
    }
  }

  const editSession = async ({ instruction, n = 1, includeMask = true }) => {
    if (!session?.id) {
      toast.error('Create a session first by uploading and generating')
      return
    }
    if (!instruction?.trim()) {
      toast.error('Describe what you want to change')
      return
    }
    if (!validateColors()) return

    let maskBase64 = ''
    if (includeMask) {
      const painted = maskRef.current?.hasPaint?.()
      if (painted) {
        maskBase64 = maskRef.current?.exportMaskPng?.() || maskDataUrl || ''
      }
    }

    setBusy(true)
    setShowOriginalCenter(false)
    try {
      // Sync active version before edit so backend edits from the pointer the user sees
      if (session.activeVersionIndex !== versionPointer) {
        await adminAiStudioApi.setActiveVersion(session.id, versionPointer)
      }
      const data = await adminAiStudioApi.editSession(session.id, {
        instruction: instruction.trim(),
        region,
        materials: selectedMaterials,
        colors,
        maskBase64: maskBase64 || undefined,
        n,
      })
      applySession(data)
      toast.success(n > 1 ? `Generated ${n} variations` : 'Design updated')
      loadHistory()
    } catch (error) {
      toast.error(error.message || 'Edit failed')
      try {
        const fresh = await adminAiStudioApi.getSession(session.id)
        applySession(fresh)
      } catch {
        /* ignore */
      }
    } finally {
      setBusy(false)
    }
  }

  const setActiveVersion = async (index) => {
    if (!session?.id) return
    setBusy(true)
    try {
      const data = await adminAiStudioApi.setActiveVersion(session.id, index)
      applySession(data)
      setShowOriginalCenter(false)
    } catch (error) {
      toast.error(error.message || 'Could not switch version')
    } finally {
      setBusy(false)
    }
  }

  const onUndo = async () => {
    if (!canUndo) return
    await setActiveVersion(versionPointer - 1)
  }

  const onRedo = async () => {
    if (!canRedo) return
    await setActiveVersion(versionPointer + 1)
  }

  const onResetToOriginal = async () => {
    if (!session?.id) return
    const hasInitial = versions.some((item) => (item.index ?? 0) === 0)
    if (hasInitial) {
      setCompareMode(true)
      setShowOriginalCenter(false)
      await setActiveVersion(0)
      toast.success('Reset to initial version · compare enabled')
      return
    }
    setShowOriginalCenter(true)
    setCompareMode(true)
    await editSession({
      instruction: RESET_INSTRUCTION,
      n: 1,
      includeMask: false,
    })
  }

  const onDownloadActive = async () => {
    const generationId = activeVersion?.generationId
    const src = activeVersion?.image?.src
    if (!generationId && !src) return
    setDownloading(true)
    try {
      if (generationId) {
        await adminAiVisualizerApi.downloadGeneration(generationId)
      } else {
        const url = resolveMediaUrl(src)
        const response = await fetch(url, { credentials: 'include' })
        if (!response.ok) throw new Error('Could not fetch generated image')
        const blob = await response.blob()
        const extension = blob.type.includes('jpeg') || blob.type.includes('jpg') ? 'jpg' : 'png'
        const objectUrl = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = objectUrl
        link.download = `jnj-studio-${roomType}-${Date.now()}.${extension}`
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(objectUrl)
      }
      toast.success('Image downloaded')
    } catch (error) {
      toast.error(error.message || 'Download failed')
    } finally {
      setDownloading(false)
    }
  }

  const onDownloadHistoryItem = async (id) => {
    setHistoryDownloadingId(String(id))
    try {
      await adminAiVisualizerApi.downloadGeneration(id)
      toast.success('Image downloaded')
    } catch (error) {
      toast.error(error.message || 'Download failed')
    } finally {
      setHistoryDownloadingId('')
    }
  }

  const onSaveToGallery = async () => {
    const image = activeVersion?.image
    if (!image?.src) return
    setSavingGallery(true)
    try {
      const roomLabel = options.roomTypes.find((item) => item.value === roomType)?.label || 'Interior'
      await adminGalleryApi.create({
        title: `AI studio · ${roomLabel}`,
        caption: activeVersion?.instruction || 'Studio concept generated for consultation.',
        category: roomLabel,
        order: 0,
        isPublished: false,
        image: {
          src: image.src,
          alt: image.alt || `${roomLabel} AI studio concept`,
          publicId: image.publicId || '',
          provider: image.provider || 'local',
        },
      })
      toast.success('Saved to Gallery as unpublished draft')
    } catch (error) {
      toast.error(error.message || 'Could not save to gallery')
    } finally {
      setSavingGallery(false)
    }
  }

  const maskImageForCanvas = useMemo(() => {
    if (activeVersion?.image?.src && !showOriginalCenter) {
      return resolveMediaUrl(activeVersion.image.src)
    }
    return originalSrc
  }, [activeVersion?.image?.src, originalSrc, showOriginalCenter])

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Interior Design Studio"
        description="Upload a photo, paint optional masks, pick materials, and refine finishes interactively."
      />

      {!options.configured ? (
        <div className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          OpenAI is not configured yet. Add <code className="font-mono">OPENAI_API_KEY</code> to{' '}
          <code className="font-mono">backend/.env</code> and restart the API. Model:{' '}
          <code className="font-mono">{options.model}</code>
        </div>
      ) : (
        <div className="border border-line bg-white px-4 py-3 text-sm text-muted">
          Ready · model <span className="font-medium text-charcoal">{options.model}</span>
          {session?.id ? (
            <>
              {' '}
              · session <span className="font-mono text-xs text-charcoal">{String(session.id)}</span>
            </>
          ) : null}
        </div>
      )}

      {regionNote ? (
        <p className="border border-line/80 bg-sand/40 px-4 py-2 text-xs text-muted">{regionNote}</p>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[28%_44%_28%]">
        {/* Left: upload + mask */}
        <section className="order-2 space-y-4 border border-line bg-white p-4 sm:p-5 xl:order-none">
          <div>
            <h2 className="font-serif text-xl text-charcoal">Workspace</h2>
            <p className="mt-1 text-xs text-muted">Upload, preview original, paint editable regions.</p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(',')}
            className="hidden"
            onChange={onPickFile}
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 border border-dashed border-line bg-sand/40 px-3 py-6 text-center transition hover:border-charcoal/40"
          >
            {originalSrc ? (
              <img src={originalSrc} alt="Original room" className="max-h-44 w-full object-contain" />
            ) : (
              <>
                <UploadCloud className="size-7 text-walnut" aria-hidden />
                <span className="text-sm text-muted">Upload room / furniture photo</span>
              </>
            )}
          </button>

          <FormField id="studio-notes" label="Session notes" hint="Sent with the initial generate.">
            <TextArea
              id="studio-notes"
              name="notes"
              rows={2}
              value={notes}
              disabled={busy || Boolean(session)}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Keep window position, soft ceiling…"
            />
          </FormField>

          {!session ? (
            <PrimaryButton onClick={createSession} disabled={busy || !sourceFile} className="w-full">
              {busy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Creating session…
                </>
              ) : (
                'Create session & generate'
              )}
            </PrimaryButton>
          ) : (
            <p className="text-[0.7rem] text-muted">
              Original stays on the left. Paint a mask before chat edits when you need local changes.
            </p>
          )}

          <div>
            <p className="mb-2 text-sm font-medium text-charcoal">Mask tools</p>
            <MaskCanvas
              ref={maskRef}
              imageSrc={maskImageForCanvas}
              enabled={!busy && Boolean(session || sourcePreview)}
              onMaskChange={setMaskDataUrl}
            />
          </div>
        </section>

        {/* Center: active preview */}
        <section className="relative order-1 space-y-3 border border-line bg-white p-4 sm:p-5 xl:order-none">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl text-charcoal">Active design</h2>
              <p className="mt-1 text-xs text-muted">
                {compareMode ? 'Before / after compare' : 'Latest active version'}
              </p>
            </div>
            {activeVersion?.instruction ? (
              <p className="max-w-xs text-right text-[0.7rem] text-muted line-clamp-2">
                {activeVersion.instruction}
              </p>
            ) : null}
          </div>

          <div className="relative min-h-[18rem]">
            {!activeImageSrc && !originalSrc ? (
              <div className="flex min-h-[22rem] items-center justify-center border border-dashed border-line bg-sand/30 px-6 text-center text-sm text-muted">
                Upload a photo and create a session to begin.
              </div>
            ) : compareMode && originalSrc && resolveMediaUrl(activeVersion?.image?.src) ? (
              <BeforeAfterSlider
                beforeSrc={originalSrc}
                afterSrc={resolveMediaUrl(activeVersion.image.src)}
              />
            ) : (
              <div className="overflow-hidden border border-line bg-[#F8F6F1]">
                <img
                  src={activeImageSrc || originalSrc}
                  alt={activeVersion?.image?.alt || 'Studio design'}
                  className="mx-auto max-h-[32rem] w-full object-contain"
                />
              </div>
            )}

            {busy ? (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-ivory/70 backdrop-blur-[1px]">
                <Loader2 className="size-8 animate-spin text-walnut" aria-hidden />
                <p className="text-sm font-medium text-charcoal">Working on your design…</p>
              </div>
            ) : null}
          </div>
        </section>

        {/* Right: materials */}
        <section className="order-3 border border-line bg-white p-4 sm:p-5 xl:order-none">
          <div className="mb-4">
            <h2 className="font-serif text-xl text-charcoal">Materials & colour</h2>
            <p className="mt-1 text-xs text-muted">Applied on the next edit or regenerate.</p>
          </div>
          <MaterialLibraryPanel
            libraries={options.materialLibraries}
            activeLibraryId={activeLibraryId}
            onLibraryChange={setActiveLibraryId}
            selectedMaterials={selectedMaterials}
            onToggleMaterial={toggleMaterial}
            regions={options.regions}
            region={region}
            onRegionChange={setRegion}
            colorRoles={options.colorRoles}
            colors={colors}
            hexDrafts={hexDrafts}
            onColorChange={updateColor}
            quickCombos={options.quickCombos}
            activeQuick={activeQuick}
            onApplyCombo={applyCombo}
            roomTypes={options.roomTypes}
            roomType={roomType}
            onRoomTypeChange={setRoomType}
            disabled={busy}
          />
        </section>
      </div>

      {/* Bottom: chat + versions + toolbar */}
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <StudioChat
          messages={session?.chat || []}
          suggestedChips={options.suggestedChips}
          disabled={busy || !session}
          onSend={(instruction) => editSession({ instruction, n: 1 })}
        />
        <VersionHistory
          versions={versions}
          activeVersionIndex={versionPointer}
          disabled={busy}
          onSelect={setActiveVersion}
        />
      </div>

      <StudioToolbar
        busy={busy}
        hasSession={Boolean(session?.id)}
        hasActiveImage={Boolean(activeVersion?.image?.src)}
        canUndo={canUndo}
        canRedo={canRedo}
        compareActive={compareMode}
        savingGallery={savingGallery}
        downloading={downloading}
        onRegenerate={() =>
          editSession({
            instruction:
              'Regenerate the current furniture finishes with the selected materials and colours; preserve geometry and camera.',
            n: 1,
          })
        }
        onTryColour={() =>
          editSession({
            instruction: `Try another colour direction using Color 1 ${colors.primary} and Color 2 ${colors.secondary} on the selected region; keep structure identical.`,
            n: 1,
          })
        }
        onGenerateVariations={() =>
          editSession({
            instruction: VARIATIONS_INSTRUCTION,
            n: 3,
          })
        }
        onUndo={onUndo}
        onRedo={onRedo}
        onReset={onResetToOriginal}
        onCompare={() => setCompareMode((prev) => !prev)}
        onSaveGallery={onSaveToGallery}
        onDownload={onDownloadActive}
      />

      {/* Stored generations — keep existing history UI */}
      <section className="border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl text-charcoal">Stored generations</h2>
            <p className="mt-1 text-sm text-muted">
              Every AI preview is saved. Download any previous concept anytime.
            </p>
          </div>
          <SecondaryButton onClick={loadHistory} disabled={historyLoading}>
            {historyLoading ? 'Refreshing…' : 'Refresh'}
          </SecondaryButton>
        </div>

        {historyLoading ? (
          <p className="mt-6 text-sm text-muted">Loading stored images…</p>
        ) : !history.length ? (
          <p className="mt-6 text-sm text-muted">No stored generations yet. Generate a concept to save one.</p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {history.map((item) => (
              <article key={item.id} className="border border-line bg-sand/20">
                <div className="aspect-square overflow-hidden bg-beige">
                  <img
                    src={resolveMediaUrl(item.image?.src)}
                    alt={item.image?.alt || item.title || 'Stored generation'}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-3">
                  <p className="truncate text-sm font-medium text-charcoal">
                    {item.title || item.roomLabel || 'AI concept'}
                  </p>
                  <p className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                    {item.type === 'customizer-preview' ? 'Customizer' : 'AI Visualizer'}
                    {item.createdAt ? ` · ${new Date(item.createdAt).toLocaleString()}` : ''}
                  </p>
                  <PrimaryButton
                    onClick={() => onDownloadHistoryItem(item.id)}
                    disabled={historyDownloadingId === String(item.id)}
                    className="w-full"
                  >
                    <Download className="size-4" aria-hidden />
                    {historyDownloadingId === String(item.id) ? 'Downloading…' : 'Download'}
                  </PrimaryButton>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
