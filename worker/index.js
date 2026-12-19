import { contentTypes } from '../shared/contentTypes.js'
import { settings } from '../shared/settings.js'
import { requireEditor, requireSameOrigin } from './auth.js'
import {
  deleteItem, getSetting, listItems, listPhotos, publicContent, resetPhoto, saveItem, savePhoto, saveSetting,
} from './content.js'
import { HttpError, json, readJson } from './http.js'
import { serveImage, uploadImage } from './images.js'

const ADMIN = '/api/admin/'

async function handleAdmin(request, env, path) {
  const editor = await requireEditor(request, env)
  requireSameOrigin(request)

  const [resource, id, ...extra] = path.split('/')
  const route = extra.length ? null : `${request.method} ${id === undefined ? 'list' : 'one'}`

  if (resource === 'me' && route === 'GET list') return json({ email: editor })
  if (resource === 'images' && route === 'POST list') {
    return json({ image_key: await uploadImage(request, env) }, { status: 201 })
  }

  if (Object.hasOwn(settings, resource)) {
    if (route === 'GET list') return json(await getSetting(env, resource))
    if (route === 'PUT list') return json(await saveSetting(env, resource, await readJson(request), editor))
  }

  if (resource === 'photos') {
    if (route === 'GET list') return json(await listPhotos(env))
    if (route === 'PUT one') return json(await savePhoto(env, id, await readJson(request), editor))
    if (route === 'DELETE one') {
      await resetPhoto(env, id)
      return new Response(null, { status: 204 })
    }
  }

  if (Object.hasOwn(contentTypes, resource)) {
    if (route === 'GET list') return json(await listItems(env, resource))
    if (route === 'POST list') return json(await saveItem(env, resource, await readJson(request), editor), { status: 201 })
    if (route === 'PUT one') return json(await saveItem(env, resource, await readJson(request), editor, id))
    if (route === 'DELETE one') {
      await deleteItem(env, resource, id)
      return new Response(null, { status: 204 })
    }
  }

  throw new HttpError(404, 'Not found.')
}

async function handle(request, env) {
  const { pathname } = new URL(request.url)
  if (pathname.startsWith(ADMIN)) return handleAdmin(request, env, pathname.slice(ADMIN.length))
  if (request.method === 'GET') {
    if (pathname === '/api/content') return json(await publicContent(env), { cache: 'public, max-age=60' })
    if (pathname.startsWith('/media/')) return serveImage(request, env, pathname.slice('/media/'.length))
  }
  throw new HttpError(404, 'Not found.')
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env)
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: error.message, fields: error.fields }, { status: error.status })
      }
      console.error(error)
      return json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
    }
  },
}
