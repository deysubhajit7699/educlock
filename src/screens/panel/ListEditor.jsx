import { useState } from 'react'
import { FormSheet } from '../../components/form.jsx'
import { ListRow } from '../../components/ui.jsx'

const trimmed = (values) => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]))

/**
 * Add, edit and delete the entries of one list.
 * `check(item, others)` returns a message to refuse a save;
 * `inUse(item)` returns a message to refuse a delete.
 */
export default function ListEditor({ name, items, row, fields, blank = {}, required = [], toForm = (x) => x, fromForm = (x) => x, check, inUse, onChange }) {
  const [editing, setEditing] = useState(null) // index, or -1 for a new entry
  const isNew = editing === -1
  const item = items[editing]

  const save = (raw) => {
    const values = trimmed(raw)
    const missing = fields(isNew).find((f) => required.includes(f.key) && !values[f.key])
    if (missing) return `${missing.label} is needed.`
    const next = fromForm(values)
    const refused = check?.(next, items.filter((_, i) => i !== editing))
    if (refused) return refused
    onChange(isNew ? [...items, next] : items.map((x, i) => (i === editing ? next : x)))
  }
  const remove = () => {
    const refused = inUse?.(item)
    if (refused) return refused
    onChange(items.filter((_, i) => i !== editing))
  }

  return (
    <>
      <button className="button button--outline" onClick={() => setEditing(-1)}>
        Add {name}
      </button>
      <div className="card list">
        {items.map((x, i) => (
          <ListRow key={i} {...row(x)} onClick={() => setEditing(i)} />
        ))}
      </div>
      {editing !== null && (
        <FormSheet
          title={isNew ? `New ${name}` : `Edit ${name}`}
          fields={fields(isNew)}
          initial={isNew ? blank : toForm(item)}
          onSave={save}
          onDelete={isNew ? null : remove}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}
