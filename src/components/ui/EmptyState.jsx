import styles from './EmptyState.module.css'

function EmptyState({ icon: Icon, message, children, className = '' }) {
  const classes = [styles.emptyState, className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      {Icon && <Icon className={styles.icon} aria-hidden="true" />}
      {message && <p className={styles.message}>{message}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}

export default EmptyState
