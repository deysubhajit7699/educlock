// `node scripts/dev-login-hash.mjs <10-digit phone> <code>` — prints new
// values for src/lib/devAuth.js. Nothing is saved.
import { pbkdf2Sync, randomBytes } from 'node:crypto'

const [phone = '', code = ''] = process.argv.slice(2)
if (!/^\d{10}$/.test(phone) || !/^\d+$/.test(code)) {
  console.error('Usage: node scripts/dev-login-hash.mjs <10-digit phone> <code>')
  process.exit(1)
}

const salt = randomBytes(16)
console.log(`const SALT = '${salt.toString('hex')}'`)
console.log(`const HASH = '${pbkdf2Sync(`${phone}:${code}`, salt, 300000, 32, 'sha256').toString('hex')}'`)
