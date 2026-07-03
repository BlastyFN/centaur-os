import styles from './Badge.module.css'

function Badge({ tone = 'neutral', className = '', children, ...props }) {
  const classes = [styles.badge, styles[tone], className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  )
}

export default Badge
