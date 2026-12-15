import { createRemoteJWKSet, jwtVerify } from 'jose'
import { HttpError } from './http.js'

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1'])
const keySets = new Map()

function accessKeys(teamDomain) {
  if (!keySets.has(teamDomain)) {
    keySets.set(teamDomain, createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`)))
  }
  return keySets.get(teamDomain)
}

/**
 * Returns the signed-in editor's email, or throws. Cloudflare Access already guards
 * the admin paths; checking its token here as well means a missing or misconfigured
 * Access rule locks the API instead of opening it.
 */
export async function requireEditor(request, env, keys) {
  if (env.DEV_AUTH_EMAIL && LOCAL_HOSTS.has(new URL(request.url).hostname)) {
    return env.DEV_AUTH_EMAIL
  }
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    throw new HttpError(403, 'Admin sign-in is not set up yet.')
  }

  const token = request.headers.get('Cf-Access-Jwt-Assertion')
  if (!token) throw new HttpError(401, 'Please sign in.')

  let payload
  try {
    ;({ payload } = await jwtVerify(token, keys ?? accessKeys(env.ACCESS_TEAM_DOMAIN), {
      issuer: env.ACCESS_TEAM_DOMAIN,
      audience: env.ACCESS_AUD,
    }))
  } catch {
    throw new HttpError(401, 'Please sign in again.')
  }
  if (!payload.email) throw new HttpError(403, 'This sign-in has no email address.')
  return payload.email
}

/** Blocks writes that another website tries to make with an editor's session. */
export function requireSameOrigin(request) {
  if (request.method === 'GET' || request.method === 'HEAD') return
  const origin = request.headers.get('Origin')
  const target = new URL(request.url)
  if (origin === target.origin) return
  // In development the page is on Vite's port and the API is on wrangler's.
  if (origin && LOCAL_HOSTS.has(target.hostname) && LOCAL_HOSTS.has(new URL(origin).hostname)) return
  throw new HttpError(403, 'This request came from another site.')
}
