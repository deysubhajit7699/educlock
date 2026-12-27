import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { hapticsOn, setHaptics } from '../lib/haptics.js'
import { PAPER_NAME } from '../data/routine.js'
import { DEV } from '../data/profile.js'
import { isDeveloper } from '../lib/devAuth.js'
import { APP_NAME, APP_VERSION } from '../config.js'
import { THEME_LABEL } from '../lib/theme.js'
import { classesBy, describe, facultyName, labName, minutesLong, paperLoad, rangeOf } from '../lib/routine.js'
import Icon from './Icon.jsx'
import { ListRow, Segmented, Sheet, Switch } from './ui.jsx'

export function ClassSheet({ block, day, section, onShowWeek, onClose }) {
  const info = describe(block)
  const load = paperLoad(section)
  const when = `${day.name}, ${rangeOf(block)}`
  return (
    <Sheet onClose={onClose} label={info.title}>
      <p className="eyebrow">{block.type === 'lab' ? `Section ${section} · Lab` : `${info.code} · ${info.kind}`}</p>
      <h2>{info.title}</h2>
      {(block.cancelled || block.changed) && (
        <p className="form__error">{block.cancelled ? 'Cancelled for this day.' : 'Changed for this day.'}</p>
      )}
      <div className="card list">
        {block.type === 'lab' ? (
          block.groups.map((g) => (
            <ListRow
              key={g.group}
              badge={g.group.replace('Gr. ', 'G')}
              title={`${labName(g.code)} · Room ${g.room}`}
              note={`${facultyName(g.faculty)}, assisted by ${facultyName(g.assist)}`}
            />
          ))
        ) : (
          <ListRow icon="person" title={info.who} note="Faculty" />
        )}
        <ListRow icon="clock" title={when} note={`Time · ${minutesLong(block)} minutes`} />
        {block.type === 'class' && <ListRow icon="book" title={`${load[block.code] ?? 0} periods`} note="This week" />}
      </div>
      <button className="button" onClick={onShowWeek}>
        Show in week view
      </button>
    </Sheet>
  )
}

export function FacultySheet({ person, section, onClose }) {
  const classes = classesBy(person.code, section)
  return (
    <Sheet onClose={onClose} label={person.name}>
      <p className="eyebrow">{person.code}</p>
      <h2>{person.name}</h2>
      {classes.length ? (
        <div className="card list">
          {classes.map(({ day, block, title }) => (
            <ListRow key={day.key + block.slots[0]} badge={day.short} title={title} note={rangeOf(block)} />
          ))}
        </div>
      ) : (
        <p className="empty">No classes with Section {section}.</p>
      )}
    </Sheet>
  )
}

export function PaperSheet({ code, section, onClose }) {
  const load = paperLoad(section)
  return (
    <Sheet onClose={onClose} label={PAPER_NAME[code] ?? code}>
      <p className="eyebrow">{code}</p>
      <h2>{PAPER_NAME[code] ?? code}</h2>
      <div className="card list">
        <ListRow icon="book" title={`${load[code] ?? 0} periods`} note={`Each week · Section ${section}`} />
      </div>
    </Sheet>
  )
}

export function SettingsSheet({ section, setSection, theme, setTheme, onDeveloper, onPanel, onCheckUpdate, updateStatus, onClose }) {
  const [showTheme, setShowTheme] = useState(false)
  const [haptics, setHapticsState] = useState(hapticsOn)
  return (
    <Sheet onClose={onClose} label="Settings">
      <h2>Settings</h2>
      <h3>Section</h3>
      <Segmented label="Section" value={section} onChange={setSection} options={[['A', 'Section A'], ['B', 'Section B']]} />
      <div className="card list">
        <ListRow icon="moon" title="Appearance" note={THEME_LABEL[theme]} onClick={() => setShowTheme((v) => !v)} />
        {showTheme && (
          <div className="list__inset">
            <Segmented label="Appearance" value={theme} onChange={setTheme} options={Object.entries(THEME_LABEL)} />
          </div>
        )}
        {Capacitor.isNativePlatform() && (
          <div className="listrow">
            <span className="tile">
              <Icon name="vibrate" size={20} />
            </span>
            <span className="listrow__text">
              <strong>Haptics</strong>
              <small>Small vibration on taps</small>
            </span>
            <Switch
              label="Haptics"
              checked={haptics}
              onChange={(on) => {
                setHaptics(on)
                setHapticsState(on)
              }}
            />
          </div>
        )}
        <ListRow icon="person" title="About the developer" note={DEV.name} onClick={onDeveloper} />
        {isDeveloper() && <ListRow icon="lock" title="Developer panel" note="Edit what everyone sees" onClick={onPanel} />}
        {onCheckUpdate && (
          <ListRow icon="download" title="Check for updates" note={updateStatus || `${APP_NAME} ${APP_VERSION}`} onClick={onCheckUpdate} />
        )}
      </div>
    </Sheet>
  )
}
