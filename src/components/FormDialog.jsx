import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import SelectField from './SelectField'
import ErrorBox from './ErrorBox'
import { IconClose } from './Icons'

const readPath = (object, path) => path.split('.').reduce((value, part) => value?.[part], object) ?? ''
const writePath = (object, path, value) => {
  const parts = path.split('.')
  const result = { ...object }
  let target = result
  let source = object
  for (const part of parts.slice(0, -1)) {
    target[part] = { ...(source?.[part] || {}) }
    target = target[part]
    source = source?.[part]
  }
  target[parts.at(-1)] = value
  return result
}

const FormDialog = forwardRef(function FormDialog({ title, fields, onSubmit }, ref) {
  const dialogRef = useRef(null)
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [busy, setBusy] = useState(false)

  useImperativeHandle(ref, () => ({
    open(initialValues = {}) {
      setValues(initialValues)
      setErrors({})
      setServerError(null)
      dialogRef.current?.showModal()
    },
    close() { dialogRef.current?.close() },
  }), [])

  const change = (field, value) => {
    setValues((current) => writePath(current, field.name, value))
    setErrors((current) => ({ ...current, [field.name]: '' }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    fields.forEach((field) => {
      const message = field.validate?.(readPath(values, field.name), values)
      if (message) nextErrors[field.name] = message
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setBusy(true)
    setServerError(null)
    try {
      await onSubmit(values)
      dialogRef.current?.close()
    } catch (error) {
      setServerError(error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog className="form-dialog" ref={dialogRef} onClose={() => { setBusy(false) }}>
      <form className="dialog-form" onSubmit={submit} noValidate>
        <div className="dialog-heading">
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>FORMULIR</p>
            <h2>{title}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Tutup"
            onClick={() => dialogRef.current?.close()}
          >
            <IconClose size={16} />
          </button>
        </div>
        <ErrorBox error={serverError} />
        <div className="form-grid">
          {fields.map((field) => {
            const value = readPath(values, field.name)
            return (
              <label className={`field ${field.wide ? 'field-wide' : ''}`} key={field.name} htmlFor={field.name}>
                <span>{field.label}{field.required && <b className="required-mark"> *</b>}</span>
                {field.optionsFrom ? (
                  <SelectField
                    name={field.name}
                    optionsFrom={field.optionsFrom}
                    value={value}
                    onChange={(event) => change(field, event.target.value)}
                    valueKey={field.valueKey}
                    labelKey={field.labelKey}
                    placeholder={field.placeholder}
                  />
                ) : field.options ? (
                  <select id={field.name} value={value} onChange={(event) => change(field, event.target.value)}>
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={field.name}
                    type={field.type || 'text'}
                    min={field.min}
                    max={field.max}
                    value={value}
                    placeholder={field.placeholder}
                    onChange={(event) => change(field, event.target.value)}
                  />
                )}
                {errors[field.name] && <small className="field-error">{errors[field.name]}</small>}
              </label>
            )
          })}
        </div>
        <div className="dialog-actions">
          <button
            className="button button-quiet"
            type="button"
            disabled={busy}
            onClick={() => dialogRef.current?.close()}
          >
            Batal
          </button>
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? 'Menyimpan...' : 'Simpan data'}
          </button>
        </div>
      </form>
    </dialog>
  )
})

export default FormDialog
