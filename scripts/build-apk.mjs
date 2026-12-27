// `npm run apk` — builds the signed release APK into release/.
import { execSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const fail = (msg) => {
  console.error(msg)
  process.exit(1)
}

const env = { ...process.env }
const jdks = join(homedir(), '.jdks')
if (!env.JAVA_HOME && existsSync(jdks)) {
  const jdk = readdirSync(jdks).find((d) => d.startsWith('jdk-21'))
  if (jdk) env.JAVA_HOME = join(jdks, jdk)
}
env.ANDROID_HOME ||= join(env.LOCALAPPDATA ?? '', 'Android', 'Sdk')

if (!env.JAVA_HOME) fail('JDK 21 not found. Set JAVA_HOME.')
if (!existsSync(env.ANDROID_HOME)) fail('Android SDK not found. Set ANDROID_HOME.')
if (!existsSync('android/keystore.properties')) {
  fail('android/keystore.properties is missing. Restore your backup of it and the .jks file.\nA new key would stop installed apps from updating.')
}

const run = (cmd, cwd = '.') => execSync(cmd, { cwd, env, stdio: 'inherit' })
run('npx vite build')
run('npx cap sync android')
run(process.platform === 'win32' ? '.\\gradlew.bat assembleRelease' : './gradlew assembleRelease', 'android')

const { version } = JSON.parse(readFileSync('package.json'))
mkdirSync('release', { recursive: true })
const out = `release/EduClock-${version}.apk`
copyFileSync('android/app/build/outputs/apk/release/app-release.apk', out)
console.log(`\nAPK ready: ${out}`)
