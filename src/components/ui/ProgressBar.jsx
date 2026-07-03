import styles from './ProgressBar.module.css'

function ProgressBar({ value = 0, className = '', label }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const isComplete = clamped === 100
  const classes = [styles.track, className].filter(Boolean).join(' ')
  const fillClasses = [styles.fill, isComplete ? styles.fillComplete : '']
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classes}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={fillClasses} style={{ width: `${clamped}%` }} />
    </div>
  )
}

export default ProgressBar
