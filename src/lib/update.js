import { Capacitor, registerPlugin } from '@capacitor/core'
import { APP_VERSION, NOTICE_URL, UPDATE_API } from '../config.js'

/** Native half lives in android/…/ApkUpdaterPlugin.java */
export const ApkUpdater = registerPlugin('ApkUpdater')

export const canUpdateInApp = Capacitor.getPlatform() === 'android'

const parts = (v) =>
  String(v)
    .replace(/^v/i, '')
    .split('.')
    .map((n) => parseInt(n, 10) || 0)

export function isNewer(candidate, current) {
  const a = parts(candidate)
  const b = parts(current)
  for (let i = 0; i < 3; i += 1) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0)
  }
  return false
}

async function getJson(url) {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

/** The newer release, or null when up to date. Throws if it cannot check. */
export async function findUpdate() {
  const release = await getJson(UPDATE_API)
  const apk = release.assets?.find((a) => a.name.toLowerCase().endsWith('.apk'))
  if (!apk || !isNewer(release.tag_name, APP_VERSION)) return null
  return {
    version: release.tag_name.replace(/^v/i, ''),
    notes: (release.body ?? '').trim(),
    url: apk.browser_download_url,
  }
}

const SEEN_KEY = 'educlock-notice-seen'

/** An announcement not yet dismissed on this device, or null. */
export async function findNotice() {
  try {
    const n = await getJson(NOTICE_URL)
    if (!n?.id || !n.title || localStorage.getItem(SEEN_KEY) === String(n.id)) return null
    // Only ever open web links from a remote file.
    return { ...n, link: /^https:\/\//.test(n.link ?? '') ? n.link : null }
  } catch {
    return null // no notice file, or offline
  }
}

export function markNoticeSeen(id) {
  localStorage.setItem(SEEN_KEY, String(id))
}
