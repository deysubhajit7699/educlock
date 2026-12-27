import { useState } from 'react'
import { createPortal } from 'react-dom'
import { APP_NAME, APP_VERSION } from '../config.js'
import { useBackLayer } from '../lib/hooks.js'
import { ApkUpdater } from '../lib/update.js'

function Popup({ onClose, label, children }) {
  useBackLayer(onClose)
  return createPortal(
    <div className="overlay overlay--center">
      <div className="popup glass" role="alertdialog" aria-modal="true" aria-label={label}>
        <img src="/logo.png" alt="" className="popup__logo" />
        {children}
      </div>
    </div>,
    document.body
  )
}

export function UpdatePopup({ update, onClose }) {
  const [state, setState] = useState('ready')
  const [percent, setPercent] = useState(0)
  const busy = state === 'downloading'

  async function start() {
    setState('downloading')
    setPercent(0)
    let listener
    try {
      listener = await ApkUpdater.addListener('progress', (e) => setPercent(e.percent))
      const { status } = await ApkUpdater.downloadAndInstall({ url: update.url })
      setState(status) // 'installing' or 'needs-permission'
    } catch {
      setState('failed')
    } finally {
      listener?.remove()
    }
  }

  return (
    <Popup onClose={busy ? () => {} : onClose} label="Update available">
      <h2>Update available</h2>
      <p className="popup__sub">
        {APP_NAME} {update.version} · you have {APP_VERSION}
      </p>
      {update.notes && <p className="popup__notes">{update.notes}</p>}

      {busy && (
        <div className="popup__progress">
          <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
            <i style={{ width: `${percent}%` }} />
          </div>
          <small>Downloading… {percent}%</small>
        </div>
      )}
      {state === 'needs-permission' && <p className="popup__hint">Allow EduClock to install apps, come back, then tap Update again.</p>}
      {state === 'installing' && <p className="popup__hint">Tap Install on the Android screen to finish.</p>}
      {state === 'failed' && (
        <p className="popup__hint">
          Download failed. Check your internet and try again, or{' '}
          <a href={update.url} target="_blank" rel="noreferrer noopener">
            download it in the browser
          </a>
          .
        </p>
      )}

      <button className="button" onClick={start} disabled={busy}>
        {busy ? 'Downloading…' : 'Update now'}
      </button>
      {!busy && (
        <button className="button button--plain" onClick={onClose}>
          Later
        </button>
      )}
    </Popup>
  )
}

export function NoticePopup({ notice, onClose }) {
  return (
    <Popup onClose={onClose} label={notice.title}>
      <h2>{notice.title}</h2>
      {notice.message && <p className="popup__notes">{notice.message}</p>}
      {notice.link && (
        <a className="button" href={notice.link} target="_blank" rel="noreferrer noopener" onClick={onClose}>
          {notice.linkLabel || 'Open'}
        </a>
      )}
      <button className={`button ${notice.link ? 'button--plain' : ''}`} onClick={onClose}>
        {notice.link ? 'Close' : 'OK'}
      </button>
    </Popup>
  )
}
