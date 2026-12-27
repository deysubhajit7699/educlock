import { useRef, useState } from 'react'
import { FACULTY } from '../data/routine.js'
import { sectionFaculty } from '../lib/routine.js'
import Icon from '../components/Icon.jsx'
import { ListRow, Segmented, Title, TopBar } from '../components/ui.jsx'

export default function Faculty({ section, onOpen }) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('mine')
  const input = useRef(null)
  const mine = sectionFaculty(section)

  const q = query.trim().toLowerCase()
  const list = q
    ? FACULTY.filter((f) => f.name.toLowerCase().includes(q) || f.code.toLowerCase().includes(q))
    : scope === 'mine'
      ? mine
      : FACULTY

  return (
    <>
      <TopBar title="Faculty" icon="search" label="Search faculty" onAction={() => input.current.focus()} />
      <Title sub={q ? 'Search all teachers' : 'Your teachers and lab assistants'}>Faculty</Title>
      <div className="search">
        <Icon name="search" size={19} />
        <input ref={input} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or code" aria-label="Search name or code" />
        {query && (
          <button
            className="search__clear"
            aria-label="Clear search"
            onClick={() => {
              setQuery('')
              input.current.focus()
            }}
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </div>
      {!q && (
        <Segmented
          label="Which teachers"
          value={scope}
          onChange={setScope}
          options={[['mine', `Section ${section} · ${mine.length}`], ['all', `All · ${FACULTY.length}`]]}
        />
      )}
      {list.length ? (
        <div className="card list">
          {list.map((f) => (
            <ListRow key={f.code} badge={f.code} title={f.name} onClick={() => onOpen(f)} />
          ))}
        </div>
      ) : (
        <p className="empty">No teacher matches “{query.trim()}”.</p>
      )}
    </>
  )
}
