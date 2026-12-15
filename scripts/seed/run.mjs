/**
 * Loads the sample content into an empty database, and its photos into R2.
 *   npm run seed           local development copy
 *   npm run seed:remote    the live site
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contentTypes, validateContent } from '../../shared/contentTypes.js'
import * as content from './content.js'

const target = process.argv[2]
if (target !== '--local' && target !== '--remote') {
  console.error('Usage: node scripts/seed/run.mjs --local | --remote')
  process.exit(1)
}

const BUCKET = 'salvation-streams-media'
const wrangler = (...args) => execFileSync('npx', ['wrangler', ...args, target], { encoding: 'utf8' })
const types = Object.keys(contentTypes)

const counts = types.map((type) => `(SELECT COUNT(*) FROM ${type})`).join(' + ')
const [{ results }] = JSON.parse(wrangler('d1', 'execute', 'DB', '--json', '--command', `SELECT ${counts} AS total`))
if (results[0].total > 0) {
  console.error('The database already has content, so nothing was changed.')
  process.exit(1)
}

const quote = (value) => {
  if (value === null) return 'NULL'
  return typeof value === 'number' ? String(value) : `'${value.replaceAll("'", "''")}'`
}

const now = Date.now()
const statements = []
const images = []
for (const type of types) {
  for (const [i, item] of content[type].entries()) {
    const { values, errors } = validateContent(type, { ...item, published: true })
    if (Object.keys(errors).length) throw new Error(`${type}/${item.id}: ${JSON.stringify(errors)}`)
    // Newest first on the site, so step back a second each time to keep this order.
    const created = new Date(now - i * 1000).toISOString()
    const row = { id: item.id, ...values, created_at: created, updated_at: created, updated_by: 'seed' }
    statements.push(`INSERT INTO ${type} (${Object.keys(row).join(', ')}) VALUES (${Object.values(row).map(quote).join(', ')});`)
    images.push(values.image_key)
  }
}

for (const image of images) {
  const file = fileURLToPath(new URL(`images/${image}`, import.meta.url))
  wrangler('r2', 'object', 'put', `${BUCKET}/${image}`, '--file', file, '--content-type', 'image/jpeg')
  console.log('Uploaded', image)
}

const dir = mkdtempSync(join(tmpdir(), 'seed-'))
try {
  writeFileSync(join(dir, 'seed.sql'), statements.join('\n'))
  wrangler('d1', 'execute', 'DB', '--yes', '--file', join(dir, 'seed.sql'))
} finally {
  rmSync(dir, { recursive: true })
}
console.log(`Added ${statements.length} items.`)
