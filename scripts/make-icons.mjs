// Builds every icon from Logo.png. Run `npm run icons` after changing the logo.
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import sharp from 'sharp'

// Cut off the near-white margin, and flatten that off-white to pure white.
const mark = await sharp('Logo.png').linear(1.02, 0).trim({ threshold: 12 }).png().toBuffer()

/** The logo centred on a square canvas, `scale` of its width. */
async function square(size, scale, background = '#ffffff') {
  const inner = Math.round(size * scale)
  const logo = await sharp(mark).resize(inner, inner, { fit: 'contain', background: '#ffffff' }).png().toBuffer()
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: logo }])
    .png()
    .toBuffer()
}

const clip = (buf, size, radius) =>
  sharp(buf)
    .composite([{ input: Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}"/></svg>`), blend: 'dest-in' }])
    .png()

mkdirSync('public', { recursive: true })
await sharp(await square(512, 0.82)).png().toFile('public/logo.png')
await clip(await square(96, 0.9), 96, 20).toFile('public/favicon.png')

const res = 'android/app/src/main/res'
if (existsSync(res)) {
  const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
  for (const [name, k] of Object.entries(densities)) {
    const dir = `${res}/mipmap-${name}`
    mkdirSync(dir, { recursive: true })
    const legacy = Math.round(48 * k)
    await clip(await square(legacy, 0.84), legacy, legacy * 0.2).toFile(`${dir}/ic_launcher.png`)
    await clip(await square(legacy, 0.74), legacy, legacy / 2).toFile(`${dir}/ic_launcher_round.png`)
    // Adaptive icon: keep the art inside the middle 66dp so no mask clips it.
    await sharp(await square(Math.round(108 * k), 0.56)).toFile(`${dir}/ic_launcher_foreground.png`)
  }
  // Template splash bitmaps are replaced by the system splash (see styles.xml).
  for (const dir of ['drawable', ...['land', 'port'].flatMap((o) => Object.keys(densities).map((d) => `drawable-${o}-${d}`))]) {
    rmSync(`${res}/${dir}/splash.png`, { force: true })
  }
}
console.log('icons written')
