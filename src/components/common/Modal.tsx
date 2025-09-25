import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export type ModalProps = {
  open: boolean
  onClose: () => void
  title?: React.ReactNode
  children?: React.ReactNode
  initialFocusRef?: React.RefObject<HTMLElement>
  closeOnOverlayClick?: boolean
  closeOnEsc?: boolean
  size?: ModalSize
  ariaDescribedBy?: string
  data?: unknown
}

/**
 * Locks the document scroll when a modal is open and restores it on cleanup.
 */
function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const { body, documentElement } = document
    const scrollBarWidth = window.innerWidth - documentElement.clientWidth
    const prevOverflow = body.style.overflow
    const prevPaddingRight = body.style.paddingRight
    body.style.overflow = 'hidden'
    if (scrollBarWidth > 0) body.style.paddingRight = `${scrollBarWidth}px`
    return () => {
      body.style.overflow = prevOverflow
      body.style.paddingRight = prevPaddingRight
    }
  }, [locked])
}

/**
 * Returns tabbable/focusable elements inside a container.
 */
function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selectors = ['a[href]', 'button:not([disabled])', 'textarea:not([disabled])', 'input:not([disabled])', 'select:not([disabled])', "[tabindex]:not([tabindex='-1'])"]
  return Array.from(container.querySelectorAll<HTMLElement>(selectors.join(','))).filter(el => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'))
}

/**
 * Modal
 *
 * Accessible dialog with focus trapping, escape/overlay close, and body scroll lock.
 */
export function Modal({ open, onClose, title, children, initialFocusRef, closeOnOverlayClick = true, closeOnEsc = true, size = 'md', ariaDescribedBy }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previouslyFocusedEl = useRef<HTMLElement | null>(null)
  // Track if the current pointer interaction started inside the dialog.
  const mouseDownInsideDialogRef = useRef<boolean>(false)

  useScrollLock(open)

  // Focus management
  useEffect(() => {
    if (!open) return
    previouslyFocusedEl.current = (document.activeElement as HTMLElement) ?? null

    const focusTarget = initialFocusRef?.current
    const dialog = dialogRef.current
    if (focusTarget) focusTarget.focus()
    else if (dialog) {
      // Focus first focusable or dialog itself
      const focusables = getFocusableElements(dialog)
      ;(focusables[0] ?? dialog).focus()
    }

    return () => {
      // Restore focus
      previouslyFocusedEl.current?.focus?.()
    }
  }, [open, initialFocusRef])

  // Key handling: Escape + focus trap
  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && closeOnEsc) {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'Tab') {
        const dialog = dialogRef.current
        if (!dialog) return
        const focusables = getFocusableElements(dialog)
        if (focusables.length === 0) {
          e.preventDefault()
          dialog.focus()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement as HTMLElement | null
        if (e.shiftKey) {
          if (active === first || !focusables.includes(active as HTMLElement)) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (active === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, closeOnEsc, onClose])

  const handleOverlayMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Mark the overlay as the origin of mousedown to avoid inner clicks closing
    ;(e.currentTarget as { _mouseDown?: boolean })._mouseDown = true
  }

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    const current = e.currentTarget as { _mouseDown?: boolean } & HTMLDivElement
    const isOverlay = target === current
    const startedOnOverlay = Boolean(current._mouseDown)
    current._mouseDown = false
    // If the interaction began inside the dialog (e.g., text selection) and ended on the
    // overlay, do not close. Only close when both down and up originate on the overlay.
    const startedInsideDialog = mouseDownInsideDialogRef.current === true
    mouseDownInsideDialogRef.current = false
    if (closeOnOverlayClick && isOverlay && startedOnOverlay && !startedInsideDialog) {
      onClose()
    }
  }

  const sizeClass = useMemo(() => {
    switch (size) {
      case 'sm':
        return 'max-w-xl'
      case 'md':
        return 'max-w-2xl'
      case 'lg':
        return 'max-w-3xl'
      case 'xl':
        return 'max-w-5xl'
      case 'full':
        return 'w-full h-full'
      default:
        return 'max-w-2xl'
    }
  }, [size])

  if (!open) return null

  const root = typeof document !== 'undefined' ? document.body : null
  if (!root) return null

  const labelledById = title ? 'modal-title' : undefined
  const describedById = ariaDescribedBy || (title ? undefined : 'modal-desc')

  return createPortal(
    <div ref={overlayRef} onMouseDown={handleOverlayMouseDown} onClick={handleOverlayClick} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" aria-hidden={false}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledById}
        aria-describedby={describedById}
        tabIndex={-1}
        onMouseDown={() => {
          mouseDownInsideDialogRef.current = true
        }}
        className={['relative w-full outline-none', sizeClass, size !== 'full' ? 'rounded-lg border border-border bg-card shadow-lg' : 'bg-card'].join(' ')}
      >
        {title ? (
          <div className="flex items-start justify-between border-b border-border p-4 text-foreground">
            <h2 id={labelledById} className="text-base font-semibold">
              {title}
            </h2>
            <button aria-label="Close modal" onClick={onClose} className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5">
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : null}

        <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto">
          {!title ? (
            <span id={describedById} className="sr-only">
              Modal dialog
            </span>
          ) : null}
          {children}
        </div>
      </div>
    </div>,
    root
  )
}

/** Header region for `Modal` content. */
export function ModalHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between border-b border-border p-4">
      <div className="text-base font-semibold text-foreground">{children}</div>
    </div>
  )
}

/** Body region for `Modal` content. */
export function ModalBody({ children }: { children: React.ReactNode }) {
  return <div className="p-4">{children}</div>
}

/** Footer region for `Modal` actions. */
export function ModalFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-end gap-2 border-t border-border p-4">{children}</div>
}
