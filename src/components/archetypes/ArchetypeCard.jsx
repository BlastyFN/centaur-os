import styles from './ArchetypeCard.module.css'

function ArchetypeCard({ name, summary, onClick }) {
  return (
    <button
      type="button"
      className={`${styles.card} ${styles.interactive}`}
      onClick={onClick}
      aria-label={`Editar arquetipo ${name}`}
    >
      <div className={styles.banner}>
        <div className={styles.media} aria-hidden="true" />
        <h3 className={styles.name}>{name}</h3>
      </div>
      <p className={styles.summary}>{summary}</p>
    </button>
  )
}

export default ArchetypeCard
