import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { createArchetype, updateArchetype } from '../../lib/archetypes'
import Modal from '../ui/Modal'
import ArchetypeForm from './ArchetypeForm'

const SAVE_ERROR_MESSAGE =
  'No se pudo guardar el arquetipo. Intenta de nuevo.'

const VALIDATION_ERROR_MESSAGE =
  'Completa nombre, resumen y descripción antes de guardar.'

function ArchetypeModal({ isOpen, onClose, archetype = null }) {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const isEditing = !!archetype

  useEffect(() => {
    if (isOpen) {
      setError(null)
      setIsSubmitting(false)
    }
  }, [isOpen, archetype?.id])

  const handleSubmit = async ({ name, summary, description }) => {
    if (!user) return

    if (!name || !summary || !description) {
      setError(VALIDATION_ERROR_MESSAGE)
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      if (isEditing) {
        await updateArchetype(user.uid, archetype.id, {
          name,
          summary,
          description,
        })
      } else {
        await createArchetype(user.uid, { name, summary, description })
      }

      onClose()
    } catch {
      setError(SAVE_ERROR_MESSAGE)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) onClose()
  }

  const titleId = isEditing ? 'edit-archetype-title' : 'new-archetype-title'

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      titleId={titleId}
      closeDisabled={isSubmitting}
      title={isEditing ? 'Editar arquetipo' : 'Nuevo arquetipo'}
      lead={
        isEditing
          ? 'Actualiza la identidad simbólica de este arquetipo.'
          : 'Define la identidad simbólica que orientará decisiones y proyectos.'
      }
    >
      <ArchetypeForm
        key={archetype?.id ?? 'new'}
        idPrefix={isEditing ? 'edit-archetype' : 'new-archetype'}
        layout="modal"
        initialValues={
          isEditing
            ? {
                name: archetype.name,
                summary: archetype.summary,
                description: archetype.description,
              }
            : undefined
        }
        submitLabel={isEditing ? 'Guardar cambios' : 'Guardar arquetipo'}
        onCancel={handleClose}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        error={error}
      />
    </Modal>
  )
}

export default ArchetypeModal
