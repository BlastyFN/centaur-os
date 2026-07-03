import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { subscribeUserArchetypes } from '../../lib/archetypes'
import { createProject, deleteProject, updateProject } from '../../lib/projects'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import { Field, Input, FormActions } from '../ui/Field'
import { Modal, ModalBody, ModalFooter } from '../ui/Modal'
import ProjectForm from './ProjectForm'
import styles from './projects.module.css'

const VALIDATION_ERROR_MESSAGE =
  'Selecciona un arquetipo y completa nombre y descripción.'

function ProjectModal({ isOpen, onClose, project = null }) {
  const { user } = useAuth()
  const [archetypes, setArchetypes] = useState([])
  const [isLoadingArchetypes, setIsLoadingArchetypes] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [error, setError] = useState(null)
  const isEditing = !!project
  const isBusy = isSubmitting || isDeleting
  const canConfirmDelete =
    isEditing && deleteConfirmText.trim() === project.name.trim()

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
  }, [isOpen, project?.id])

  const handleSubmit = async (values) => {
    if (!values.archetypeId || !values.name || !values.description) {
      setError(VALIDATION_ERROR_MESSAGE)
      return
    }

    if (!user) return

    setIsSubmitting(true)
    setError(null)

    try {
      if (isEditing) {
        await updateProject(user.uid, project.id, values)
      } else {
        await createProject(user.uid, values)
      }
      onClose()
    } catch {
      setError('No se pudo guardar el proyecto. Intenta de nuevo.')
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
    if (!user || !project || !canConfirmDelete) return

    setIsDeleting(true)
    setError(null)

    try {
      await deleteProject(user.uid, project.id)
      onClose()
    } catch {
      setError('No se pudo eliminar el proyecto. Intenta de nuevo.')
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
    ? 'delete-project-title'
    : isEditing
      ? 'edit-project-title'
      : 'new-project-title'

  const title = isConfirmingDelete
    ? 'Eliminar proyecto'
    : isEditing
      ? 'Editar proyecto'
      : 'Nuevo proyecto'

  const lead = isConfirmingDelete
    ? 'Se borrará el proyecto y todas sus tareas. Esta acción no se puede deshacer.'
    : isEditing
      ? 'Actualiza la información de este proyecto.'
      : 'Define un proyecto vinculado a un arquetipo.'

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
              Para confirmar, escribe el nombre del proyecto{' '}
              <strong>{project.name}</strong>.
            </p>

            <Field label="Nombre del proyecto" htmlFor="delete-project-confirm">
              <Input
                id="delete-project-confirm"
                type="text"
                value={deleteConfirmText}
                onChange={(event) => setDeleteConfirmText(event.target.value)}
                placeholder={project.name}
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
        <ProjectForm
          key={project?.id ?? 'new'}
          idPrefix={isEditing ? 'edit-project' : 'new-project'}
          layout="modal"
          archetypes={archetypes}
          isLoadingArchetypes={isLoadingArchetypes}
          initialValues={
            isEditing
              ? {
                  archetypeId: project.archetypeId,
                  name: project.name,
                  description: project.description,
                  active: project.active,
                }
              : undefined
          }
          submitLabel={isEditing ? 'Guardar cambios' : 'Guardar proyecto'}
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

export default ProjectModal
