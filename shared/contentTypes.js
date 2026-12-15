/**
 * The editable content types. The Worker validates against these definitions and
 * the admin page builds its forms from them. Field names match the D1 columns, so
 * adding a field here also needs a migration.
 */
export const contentTypes = {
  events: {
    label: 'Events',
    singular: 'event',
    titleField: 'title',
    dateField: 'start_date',
    orderBy: 'start_date DESC',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 120 },
      { name: 'type', label: 'Activity type', type: 'select', required: true, options: ['Medical', 'Crusade', 'Relief', 'Discipleship'] },
      { name: 'start_date', label: 'Start date', type: 'date', required: true },
      { name: 'end_date', label: 'End date', type: 'date', help: 'Leave empty for a one-day event.' },
      { name: 'city', label: 'City', type: 'text', required: true, max: 80 },
      { name: 'country', label: 'Country', type: 'text', required: true, max: 80 },
      { name: 'description', label: 'Description', type: 'textarea', required: true, max: 1000 },
      { name: 'rsvp_url', label: 'RSVP link', type: 'url', max: 500, help: 'The RSVP button only shows when this is filled in.' },
    ],
  },
  sermons: {
    label: 'Sermons',
    singular: 'sermon',
    titleField: 'title',
    dateField: 'date',
    orderBy: 'date DESC',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 120 },
      { name: 'speaker', label: 'Speaker', type: 'text', required: true, max: 80 },
      { name: 'date', label: 'Date preached', type: 'date', required: true },
      { name: 'duration', label: 'Length', type: 'text', max: 10, help: 'For example 45:20.' },
      { name: 'topic', label: 'Topic', type: 'text', required: true, max: 40 },
      { name: 'description', label: 'Description', type: 'textarea', required: true, max: 1000 },
      { name: 'video_url', label: 'Video link', type: 'url', max: 500, help: 'A YouTube link, for example. Watch buttons only show when this is filled in.' },
      { name: 'featured', label: 'Feature this sermon', type: 'boolean', help: 'Shown large on the Home and Sermons pages. Replaces the current featured sermon.' },
    ],
  },
  testimonies: {
    label: 'Testimonies',
    singular: 'testimony',
    titleField: 'name',
    orderBy: 'created_at DESC, id',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 80 },
      { name: 'location', label: 'Location', type: 'text', required: true, max: 80 },
      { name: 'category', label: 'Category', type: 'select', required: true, options: ['Healing', 'Relief', 'Salvation', 'Education'] },
      { name: 'quote', label: 'Testimony', type: 'textarea', required: true, max: 600 },
      { name: 'video_url', label: 'Video link', type: 'url', max: 500, help: 'The play button only shows when this is filled in.' },
    ],
  },
}

export const IMAGE_KEY = /^[a-z0-9-]+\.(jpg|png|webp)$/

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Returns `{ values, errors }`. `values` holds only known columns, ready to bind.
 * `errors` maps a field name to a message an editor can act on.
 */
export function validateContent(typeName, input) {
  const values = {}
  const errors = {}

  for (const field of contentTypes[typeName].fields) {
    const raw = input?.[field.name]
    if (field.type === 'boolean') {
      values[field.name] = raw === true || raw === 1 ? 1 : 0
      continue
    }
    const value = typeof raw === 'string' ? raw.trim() : ''
    values[field.name] = value || null
    if (!value) {
      if (field.required) errors[field.name] = `${field.label} is required.`
    } else if (field.max && value.length > field.max) {
      errors[field.name] = `Keep this under ${field.max} characters.`
    } else if (field.type === 'select' && !field.options.includes(value)) {
      errors[field.name] = 'Choose one of the options.'
    } else if (field.type === 'date' && !isDate(value)) {
      errors[field.name] = 'Enter a valid date.'
    } else if (field.type === 'url' && !isHttpsUrl(value)) {
      errors[field.name] = 'Enter a full link starting with https://'
    }
  }

  if (values.end_date && values.start_date && !errors.end_date && values.end_date < values.start_date) {
    errors.end_date = 'The end date is before the start date.'
  }

  values.published = input?.published === true || input?.published === 1 ? 1 : 0
  values.image_key = input?.image_key || null
  if (values.image_key && !(typeof values.image_key === 'string' && IMAGE_KEY.test(values.image_key))) {
    errors.image_key = 'Upload the photo again.'
  } else if (values.published && !values.image_key) {
    errors.image_key = 'Add a photo before publishing.'
  }

  return { values, errors }
}
