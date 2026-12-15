/** An error whose message is safe to show to the person using the site. */
export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export function json(body, { status = 200, cache = 'no-store' } = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' },
  })
}

export async function readJson(request) {
  try {
    return await request.json()
  } catch {
    throw new HttpError(400, 'The request was not valid JSON.')
  }
}
