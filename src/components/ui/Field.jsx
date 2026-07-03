import styles from './Field.module.css'

function Field({ label, htmlFor, optional, className = '', children }) {
  const classes = [styles.label, className].filter(Boolean).join(' ')

  return (
    <label className={classes} htmlFor={htmlFor}>
      {label}
      {optional && <span className={styles.labelOptional}> (opcional)</span>}
      {children}
    </label>
  )
}

function FieldGroup({ className = '', children }) {
  const classes = [styles.group, className].filter(Boolean).join(' ')
  return <div className={classes}>{children}</div>
}

function Input({ className = '', ...props }) {
  const classes = [styles.control, className].filter(Boolean).join(' ')
  return <input className={classes} {...props} />
}

function Textarea({ className = '', ...props }) {
  const classes = [styles.control, styles.textarea, className]
    .filter(Boolean)
    .join(' ')
  return <textarea className={classes} {...props} />
}

function Select({ className = '', children, ...props }) {
  const classes = [styles.control, styles.select, className]
    .filter(Boolean)
    .join(' ')
  return (
    <select className={classes} {...props}>
      {children}
    </select>
  )
}

function FieldHint({ className = '', children }) {
  const classes = [styles.hint, className].filter(Boolean).join(' ')
  return <p className={classes}>{children}</p>
}

function CheckboxField({ label, id, className = '', ...props }) {
  const classes = [styles.checkboxLabel, className].filter(Boolean).join(' ')
  return (
    <label className={classes} htmlFor={id}>
      <input id={id} type="checkbox" className={styles.checkbox} {...props} />
      {label}
    </label>
  )
}

function FormActions({ split = false, className = '', children }) {
  const classes = [
    styles.formActions,
    split ? styles.formActionsSplit : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return <div className={classes}>{children}</div>
}

function PhotoUpload({
  id,
  name = 'photo',
  label = 'Portada',
  labelId,
  title = 'Subir imagen',
  hint = 'Arrastra una foto o haz clic para seleccionar',
  disabled = false,
}) {
  return (
    <FieldGroup>
      <span className={styles.label} id={labelId}>
        {label}
      </span>
      <label className={styles.photoUpload} htmlFor={id}>
        <input
          id={id}
          name={name}
          type="file"
          accept="image/*"
          className={styles.photoInput}
          aria-labelledby={labelId}
          disabled={disabled}
        />
        <span className={styles.photoTitle}>{title}</span>
        <span className={styles.photoHint}>{hint}</span>
      </label>
    </FieldGroup>
  )
}

export {
  Field,
  FieldGroup,
  Input,
  Textarea,
  Select,
  FieldHint,
  CheckboxField,
  FormActions,
  PhotoUpload,
}
