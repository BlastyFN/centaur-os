import {
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  TASK_URGENCIES,
  TASK_URGENCY_LABELS,
} from '../../lib/tasks'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import { Field, Input, Textarea, Select, FormActions } from '../ui/Field'
import { ModalBody, ModalFooter, ModalForm } from '../ui/Modal'
import styles from './projects.module.css'

function TaskForm({
  idPrefix = 'task',
  layout = 'default',
  initialValues,
  projectName = '',
  submitLabel = 'Guardar tarea',
  onCancel,
  onDelete,
  onSubmit,
  isSubmitting = false,
  isDeleting = false,
  error = null,
}) {
  const isBusy = isSubmitting || isDeleting
  const values = {
    name: initialValues?.name ?? '',
    description: initialValues?.description ?? '',
    status: initialValues?.status ?? 'pendiente',
    urgency: initialValues?.urgency ?? '',
    dueDate: initialValues?.dueDate ?? '',
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const urgency = formData.get('urgency')?.toString() ?? ''
    const dueDate = formData.get('dueDate')?.toString() ?? ''

    onSubmit?.({
      name: formData.get('name')?.toString().trim() ?? '',
      description: formData.get('description')?.toString().trim() ?? '',
      status: formData.get('status')?.toString() ?? 'pendiente',
      urgency: urgency || null,
      dueDate: dueDate || null,
    })
  }

  const fields = (
    <>
      {error && <Alert tone="error">{error}</Alert>}

      {projectName && (
        <p className={styles.taskFormProject}>
          Proyecto: <strong>{projectName}</strong>
        </p>
      )}

      <Field label="Nombre" htmlFor={`${idPrefix}-name`}>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          placeholder="Ej. Definir alcance del sprint"
          autoComplete="off"
          defaultValue={values.name}
          required
          disabled={isBusy}
        />
      </Field>

      <Field label="Descripción" htmlFor={`${idPrefix}-description`} optional>
        <Textarea
          id={`${idPrefix}-description`}
          name="description"
          rows={3}
          placeholder="Detalles adicionales de la tarea"
          defaultValue={values.description}
          disabled={isBusy}
        />
      </Field>

      <Field label="Estado" htmlFor={`${idPrefix}-status`}>
        <Select
          id={`${idPrefix}-status`}
          name="status"
          defaultValue={values.status}
          required
          disabled={isBusy}
        >
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {TASK_STATUS_LABELS[status]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Urgencia" htmlFor={`${idPrefix}-urgency`} optional>
        <Select
          id={`${idPrefix}-urgency`}
          name="urgency"
          defaultValue={values.urgency}
          disabled={isBusy}
        >
          <option value="">Sin urgencia</option>
          {TASK_URGENCIES.map((urgency) => (
            <option key={urgency} value={urgency}>
              {TASK_URGENCY_LABELS[urgency]}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Fecha de cumplimiento"
        htmlFor={`${idPrefix}-dueDate`}
        optional
      >
        <Input
          id={`${idPrefix}-dueDate`}
          name="dueDate"
          type="date"
          defaultValue={values.dueDate}
          disabled={isBusy}
        />
      </Field>
    </>
  )

  const actions = (
    <>
      <Button type="submit" variant="primary" disabled={isBusy}>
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
                {isDeleting ? 'Eliminando…' : 'Eliminar tarea'}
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

export default TaskForm
