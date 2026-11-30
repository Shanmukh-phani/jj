import {
  Columns2,
  Download,
  Images,
  Redo2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Undo2,
  Palette,
} from 'lucide-react'
import { PrimaryButton, SecondaryButton } from '../admin/ui/Toolbar.jsx'
import { cx } from '../../utils/cx.js'

export default function StudioToolbar({
  onRegenerate,
  onTryColour,
  onGenerateVariations,
  onUndo,
  onRedo,
  onReset,
  onCompare,
  onSaveGallery,
  onDownload,
  compareActive = false,
  canUndo = false,
  canRedo = false,
  busy = false,
  hasSession = false,
  hasActiveImage = false,
  savingGallery = false,
  downloading = false,
  className,
}) {
  return (
    <div className={cx('flex flex-wrap gap-2 border border-line bg-ivory/80 p-3', className)}>
      <PrimaryButton onClick={onRegenerate} disabled={busy || !hasSession} className="min-h-10 text-xs sm:text-sm">
        <RefreshCw className={cx('size-3.5', busy && 'animate-spin')} aria-hidden />
        Regenerate
      </PrimaryButton>
      <SecondaryButton onClick={onTryColour} disabled={busy || !hasSession} className="min-h-10 text-xs sm:text-sm">
        <Palette className="size-3.5" aria-hidden />
        Try another colour
      </SecondaryButton>
      <SecondaryButton
        onClick={onGenerateVariations}
        disabled={busy || !hasSession}
        className="min-h-10 text-xs sm:text-sm"
      >
        <Sparkles className="size-3.5" aria-hidden />
        Generate 3 variations
      </SecondaryButton>
      <SecondaryButton onClick={onUndo} disabled={busy || !canUndo} className="min-h-10 text-xs sm:text-sm">
        <Undo2 className="size-3.5" aria-hidden />
        Undo
      </SecondaryButton>
      <SecondaryButton onClick={onRedo} disabled={busy || !canRedo} className="min-h-10 text-xs sm:text-sm">
        <Redo2 className="size-3.5" aria-hidden />
        Redo
      </SecondaryButton>
      <SecondaryButton onClick={onReset} disabled={busy || !hasSession} className="min-h-10 text-xs sm:text-sm">
        <RotateCcw className="size-3.5" aria-hidden />
        Reset to original
      </SecondaryButton>
      <SecondaryButton
        onClick={onCompare}
        disabled={!hasActiveImage}
        className={cx('min-h-10 text-xs sm:text-sm', compareActive && 'border-charcoal bg-sand')}
      >
        <Columns2 className="size-3.5" aria-hidden />
        Compare
      </SecondaryButton>
      <SecondaryButton
        onClick={onSaveGallery}
        disabled={busy || !hasActiveImage || savingGallery}
        className="min-h-10 text-xs sm:text-sm"
      >
        <Images className="size-3.5" aria-hidden />
        {savingGallery ? 'Saving…' : 'Save to gallery'}
      </SecondaryButton>
      <SecondaryButton
        onClick={onDownload}
        disabled={!hasActiveImage || downloading}
        className="min-h-10 text-xs sm:text-sm"
      >
        <Download className="size-3.5" aria-hidden />
        {downloading ? 'Downloading…' : 'Download'}
      </SecondaryButton>
    </div>
  )
}
