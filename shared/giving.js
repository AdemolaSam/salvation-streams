/**
 * The Give page's money details: bank accounts, the online giving link, funds and the
 * spending breakdown. Editors change them at /admin/giving; the Worker stores them as one
 * JSON value in the `settings` table, under the key `giving`.
 */

export const fundIcons = [
  ['Stethoscope', 'Medical'],
  ['Megaphone', 'Megaphone'],
  ['HeartHandshake', 'Helping hands'],
  ['Landmark', 'Building'],
  ['Globe', 'Globe'],
  ['BookOpen', 'Book'],
  ['Users', 'People'],
]

/** Repeatable groups. `max` is the most items an editor can add. */
export const givingLists = {
  accounts: {
    label: 'Bank accounts',
    singular: 'account',
    max: 6,
    fields: [
      { name: 'label', label: 'Name for this account', type: 'text', max: 60, help: 'For example “Naira account” or “US dollar account”.' },
      { name: 'bank', label: 'Bank', type: 'text', required: true, max: 80 },
      { name: 'account_name', label: 'Account name', type: 'text', required: true, max: 120 },
      { name: 'account_number', label: 'Account number', type: 'text', required: true, max: 40 },
      { name: 'details', label: 'Other details', type: 'textarea', max: 300, help: 'SWIFT code, sort code or bank address, for gifts from abroad.' },
    ],
  },
  funds: {
    label: 'Funds',
    singular: 'fund',
    max: 8,
    fields: [
      { name: 'label', label: 'Name', type: 'text', required: true, max: 40 },
      { name: 'icon', label: 'Icon', type: 'select', required: true, options: fundIcons },
      { name: 'description', label: 'Description', type: 'text', max: 120 },
    ],
  },
  breakdown: {
    label: 'Where the money goes',
    singular: 'line',
    max: 6,
    fields: [
      { name: 'label', label: 'Spent on', type: 'text', required: true, max: 60 },
      { name: 'percent', label: 'Percent', type: 'number', required: true, min: 0, maxValue: 100 },
      { name: 'description', label: 'Description', type: 'textarea', max: 200 },
    ],
  },
}

export const givingFields = [
  { name: 'online_url', label: 'Online giving link', type: 'url', max: 500, help: 'A Paystack, Flutterwave or PayPal payment page, for example. The “Give online” button only shows when this is filled in.' },
  { name: 'online_label', label: 'Button text', type: 'text', max: 40, help: 'Leave empty for “Give online”.' },
  { name: 'note', label: 'Note under the breakdown', type: 'textarea', max: 300, help: 'A short line about what recent gifts achieved. Leave empty to hide it.' },
]

/** Shown until an editor first saves the Giving section. */
export const givingDefaults = {
  accounts: [],
  online_url: '',
  online_label: '',
  funds: [
    { label: 'Medical Outreach', icon: 'Stethoscope', description: 'Providing essential healthcare to remote areas.' },
    { label: 'Crusade Fund', icon: 'Megaphone', description: 'Supporting global evangelism efforts.' },
    { label: 'Relief Fund', icon: 'HeartHandshake', description: 'Disaster response and emergency aid.' },
    { label: 'General Ministry', icon: 'Landmark', description: 'Where it’s needed most globally.' },
  ],
  breakdown: [
    { label: 'Direct Mission Work', percent: 85, description: 'Funding medical supplies, event logistics, and direct relief in communities.' },
    { label: 'Operations & Logistics', percent: 10, description: 'Ensuring safe transport, secure distribution, and local partner coordination.' },
    { label: 'Administration', percent: 5, description: 'Essential organizational upkeep and transparent financial reporting.' },
  ],
  note: 'Last year, our Medical Outreach Fund provided vital care to over 12,000 individuals in remote regions thanks to partners like you.',
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

/** Checks one field. Returns `[value, error]`; the value is ready to store. */
function checkField(field, raw) {
  if (field.type === 'number') {
    const text = typeof raw === 'number' ? String(raw) : typeof raw === 'string' ? raw.trim() : ''
    if (!text) return [null, field.required ? `${field.label} is required.` : null]
    const number = Number(text)
    if (!Number.isInteger(number) || number < field.min || number > field.maxValue) {
      return [null, `Enter a whole number from ${field.min} to ${field.maxValue}.`]
    }
    return [number, null]
  }
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!value) return ['', field.required ? `${field.label} is required.` : null]
  if (field.max && value.length > field.max) return [value, `Keep this under ${field.max} characters.`]
  if (field.type === 'select' && !field.options.some(([option]) => option === value)) return [value, 'Choose one of the options.']
  if (field.type === 'url' && !isHttpsUrl(value)) return [value, 'Enter a full link starting with https://']
  return [value, null]
}

/**
 * Returns `{ values, errors }`. `values` holds only known fields. `errors` maps a field's
 * path, such as `online_url` or `accounts.0.bank`, to a message an editor can act on.
 */
export function validateGiving(input) {
  const values = {}
  const errors = {}

  for (const field of givingFields) {
    const [value, error] = checkField(field, input?.[field.name])
    values[field.name] = value
    if (error) errors[field.name] = error
  }

  for (const [name, list] of Object.entries(givingLists)) {
    const items = Array.isArray(input?.[name]) ? input[name] : []
    if (items.length > list.max) errors[name] = `Add at most ${list.max}.`
    values[name] = items.slice(0, list.max).map((item, i) => {
      const clean = {}
      for (const field of list.fields) {
        const [value, error] = checkField(field, item?.[field.name])
        clean[field.name] = value
        if (error) errors[`${name}.${i}.${field.name}`] = error
      }
      return clean
    })
  }

  const total = values.breakdown.reduce((sum, line) => sum + (line.percent ?? 0), 0)
  if (values.breakdown.length && !errors.breakdown && total !== 100) {
    errors.breakdown = `The percentages add up to ${total}%. They need to add up to 100%.`
  }

  return { values, errors }
}
