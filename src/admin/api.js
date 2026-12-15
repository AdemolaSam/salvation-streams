/** An API failure with a message the editor can read. `fields` maps field name to message. */
export class ApiError extends Error {
  constructor(message, { fields, signedOut = false } = {}) {
    super(message)
    this.fields = fields
    this.signedOut = signedOut
  }
}

async function request(method, path, body) {
  const isFile = body instanceof Blob
  let response
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      // Cloudflare Access answers an expired session with a redirect to its login page,
      // or with a 401 when it sees this header. Neither should be followed here.
      redirect: 'manual',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        ...(body && { 'Content-Type': isFile ? body.type : 'application/json' }),
      },
      body: isFile || !body ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Could not reach the site. Check your connection and try again.')
  }

  if (response.type === 'opaqueredirect' || response.status === 401) {
    throw new ApiError('Your sign-in has expired.', { signedOut: true })
  }
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new ApiError(data?.error || 'Something went wrong. Please try again.', { fields: data?.fields })
  }
  return data
}

export const api = {
  get: (path) => request('GET', path),
  create: (path, body) => request('POST', path, body),
  update: (path, body) => request('PUT', path, body),
  remove: (path) => request('DELETE', path),
}
