import { PAPERS } from '../data/routine.js'
import { paperLoad } from '../lib/routine.js'
import { Title, TopBar } from '../components/ui.jsx'

export default function Papers({ section, onSettings, onOpen }) {
  const load = paperLoad(section)
  return (
    <>
      <TopBar title="Papers" onAction={onSettings} />
      <Title sub={`${PAPERS.length} papers this semester`}>Papers</Title>
      <div className="papers">
        {PAPERS.map((p) => (
          <button className="card paper" key={p.code} onClick={() => onOpen(p.code)}>
            <em>{p.code}</em>
            <strong>{p.name}</strong>
            <span>
              <b>{load[p.code] ?? 0}</b> periods / week
            </span>
          </button>
        ))}
      </div>
    </>
  )
}
