import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateContent } from '../shared/contentTypes.js'
import { imageExtension } from '../worker/images.js'

const event = {
  title: 'Camp', type: 'Medical', start_date: '2027-01-10', city: 'Lagos', country: 'Nigeria',
  description: 'Free checkups.', image_key: 'abc-1.jpg', published: true,
}

test('accepts a valid event and drops unknown fields', () => {
  const { values, errors } = validateContent('events', { ...event, updated_by: 'x', id: 'y' })
  assert.deepEqual(errors, {})
  assert.equal(values.published, 1)
  assert.equal(values.rsvp_url, null)
  assert.ok(!('updated_by' in values) && !('id' in values))
})

test('reports missing required fields', () => {
  assert.deepEqual(Object.keys(validateContent('testimonies', {}).errors), ['name', 'location', 'category', 'quote'])
  assert.ok(validateContent('events', null).errors.title)
})

test('only accepts https links', () => {
  for (const rsvp_url of ['javascript:alert(1)', 'http://example.com', 'example.com', 'data:text/html,x']) {
    assert.ok(validateContent('events', { ...event, rsvp_url }).errors.rsvp_url, rsvp_url)
  }
  assert.deepEqual(validateContent('events', { ...event, rsvp_url: 'https://example.com/a' }).errors, {})
})

test('rejects impossible and reversed dates', () => {
  assert.ok(validateContent('events', { ...event, start_date: '2027-02-30' }).errors.start_date)
  assert.ok(validateContent('events', { ...event, end_date: '2027-01-09' }).errors.end_date)
})

test('rejects options outside the list and over-long text', () => {
  assert.ok(validateContent('events', { ...event, type: 'Party' }).errors.type)
  assert.ok(validateContent('events', { ...event, title: 'x'.repeat(121) }).errors.title)
})

test('needs a photo to publish but not to save a draft', () => {
  assert.ok(validateContent('events', { ...event, image_key: null }).errors.image_key)
  assert.deepEqual(validateContent('events', { ...event, image_key: null, published: false }).errors, {})
  assert.ok(validateContent('events', { ...event, image_key: '../secret.jpg' }).errors.image_key)
})

test('identifies images by their bytes', () => {
  assert.equal(imageExtension(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'jpg')
  assert.equal(imageExtension(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'png')
  assert.equal(imageExtension(new TextEncoder().encode('RIFF1234WEBPVP8 ')), 'webp')
  assert.equal(imageExtension(new TextEncoder().encode('RIFF1234WAVEfmt ')), null)
  assert.equal(imageExtension(new TextEncoder().encode('<svg onload="x">')), null)
  assert.equal(imageExtension(new Uint8Array()), null)
})
