import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { createTask, deleteTask, updateTask } from '../../lib/tasks'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import { Field, Input, FormActions } from '../ui/Field'
import { Modal, ModalBody, ModalFooter } from '../ui/Modal'
import TaskForm from './TaskForm'
import styles from './projects.module.css'

const VALIDATION_ERROR_MESSAGE = 'Completa el nombre de la tarea.'

function TaskModal({ isOpen, onClose, project, task = null }) {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [error, setError] = useState(null)
  const isEditing = !!task
  const isBusy = isSubmitting || isDeleting
  const canConfirmDelete =
    isEditing && deleteConfirmText.trim() === task.name.trim()

  useEffect(() => {
    if (isOpen) {
      setError(null)
      setIsSubmitting(false)
      setIsDeleting(false)
      setIsConfirmingDelete(false)
      setDeleteConfirmText('')
    }
  }, [isOpen, task?.id, project?.id])

  const handleSubmit = async (values) => {
    if (!values.name) {
      setError(VALIDATION_ERROR_MESSAGE)
      return
    }

    if (!user || !project) return

    setIsSubmitting(true)
    setError(null)

    try {
      if (isEditing) {
        await updateTask(user.uid, task.id, {
          ...values,
          projectId: project.id,
        })
      } else {
        await createTask(user.uid, {
          ...values,
          projectId: project.id,
        })
      }
      onClose()
    } catch {
      setError('No se pudo guardar la tarea. Intenta de nuevo.')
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
    if (!user || !task || !canConfirmDelete) return

    setIsDeleting(true)
    setError(null)

    try {
      await deleteTask(user.uid, task.id)
      onClose()
    } catch {
      setError('No se pudo eliminar la tarea. Intenta de nuevo.')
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

  if (!isOpen || !project) return null

  const titleId = isConfirmingDelete
    ? 'delete-task-title'
    : isEditing
      ? 'edit-task-title'
      : 'new-task-title'

  const title = isConfirmingDelete
    ? 'Eliminar tarea'
    : isEditing
      ? 'Editar tarea'
      : 'Nueva tarea'

  const lead = isConfirmingDelete
    ? 'Se borrará esta tarea. Esta acción no se puede deshacer.'
    : isEditing
      ? 'Actualiza los detalles de esta tarea.'
      : 'Añade una tarea a este proyecto.'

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
              Para confirmar, escribe el nombre de la tarea{' '}
              <strong>{task.name}</strong>.
            </p>

            <Field label="Nombre de la tarea" htmlFor="delete-task-confirm">
              <Input
                id="delete-task-confirm"
                type="text"
                value={deleteConfirmText}
                onChange={(event) => setDeleteConfirmText(event.target.value)}
                placeholder={task.name}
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
      ) : (
        <TaskForm
          key={task?.id ?? `new-${project.id}`}
          idPrefix={isEditing ? 'edit-task' : 'new-task'}
          layout="modal"
          projectName={project.name}
          initialValues={
            isEditing
              ? {
                  name: task.name,
                  description: task.description ?? '',
                  status: task.status,
                  urgency: task.urgency ?? '',
                  dueDate: task.dueDate ?? '',
                }
              : undefined
          }
          submitLabel={isEditing ? 'Guardar cambios' : 'Guardar tarea'}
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

export default TaskModal
