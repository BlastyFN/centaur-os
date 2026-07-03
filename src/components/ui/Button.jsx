import styles from './Button.module.css'

function Button({
  variant = 'primary',
  compact = false,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const classes = [
    styles.button,
    styles[variant],
    compact ? styles.compact : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}

function IconButton({ type = 'button', className = '', children, ...props }) {
  const classes = [styles.iconButton, className].filter(Boolean).join(' ')

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}

export { Button, IconButton }
export default Button
