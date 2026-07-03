import styles from './Alert.module.css'

const ROLE_BY_TONE = {
  error: 'alert',
  success: 'status',
  info: 'status',
}

function Alert({ tone = 'info', role, className = '', children, ...props }) {
  const classes = [styles.alert, styles[tone], className]
    .filter(Boolean)
    .join(' ')

  return (
    <p className={classes} role={role ?? ROLE_BY_TONE[tone]} {...props}>
      {children}
    </p>
  )
}

export default Alert
