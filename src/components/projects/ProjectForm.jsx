import Alert from '../ui/Alert'
import Button from '../ui/Button'
import {
  Field,
  Input,
  Textarea,
  Select,
  FieldHint,
  CheckboxField,
  FormActions,
} from '../ui/Field'
import { ModalBody, ModalFooter, ModalForm } from '../ui/Modal'
import styles from './projects.module.css'

function ProjectForm({
  idPrefix = 'project',
  layout = 'default',
  initialValues,
  archetypes = [],
  isLoadingArchetypes = false,
  submitLabel = 'Guardar proyecto',
  onCancel,
  onDelete,
  onSubmit,
  isSubmitting = false,
  isDeleting = false,
  error = null,
}) {
  const isBusy = isSubmitting || isDeleting
  const values = {
    archetypeId: initialValues?.archetypeId ?? '',
    name: initialValues?.name ?? '',
    description: initialValues?.description ?? '',
    active: initialValues?.active ?? true,
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const archetypeId = formData.get('archetypeId')?.toString() ?? ''

    onSubmit?.({
      archetypeId,
      name: formData.get('name')?.toString().trim() ?? '',
      description: formData.get('description')?.toString().trim() ?? '',
      active: formData.get('active') === 'on',
    })
  }

  const fields = (
    <>
      {error && <Alert tone="error">{error}</Alert>}

      <Field label="Arquetipo" htmlFor={`${idPrefix}-archetype`}>
        <Select
          id={`${idPrefix}-archetype`}
          name="archetypeId"
          defaultValue={values.archetypeId}
          required
          disabled={isBusy || isLoadingArchetypes || archetypes.length === 0}
        >
          {!values.archetypeId && (
            <option value="" disabled>
              {archetypes.length === 0
                ? 'No tienes arquetipos creados'
                : 'Selecciona un arquetipo'}
            </option>
          )}
          {archetypes.map((archetype) => (
            <option key={archetype.id} value={archetype.id}>
              {archetype.name}
            </option>
          ))}
        </Select>
      </Field>

      {archetypes.length === 0 && !isLoadingArchetypes && (
        <FieldHint>
          Crea al menos un arquetipo en el módulo de Arquetipos para vincularlo a
          este proyecto.
        </FieldHint>
      )}

      <Field label="Nombre" htmlFor={`${idPrefix}-name`}>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          placeholder="Ej. Atlas"
          autoComplete="off"
          defaultValue={values.name}
          required
          disabled={isBusy}
        />
      </Field>

      <Field label="Descripción" htmlFor={`${idPrefix}-description`}>
        <Textarea
          id={`${idPrefix}-description`}
          name="description"
          rows={4}
          placeholder="¿En qué consiste este proyecto?"
          defaultValue={values.description}
          required
          disabled={isBusy}
        />
      </Field>

      <CheckboxField
        id={`${idPrefix}-active`}
        name="active"
        label="Proyecto activo"
        defaultChecked={values.active}
        disabled={isBusy}
      />
    </>
  )

  const actions = (
    <>
      <Button
        type="submit"
        variant="primary"
        disabled={isBusy || isLoadingArchetypes || archetypes.length === 0}
      >
        {isSubmitting ? 'Guardando…' : submitLabel}
      </Button>
      <Button type="button" variant="secondary" onClick={onCancel} disabled={isBusy}>
        Cancelar
      </Button>
    </>
  )

  if (layout === 'modal') {
    return (
      <ModalForm onSubmit={handleSubmit} noValidate>
        <ModalBody>{fields}</ModalBody>
        <ModalFooter>
          <FormActions split={!!onDelete}>
            {onDelete && (
              <Button
                type="button"
                variant="danger"
                onClick={onDelete}
                disabled={isBusy}
              >
                {isDeleting ? 'Eliminando…' : 'Eliminar proyecto'}
              </Button>
            )}
            <FormActions>{actions}</FormActions>
          </FormActions>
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

export default ProjectForm
