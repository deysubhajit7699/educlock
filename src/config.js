export const APP_NAME = 'EduClock'
export const APP_VERSION = __APP_VERSION__

/** Public GitHub repo whose releases carry new APKs. Change it here only. */
export const UPDATE_REPO = 'deysubhajit7699/educlock'

/** Latest release = newest version. VITE_UPDATE_API exists for local testing. */
export const UPDATE_API =
  import.meta.env.VITE_UPDATE_API ?? `https://api.github.com/repos/${UPDATE_REPO}/releases/latest`

/** What the developer publishes from the app: routine, teachers, holidays… */
export const CONTENT_URL =
  import.meta.env.VITE_CONTENT_URL ?? `https://raw.githubusercontent.com/${UPDATE_REPO}/main/data.json`

/** Used only to publish. Both overrides exist for local testing. */
export const GITHUB_API = import.meta.env.VITE_GITHUB_API ?? 'https://api.github.com'

/** Optional announcement popup: a notice.json file in the same repo. */
export const NOTICE_URL = `https://raw.githubusercontent.com/${UPDATE_REPO}/main/notice.json`
