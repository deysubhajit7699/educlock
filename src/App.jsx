import { useCallback, useEffect, useRef, useState } from 'react'
import { App as NativeApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { closeTopLayer, go, useClock, useHashRoute, useStickyState } from './lib/hooks.js'
import { useTheme } from './lib/theme.js'
import { canUpdateInApp, findNotice, findUpdate, markNoticeSeen } from './lib/update.js'
import { dayForDate } from './lib/routine.js'
import { hasDraft, refreshContent, useContent } from './lib/content.js'
import { haptic } from './lib/haptics.js'
import Icon from './components/Icon.jsx'
import ScreenSlider from './components/ScreenSlider.jsx'
import { ClassSheet, FacultySheet, PaperSheet, SettingsSheet } from './components/sheets.jsx'
import { NoticePopup, UpdatePopup } from './components/popups.jsx'
import Today from './screens/Today.jsx'
import Week from './screens/Week.jsx'
import Papers from './screens/Papers.jsx'
import Faculty from './screens/Faculty.jsx'
import Developer from './screens/Developer.jsx'
import Welcome from './screens/Welcome.jsx'

const TABS = [
  ['today', 'Today', 'home'],
  ['week', 'Week', 'calendar'],
  ['papers', 'Papers', 'book'],
  ['faculty', 'Faculty', 'people'],
]
const RECHECK_AFTER = 60 * 60 * 1000
const REFRESH_AFTER = 2 * 60 * 1000

/** Picks up what the developer published: on launch, on reopening, and every
 *  few minutes while the app stays open. */
function useFreshContent() {
  const last = useRef(0)
  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last.current < REFRESH_AFTER) return
      last.current = Date.now()
      refreshContent()
    }
    check()
    const timer = setInterval(check, 5 * 60 * 1000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
}

/** Looks for a new version and a notice on launch, and again when the app
 *  is reopened after an hour or more. */
function useAutoPopups() {
  const [update, setUpdate] = useState(null)
  const [notice, setNotice] = useState(null)
  const last = useRef(0)

  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - last.current < RECHECK_AFTER) return
      last.current = Date.now()
      if (canUpdateInApp) {
        findUpdate()
          .then((u) => u && setUpdate(u))
          .catch(() => {}) // offline or nothing published: stay quiet
      }
      const n = await findNotice()
      if (n) setNotice(n)
    }
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])

  return { update, setUpdate, notice, setNotice }
}

