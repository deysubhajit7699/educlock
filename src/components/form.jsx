import { useState } from 'react'
import { Sheet } from './ui.jsx'

/** One labelled input. A field is { key, label, type, options, readOnly }. */
export function Field({ field, value, onChange }) {
  const props = { value: value ?? '', onChange: (e) => onChange(e.target.value), name: field.key, readOnly: field.readOnly }
  return (
    <label>
      {field.label}
      {field.type === 'select' ? (
        <select {...props}>
          {field.options.map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea rows="3" {...props} />
      ) : (
        <input type={field.type ?? 'text'} autoComplete="off" {...props} />
      )}
    </label>
  )
}

/** A form in a bottom sheet. `fields` may depend on the values typed so far.
 *  `onSave` returns a message to refuse, or nothing to accept. */
export function FormSheet({ title, fields, initial, onSave, onClose, onDelete, deleteLabel = 'Delete' }) {
  const [values, setValues] = useState(initial)
  const [error, setError] = useState('')
  const set = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }))
    setError('')
  }
  const finish = (result) => (result ? setError(result) : onClose())
  return (
    <Sheet onClose={onClose} label={title}>
      <h2>{title}</h2>
      <form
        className="form form--sheet"
        onSubmit={(e) => {
          e.preventDefault()
          finish(onSave(values))
        }}
      >
        {(typeof fields === 'function' ? fields(values) : fields).map((f) => (
          <Field key={f.key} field={f} value={values[f.key]} onChange={(v) => set(f.key, v)} />
        ))}
        {error && (
          <p className="form__error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button">
          Save
        </button>
        {onDelete && (
          <button type="button" className="button button--plain button--danger" onClick={() => finish(onDelete())}>
            {deleteLabel}
          </button>
        )}
      </form>
    </Sheet>
  )
}
