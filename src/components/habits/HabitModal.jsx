import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { subscribeUserArchetypes } from '../../lib/archetypes'
import { createHabit, deleteHabit, updateHabit } from '../../lib/habits'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import { Field, Input, FormActions } from '../ui/Field'
import { Modal, ModalBody, ModalFooter } from '../ui/Modal'
import HabitForm from './HabitForm'
import styles from './habits.module.css'

const VALIDATION_ERROR_MESSAGE =
  'Selecciona un arquetipo y completa nombre, descripción y estrategias.'

function HabitModal({ isOpen, onClose, habit = null }) {
  const { user } = useAuth()
  const [archetypes, setArchetypes] = useState([])
  const [isLoadingArchetypes, setIsLoadingArchetypes] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [error, setError] = useState(null)
  const isEditing = !!habit
  const isBusy = isSubmitting || isDeleting
  const canConfirmDelete =
    isEditing && deleteConfirmText.trim() === habit.name.trim()

  useEffect(() => {
    if (!isOpen || !user) return undefined

    setIsLoadingArchetypes(true)

    const unsubscribe = subscribeUserArchetypes(
      user.uid,
      (data) => {
        setArchetypes(data)
        setIsLoadingArchetypes(false)
      },
      () => {
        setArchetypes([])
        setIsLoadingArchetypes(false)
        setError('No se pudieron cargar tus arquetipos. Intenta de nuevo.')
      },
    )

    return () => {
      unsubscribe()
      setArchetypes([])
      setIsLoadingArchetypes(false)
    }
  }, [isOpen, user])

  useEffect(() => {
    if (isOpen) {
      setError(null)
      setIsSubmitting(false)
      setIsDeleting(false)
      setIsConfirmingDelete(false)
      setDeleteConfirmText('')
    }
  }, [isOpen, habit?.id])

  const handleSubmit = async (values) => {
    if (
      !values.archetypeId ||
      !values.name ||
      !values.description ||
      !values.strategies
    ) {
      setError(VALIDATION_ERROR_MESSAGE)
      return
    }

    setIsSubmitting(true)
    setError(null)

    if (!user) return

    try {
      if (isEditing) {
        await updateHabit(user.uid, habit.id, {
          name: values.name,
          description: values.description,
          strategies: values.strategies,
          archetypeId: values.archetypeId,
        })
      } else {
        await createHabit(user.uid, {
          name: values.name,
          description: values.description,
          strategies: values.strategies,
          archetypeId: values.archetypeId,
        })
      }
      onClose()
    } catch {
      setError('No se pudo guardar el hábito. Intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRequestDelete = () => {
    setIsConfirmingDelete(true)
    setDeleteConfirmText('')
    setError(null)
  }

  const handleCancelDelete = () => {
    if (isBusy) return

    setIsConfirmingDelete(false)
    setDeleteConfirmText('')
    setError(null)
  }

  const handleConfirmDelete = async () => {
    if (!user || !habit || !canConfirmDelete) return

    setIsDeleting(true)
    setError(null)

    try {
      await deleteHabit(user.uid, habit.id)
      onClose()
    } catch {
      setError('No se pudo eliminar el hábito. Intenta de nuevo.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleClose = () => {
    if (isBusy) return

    if (isConfirmingDelete) {
      handleCancelDelete()
      return
    }

    onClose()
  }

  const titleId = isConfirmingDelete
    ? 'delete-habit-title'
    : isEditing
      ? 'edit-habit-title'
      : 'new-habit-title'

  const title = isConfirmingDelete
    ? 'Eliminar hábito'
    : isEditing
      ? 'Editar hábito'
      : 'Nuevo hábito'

  const lead = isConfirmingDelete
    ? 'Se borrará el hábito y todo su historial de cumplimiento. Esta acción no se puede deshacer.'
    : isEditing
      ? 'Actualiza la información y estrategias de este hábito.'
      : 'Define el hábito y las estrategias que te ayudarán a mantenerlo.'

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      titleId={titleId}
      closeDisabled={isBusy}
      title={title}
      lead={lead}
    >
      {isConfirmingDelete ? (
        <>
          <ModalBody>
            {error && <Alert tone="error">{error}</Alert>}

            <p className={styles.deleteConfirmLead}>
              Para confirmar, escribe el nombre del hábito{' '}
              <strong>{habit.name}</strong>.
            </p>

            <Field label="Nombre del hábito" htmlFor="delete-habit-confirm">
              <Input
                id="delete-habit-confirm"
                type="text"
                value={deleteConfirmText}
                onChange={(event) => setDeleteConfirmText(event.target.value)}
                placeholder={habit.name}
                autoComplete="off"
                disabled={isDeleting}
              />
            </Field>
          </ModalBody>

          <ModalFooter>
            <FormActions>
              <Button
                type="button"
                variant="danger"
                onClick={handleConfirmDelete}
                disabled={!canConfirmDelete || isDeleting}
              >
                {isDeleting ? 'Eliminando…' : 'Confirmar eliminación'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancelDelete}
                disabled={isDeleting}
              >
                Cancelar
              </Button>
            </FormActions>
          </ModalFooter>
        </>
      ) : isLoadingArchetypes ? (
        <ModalBody>
          <p className={styles.muted}>Cargando arquetipos…</p>
        </ModalBody>
      ) : (
        <HabitForm
          key={habit?.id ?? 'new'}
          idPrefix={isEditing ? 'edit-habit' : 'new-habit'}
          layout="modal"
          archetypes={archetypes}
          initialValues={
            isEditing
              ? {
                  archetypeId: habit.archetypeId,
                  name: habit.name,
                  description: habit.description,
                  strategies: habit.strategies,
                }
              : undefined
          }
          submitLabel={isEditing ? 'Guardar cambios' : 'Guardar hábito'}
          onCancel={handleClose}
          onDelete={isEditing ? handleRequestDelete : undefined}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isDeleting={isDeleting}
          error={error}
        />
      )}
    </Modal>
  )
}

export default HabitModal
