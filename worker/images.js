import { IMAGE_KEY } from '../shared/contentTypes.js'
import { HttpError } from './http.js'

const MAX_BYTES = 5 * 1024 * 1024
const CONTENT_TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

/** Identifies an image by its first bytes, ignoring whatever type the client claimed. */
export function imageExtension(bytes) {
  const startsWith = (signature, offset = 0) => signature.every((byte, i) => bytes[offset + i] === byte)
  if (startsWith([0xff, 0xd8, 0xff])) return 'jpg'
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png'
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return 'webp'
  return null
}

export async function uploadImage(request, env) {
  const tooLarge = new HttpError(413, 'That photo is larger than 5 MB.')
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) throw tooLarge
  const buffer = await request.arrayBuffer()
  if (buffer.byteLength > MAX_BYTES) throw tooLarge

  const extension = imageExtension(new Uint8Array(buffer))
  if (!extension) throw new HttpError(415, 'Use a JPEG, PNG or WebP photo.')

  const key = `${crypto.randomUUID()}.${extension}`
  await env.MEDIA.put(key, buffer, { httpMetadata: { contentType: CONTENT_TYPES[extension] } })
  return key
}

export async function serveImage(request, env, key) {
  if (!IMAGE_KEY.test(key)) return new Response('Not found', { status: 404 })
  const object = await env.MEDIA.get(key, { onlyIf: request.headers })
  if (!object) return new Response('Not found', { status: 404 })

  // Keys are never reused, so a photo can be cached for good.
  const headers = {
    'Content-Type': CONTENT_TYPES[key.split('.').pop()],
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    ETag: object.httpEtag,
  }
  // R2 leaves out the body when the browser's copy is still current.
  if (!('body' in object) || !object.body) return new Response(null, { status: 304, headers })
  return new Response(object.body, { headers })
}

export async function requireImage(env, key) {
  if (!(await env.MEDIA.head(key))) {
    throw new HttpError(422, 'Please check the form.', { image_key: 'Upload the photo again.' })
  }
}

/** Runs after the database write. A leftover file is harmless, so failure is only logged. */
export async function deleteImage(env, key) {
  if (!key) return
  try {
    await env.MEDIA.delete(key)
  } catch (error) {
    console.error('Could not delete image', key, error)
  }
}
