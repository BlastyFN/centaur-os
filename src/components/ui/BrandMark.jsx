import logoSrc from '../../assets/logocentauros.png'
import styles from './BrandMark.module.css'

function BrandMark({ variant = 'sidebar', showText = true, collapsed = false, className = '' }) {
  const TitleTag = variant === 'login' ? 'h1' : 'span'

  const classes = [
    styles.brand,
    styles[variant],
    collapsed ? styles.collapsed : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <img src={logoSrc} alt="" className={styles.logo} aria-hidden="true" />
      {showText && <TitleTag className={styles.title}>CentaurOS</TitleTag>}
    </div>
  )
}

export default BrandMark
