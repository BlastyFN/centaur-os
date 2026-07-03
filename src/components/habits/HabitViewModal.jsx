import Button from '../ui/Button'
import { Modal, ModalBody, ModalFooter } from '../ui/Modal'
import { FormActions } from '../ui/Field'
import styles from './habits.module.css'

function HabitViewModal({ isOpen, onClose, habit, archetypeName }) {
  if (!isOpen || !habit) return null

  const strategyList = habit.strategies
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      titleId="view-habit-title"
      title={habit.name}
      lead={archetypeName || undefined}
    >
      <ModalBody className={styles.view}>
        <div className={styles.viewSection}>
          <h3 className={styles.viewLabel}>Descripción</h3>
          <p className={styles.viewText}>{habit.description}</p>
        </div>

        <div className={styles.viewSection}>
          <h3 className={styles.viewLabel}>Estrategias</h3>
          {strategyList.length > 0 ? (
            <ul className={styles.viewStrategies}>
              {strategyList.map((strategy) => (
                <li key={strategy}>{strategy}</li>
              ))}
            </ul>
          ) : (
            <p className={`${styles.viewText} ${styles.viewTextMuted}`}>
              Sin estrategias registradas.
            </p>
          )}
        </div>
      </ModalBody>

      <ModalFooter>
        <FormActions>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </FormActions>
      </ModalFooter>
    </Modal>
  )
}

export default HabitViewModal