export default function App() {
  useContent()
  useFreshContent()
  const [section, setSection] = useStickyState('bca-section', null)
  const [theme, setTheme] = useTheme()
  const now = useClock(15000)
  const route = useHashRoute()
  const [sheet, setSheet] = useState(null)
  const [weekView, setWeekView] = useState('day')
  const [weekDay, setWeekDay] = useState(() => dayForDate(new Date())?.key ?? 'MON')
  const [updateStatus, setUpdateStatus] = useState('')
  const { update, setUpdate, notice, setNotice } = useAutoPopups()
  const lastTab = useRef('today')

  const isDev = route.startsWith('developer')
  const tab = TABS.some(([id]) => id === route) ? route : isDev ? null : 'today'
  if (tab) lastTab.current = tab

  // Screens slide from the side they sit on in the tab bar; developer screens
  // sit to the right of every tab.
  const [, devTab, projectId] = route.split('/')
  const screenKey = !isDev ? tab : devTab === 'tools' ? `tools-${projectId ?? ''}` : projectId ? `project-${projectId}` : 'developer'
  const depth = !isDev
    ? TABS.findIndex(([id]) => id === tab)
    : devTab === 'tools'
      ? TABS.length + (projectId ? 2 : 1)
      : TABS.length + (projectId ? 1 : 0)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  // Android back: close what is on top, then walk up the screens, then leave.
  const routeRef = useRef(route)
  routeRef.current = route
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const handle = NativeApp.addListener('backButton', () => {
      if (closeTopLayer()) return
      const [root, sub, id] = routeRef.current.split('/')
      if (root === 'developer') go(sub === 'tools' ? (id ? 'developer/tools' : 'developer') : id ? 'developer/projects' : lastTab.current)
      else if (root !== 'today') go('today')
      else NativeApp.exitApp()
    })
    return () => {
      handle.then((h) => h.remove())
    }
  }, [])

  const close = useCallback(() => setSheet(null), [])
  const settings = () => {
    setUpdateStatus('')
    setSheet({ type: 'settings' })
  }
  const openClass = (block, day) => setSheet({ type: 'class', block, day })

  const checkNow = async () => {
    setUpdateStatus('Checking…')
    try {
      const found = await findUpdate()
      if (found) {
        setSheet(null)
        setUpdate(found)
      } else setUpdateStatus('You have the latest version')
    } catch {
      setUpdateStatus('Could not check. Try again later')
    }
  }

  const popups = (
    <>
      {update ? (
        <UpdatePopup update={update} onClose={() => setUpdate(null)} />
      ) : (
        notice && (
          <NoticePopup
            notice={notice}
            onClose={() => {
              markNoticeSeen(notice.id)
              setNotice(null)
            }}
          />
        )
      )}
    </>
  )

  if (!section) {
    return (
      <>
        <Welcome onPick={setSection} />
        {popups}
      </>
    )
  }

  return (
    <>
      <ScreenSlider screenKey={screenKey} depth={depth} className={`screen ${isDev ? 'screen--notabs' : ''}`}>
        {isDev && <Developer route={route} onBack={() => go(lastTab.current)} onSettings={settings} />}
        {tab === 'today' && <Today section={section} now={now} onSettings={settings} onOpen={openClass} />}
        {tab === 'week' && (
          <Week
            section={section}
            now={now}
            view={weekView}
            setView={setWeekView}
            dayKey={weekDay}
            setDayKey={setWeekDay}
            onSettings={settings}
            onOpen={openClass}
          />
        )}
        {tab === 'papers' && <Papers section={section} onSettings={settings} onOpen={(code) => setSheet({ type: 'paper', code })} />}
        {tab === 'faculty' && <Faculty section={section} onOpen={(person) => setSheet({ type: 'faculty', person })} />}
      </ScreenSlider>

      {!isDev && hasDraft() && (
        <button className="draftchip glass" onClick={() => go('developer/tools')}>
          Unpublished changes, only on this phone
        </button>
      )}

      {!isDev && (
        <nav className="tabbar glass" aria-label="Sections" style={{ '--n': TABS.length, '--i': depth }}>
          <span className="tabbar__thumb" aria-hidden="true" />
          {TABS.map(([id, label, icon]) => (
            <button
              key={id}
              className={tab === id ? 'is-on' : ''}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => {
                if (tab !== id) haptic()
                go(id)
              }}
            >
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}

      {sheet?.type === 'class' && (
        <ClassSheet
          block={sheet.block}
          day={sheet.day}
          section={section}
          onClose={close}
          onShowWeek={() => {
            setWeekDay(sheet.day.key)
            setWeekView('day')
            close()
            go('week')
          }}
        />
      )}
      {sheet?.type === 'faculty' && <FacultySheet person={sheet.person} section={section} onClose={close} />}
      {sheet?.type === 'paper' && <PaperSheet code={sheet.code} section={section} onClose={close} />}
      {sheet?.type === 'settings' && (
        <SettingsSheet
          section={section}
          setSection={setSection}
          theme={theme}
          setTheme={setTheme}
          onClose={close}
          onDeveloper={() => {
            close()
            go('developer')
          }}
          onPanel={() => {
            close()
            go('developer/tools')
          }}
          onCheckUpdate={canUpdateInApp ? checkNow : null}
          updateStatus={updateStatus}
        />
      )}
      {popups}
    </>
  )
}
