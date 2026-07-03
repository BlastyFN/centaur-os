import styles from './PageHeader.module.css'

function PageHeader({ title, lead, actions, className = '' }) {
  const classes = [styles.pageHeader, className].filter(Boolean).join(' ')

  return (
    <header className={classes}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {lead && <p className={styles.lead}>{lead}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  )
}

export default PageHeader
