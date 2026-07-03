import styles from './Card.module.css'

function Card({ as: Tag = 'section', className = '', children, ...props }) {
  const classes = [styles.card, className].filter(Boolean).join(' ')

  return (
    <Tag className={classes} {...props}>
      {children}
    </Tag>
  )
}

export default Card
