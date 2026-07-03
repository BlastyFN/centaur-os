import { useEffect } from 'react'
import { FiX } from 'react-icons/fi'
import styles from './Modal.module.css'

function Modal({
  isOpen,
  onClose,
  title,
  lead,
  titleId = 'modal-title',
  closeDisabled = false,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !closeDisabled) onClose?.()
    }

    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, closeDisabled, onClose])

  if (!isOpen) return null

  const handleClose = () => {
    if (!closeDisabled) onClose?.()
  }

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        {(title || lead) && (
          <header className={styles.header}>
            <div>
              {title && (
                <h2 id={titleId} className={styles.title}>
                  {title}
                </h2>
              )}
              {lead && <p className={styles.lead}>{lead}</p>}
            </div>
            <button
              type="button"
              className={styles.close}
              onClick={handleClose}
              aria-label="Cerrar"
              disabled={closeDisabled}
            >
              <FiX aria-hidden="true" />
            </button>
          </header>
        )}

        {children}
      </div>
    </div>
  )
}

function ModalBody({ className = '', children }) {
  const classes = [styles.body, className].filter(Boolean).join(' ')
  return <div className={classes}>{children}</div>
}

function ModalFooter({ className = '', children }) {
  const classes = [styles.footer, className].filter(Boolean).join(' ')
  return <footer className={classes}>{children}</footer>
}

function ModalForm({ className = '', children, ...props }) {
  const classes = [styles.form, className].filter(Boolean).join(' ')
  return (
    <form className={classes} {...props}>
      {children}
    </form>
  )
}

export { Modal, ModalBody, ModalFooter, ModalForm }
export default Modal
