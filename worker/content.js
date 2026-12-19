import { contentTypes, validateContent, IMAGE_KEY } from '../shared/contentTypes.js'
import { settings, validateSettings, withDefaults } from '../shared/settings.js'
import { imageSlots } from '../shared/imageSlots.js'
import { HttpError } from './http.js'
import { deleteImage, requireImage } from './images.js'

// Table and column names below come only from contentTypes, never from the request.

const now = () => new Date().toISOString()
const notFound = () => new HttpError(404, 'That item no longer exists.')

/** Everything the public site needs, without drafts or editor details. */
export async function publicContent(env) {
  const names = Object.keys(contentTypes)
  const results = await env.DB.batch([
    ...names.map((name) => {
      const { fields, orderBy } = contentTypes[name]
      const columns = ['id', 'image_key', ...fields.map((f) => f.name)].join(', ')
      return env.DB.prepare(`SELECT ${columns} FROM ${name} WHERE published = 1 ORDER BY ${orderBy}`)
    }),
    env.DB.prepare('SELECT slot, image_key, alt FROM site_images'),
    env.DB.prepare('SELECT key, value FROM settings'),
  ])

  const content = {}
  names.forEach((name, i) => {
    content[name] = results[i].results.map(({ image_key, ...item }) => ({ ...item, image: `/media/${image_key}` }))
  })
  content.photos = Object.fromEntries(
    results[names.length].results.map((p) => [p.slot, { src: `/media/${p.image_key}`, alt: p.alt }]),
  )
  const stored = Object.fromEntries(results[names.length + 1].results.map((row) => [row.key, JSON.parse(row.value)]))
  for (const name of Object.keys(settings)) content[name] = withDefaults(name, stored[name])
  return content
}

/** One setting for the admin page, with who last changed it. */
export async function getSetting(env, name) {
  const row = await env.DB.prepare('SELECT * FROM settings WHERE key = ?').bind(name).first()
  return {
    value: withDefaults(name, row && JSON.parse(row.value)),
    updated_at: row?.updated_at ?? null,
    updated_by: row?.updated_by ?? null,
  }
}

export async function saveSetting(env, name, input, editor) {
  const { values, errors } = validateSettings(name, input)
  if (Object.keys(errors).length) throw new HttpError(422, 'Please check the form.', errors)
  await env.DB.prepare(
    `INSERT INTO settings (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
  ).bind(name, JSON.stringify(values), now(), editor).run()
  return getSetting(env, name)
}

export async function listItems(env, type) {
  const { results } = await env.DB.prepare(`SELECT * FROM ${type} ORDER BY ${contentTypes[type].orderBy}`).all()
  return results
}

const getItem = (env, type, id) => env.DB.prepare(`SELECT * FROM ${type} WHERE id = ?`).bind(id).first()

/** Creates an item, or updates the one with this `id`. */
export async function saveItem(env, type, input, editor, id) {
  const existing = id ? await getItem(env, type, id) : null
  if (id && !existing) throw notFound()

  const { values, errors } = validateContent(type, input)
  if (Object.keys(errors).length) throw new HttpError(422, 'Please check the form.', errors)
  if (values.image_key && values.image_key !== existing?.image_key) await requireImage(env, values.image_key)

  const row = { ...values, updated_at: now(), updated_by: editor }
  const itemId = id ?? crypto.randomUUID()
  const statements = []
  // A draft must not take the place of the featured sermon visitors can see.
  if (values.featured && values.published) {
    statements.push(env.DB.prepare(`UPDATE ${type} SET featured = 0 WHERE featured = 1 AND id <> ?`).bind(itemId))
  }
  if (existing) {
    const assignments = Object.keys(row).map((column) => `${column} = ?`).join(', ')
    statements.push(env.DB.prepare(`UPDATE ${type} SET ${assignments} WHERE id = ?`).bind(...Object.values(row), itemId))
  } else {
    Object.assign(row, { id: itemId, created_at: row.updated_at })
    const columns = Object.keys(row)
    statements.push(
      env.DB.prepare(`INSERT INTO ${type} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
        .bind(...Object.values(row)),
    )
  }
  await env.DB.batch(statements)

  if (existing && existing.image_key !== values.image_key) await deleteImage(env, existing.image_key)
  return getItem(env, type, itemId)
}

export async function deleteItem(env, type, id) {
  const deleted = await env.DB.prepare(`DELETE FROM ${type} WHERE id = ? RETURNING image_key`).bind(id).first()
  if (!deleted) throw notFound()
  await deleteImage(env, deleted.image_key)
}

export async function listPhotos(env) {
  const { results } = await env.DB.prepare('SELECT * FROM site_images').all()
  return results
}

function requireSlot(slot) {
  if (!imageSlots.some((s) => s.id === slot)) throw new HttpError(404, 'There is no such photo on the site.')
}

const getPhoto = (env, slot) => env.DB.prepare('SELECT * FROM site_images WHERE slot = ?').bind(slot).first()

export async function savePhoto(env, slot, input, editor) {
  requireSlot(slot)
  const key = input?.image_key
  const alt = typeof input?.alt === 'string' ? input.alt.trim() : ''
  if (typeof key !== 'string' || !IMAGE_KEY.test(key)) {
    throw new HttpError(422, 'Please check the form.', { image_key: 'Upload the photo again.' })
  }
  if (alt.length > 200) throw new HttpError(422, 'Please check the form.', { alt: 'Keep this under 200 characters.' })

  const existing = await getPhoto(env, slot)
  if (key !== existing?.image_key) await requireImage(env, key)
  await env.DB.prepare(
    `INSERT INTO site_images (slot, image_key, alt, updated_at, updated_by) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (slot) DO UPDATE SET image_key = excluded.image_key, alt = excluded.alt,
       updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
  ).bind(slot, key, alt, now(), editor).run()

  if (existing && existing.image_key !== key) await deleteImage(env, existing.image_key)
  return getPhoto(env, slot)
}

export async function resetPhoto(env, slot) {
  requireSlot(slot)
  const deleted = await env.DB.prepare('DELETE FROM site_images WHERE slot = ? RETURNING image_key').bind(slot).first()
  await deleteImage(env, deleted?.image_key)
}
