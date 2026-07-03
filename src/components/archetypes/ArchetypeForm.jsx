import Alert from '../ui/Alert'
import Button from '../ui/Button'
import { Field, Input, Textarea, PhotoUpload, FormActions } from '../ui/Field'
import { ModalBody, ModalFooter, ModalForm } from '../ui/Modal'
import styles from './ArchetypeForm.module.css'

function ArchetypeForm({
  idPrefix = 'archetype',
  layout = 'default',
  initialValues,
  submitLabel = 'Guardar arquetipo',
  onCancel,
  onSubmit,
  isSubmitting = false,
  error = null,
}) {
  const values = {
    name: initialValues?.name ?? '',
    summary: initialValues?.summary ?? '',
    description: initialValues?.description ?? '',
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    onSubmit?.({
      name: formData.get('name')?.toString().trim() ?? '',
      summary: formData.get('summary')?.toString().trim() ?? '',
      description: formData.get('description')?.toString().trim() ?? '',
    })
  }

  const fields = (
    <>
      {error && <Alert tone="error">{error}</Alert>}

      <PhotoUpload
        id={`${idPrefix}-photo`}
        labelId={`${idPrefix}-photo-label`}
        disabled={isSubmitting}
      />

      <Field label="Nombre del arquetipo" htmlFor={`${idPrefix}-name`}>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          placeholder="Ej. Estratega"
          autoComplete="off"
          defaultValue={values.name}
          required
          disabled={isSubmitting}
        />
      </Field>

      <Field label="Resumen en una frase" htmlFor={`${idPrefix}-summary`}>
        <Input
          id={`${idPrefix}-summary`}
          name="summary"
          type="text"
          placeholder="Una línea que capture su esencia"
          autoComplete="off"
          defaultValue={values.summary}
          required
          disabled={isSubmitting}
        />
      </Field>

      <Field
        label="¿En qué consiste este arquetipo?"
        htmlFor={`${idPrefix}-description`}
      >
        <Textarea
          id={`${idPrefix}-description`}
          name="description"
          rows={7}
          placeholder="Describe su rol, tono y cuándo convoca su presencia."
          defaultValue={values.description}
          required
          disabled={isSubmitting}
        />
      </Field>
    </>
  )

  const actions = (
    <>
      <Button type="submit" variant="primary" disabled={isSubmitting}>
        {isSubmitting ? 'Guardando…' : submitLabel}
      </Button>
      <Button
        type="button"
        variant="secondary"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        Cancelar
      </Button>
    </>
  )

  if (layout === 'modal') {
    return (
      <ModalForm onSubmit={handleSubmit} noValidate>
        <ModalBody>{fields}</ModalBody>
        <ModalFooter>
          <FormActions>{actions}</FormActions>
        </ModalFooter>
      </ModalForm>
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {fields}
      <FormActions>{actions}</FormActions>
    </form>
  )
}

export default ArchetypeForm
