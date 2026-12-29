import { useEffect, useRef } from 'react'

const ConfirmDialog = ({ open, title, message, confirmLabel, busy = false, onConfirm, onClose, children }) => {
  const ref = useRef(null)

  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])

  const handleSubmit = (e) => {
    e.preventDefault()
    onConfirm()
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-card text-ink p-6 shadow-2xl backdrop:bg-black/60"
    >
      {open && (
        <form onSubmit={handleSubmit}>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted mt-2">{message}</p>
          {children && <div className="mt-4">{children}</div>}
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-field-border text-sm font-medium hover:bg-field transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2.5 rounded-lg bg-danger text-on-accent text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              {busy ? 'Please wait...' : confirmLabel}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}

export default ConfirmDialog
