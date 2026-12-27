// A very short vibration on selections, like iPhone haptics. Can be switched
// off in Settings. Needs the VIBRATE permission in AndroidManifest.xml.
const KEY = 'educlock-haptics'

export const hapticsOn = () => localStorage.getItem(KEY) !== 'off'
export const setHaptics = (on) => localStorage.setItem(KEY, on ? 'on' : 'off')

export function haptic() {
  if (hapticsOn()) navigator.vibrate?.(8)
}
