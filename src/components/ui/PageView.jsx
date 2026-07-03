import styles from './PageView.module.css'

function PageView({ className = '', children, ...props }) {
  const classes = [styles.view, className].filter(Boolean).join(' ')

  return (
    <main className={classes} {...props}>
      {children}
    </main>
  )
}

export default PageView
