import Modal from './Modal.jsx'

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="min-h-11 border border-line bg-white px-4 text-sm text-charcoal transition hover:border-charcoal disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={
              tone === 'danger'
                ? 'min-h-11 border border-red-900/80 bg-red-900/90 px-4 text-sm text-white transition hover:bg-red-950 disabled:opacity-60'
                : 'min-h-11 border border-charcoal bg-charcoal px-4 text-sm text-ivory transition hover:bg-walnut-deep disabled:opacity-60'
            }
          >
            {loading ? 'Working…' : confirmLabel}
          </button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-muted">
        Please confirm before continuing. Changes take effect immediately for the public website.
      </p>
    </Modal>
  )
}
