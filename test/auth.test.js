import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateKeyPair, SignJWT } from 'jose'
import { requireEditor, requireSameOrigin } from '../worker/auth.js'
import worker from '../worker/index.js'

const env = { ACCESS_TEAM_DOMAIN: 'https://team.cloudflareaccess.com', ACCESS_AUD: 'our-app' }
const { publicKey, privateKey } = await generateKeyPair('RS256')
const stranger = await generateKeyPair('RS256')

function sign({ aud = env.ACCESS_AUD, iss = env.ACCESS_TEAM_DOMAIN, exp = '1h', key = privateKey, claims = { email: 'a@b.org' } } = {}) {
  return new SignJWT(claims).setProtectedHeader({ alg: 'RS256' }).setIssuedAt().setIssuer(iss).setAudience(aud).setExpirationTime(exp).sign(key)
}
const request = (token, url = 'https://site.org/api/admin/me') =>
  new Request(url, { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} })
const rejects = (promise, status) => assert.rejects(promise, (e) => e.status === status)

test('accepts a valid Access token', async () => {
  assert.equal(await requireEditor(request(await sign()), env, publicKey), 'a@b.org')
})

test('rejects missing, forged, expired and misdirected tokens', async () => {
  await rejects(requireEditor(request(), env, publicKey), 401)
  await rejects(requireEditor(request('nonsense'), env, publicKey), 401)
  await rejects(requireEditor(request(await sign({ key: stranger.privateKey })), env, publicKey), 401)
  await rejects(requireEditor(request(await sign({ exp: 1 })), env, publicKey), 401)
  await rejects(requireEditor(request(await sign({ aud: 'other-app' })), env, publicKey), 401)
  await rejects(requireEditor(request(await sign({ iss: 'https://evil.example' })), env, publicKey), 401)
  await rejects(requireEditor(request(await sign({ claims: {} })), env, publicKey), 403)
})

test('refuses everyone when Access is not configured', async () => {
  await rejects(requireEditor(request(await sign()), { ACCESS_TEAM_DOMAIN: '', ACCESS_AUD: '' }, publicKey), 403)
})

test('the development sign-in works on localhost only', async () => {
  const dev = { ...env, DEV_AUTH_EMAIL: 'dev@localhost' }
  assert.equal(await requireEditor(request(null, 'http://localhost:8787/api/admin/me'), dev), 'dev@localhost')
  await rejects(requireEditor(request(null), dev, publicKey), 401)
})

test('every admin route needs a sign-in', async () => {
  for (const [method, path] of [['GET', 'events'], ['POST', 'events'], ['DELETE', 'events/1'], ['POST', 'images'], ['PUT', 'photos/give'], ['GET', 'nope']]) {
    const response = await worker.fetch(new Request(`https://site.org/api/admin/${path}`, { method }), env)
    assert.equal(response.status, 401, `${method} ${path}`)
  }
})

test('blocks writes from other origins', () => {
  const write = (origin, url = 'https://site.org/api/admin/events') =>
    requireSameOrigin(new Request(url, { method: 'POST', headers: origin ? { Origin: origin } : {} }))
  write('https://site.org')
  write('http://localhost:5173', 'http://localhost:8787/api/admin/events')
  for (const origin of ['https://evil.example', 'http://localhost:5173', 'null', null]) {
    assert.throws(() => write(origin), (e) => e.status === 403, String(origin))
  }
})
