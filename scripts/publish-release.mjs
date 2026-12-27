/* `npm run release`: build the APK for the version in package.json, commit it,
   and push the matching tag. GitHub then creates the release from that tag and
   installed apps offer the update. */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const tag = `v${version}`
const apk = `release/EduClock-${version}.apk`
const notes = `release/notes-${version}.md`

const git = (...args) => execFileSync('git', args, { stdio: 'inherit' })
const read = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const fail = (message) => {
  console.error(`\n${message}`)
  process.exit(1)
}

if (read('branch', '--show-current') !== 'main') fail('Switch to the main branch first.')
if (read('ls-remote', '--tags', 'origin', tag)) fail(`${tag} is already published. Raise "version" in package.json.`)
if (!existsSync(notes)) fail(`Write what changed in ${notes} first. Students see it in the update popup.`)

execFileSync(process.execPath, ['scripts/build-apk.mjs'], { stdio: 'inherit' })

git('add', '-A')
git('add', '-f', apk, notes)
if (read('status', '--porcelain', '--untracked-files=no')) git('commit', '-m', `Release EduClock ${version}`)
// the developer panel also writes to this repo, so take those changes first
git('pull', '--rebase', 'origin', 'main')
git('push', 'origin', 'main')
git('tag', tag)
git('push', 'origin', tag)
console.log(`\n${tag} pushed. The release appears on GitHub in about a minute.`)
