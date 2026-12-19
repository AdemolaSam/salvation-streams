/**
 * Site-wide settings that editors change at /admin/<name>. The Worker stores each one as a
 * JSON value in the `settings` table, under its name, and the public site reads them from
 * /api/content. Until an editor first saves one, the site shows its `defaults`.
 */

export const icons = [
  ['Globe', 'Globe'],
  ['Users', 'People'],
  ['Clock', 'Clock'],
  ['Stethoscope', 'Medical'],
  ['Megaphone', 'Megaphone'],
  ['HeartHandshake', 'Helping hands'],
  ['Landmark', 'Building'],
  ['BookOpen', 'Book'],
]

const giving = {
  label: 'Giving',
  intro: 'Everything about money on the Give page. Check account numbers carefully: donors send money to exactly what you enter here.',
  fields: [
    { name: 'online_url', label: 'Online giving link', type: 'url', max: 500, help: 'A Paystack, Flutterwave or PayPal payment page, for example. The “Give online” button only shows when this is filled in.' },
    { name: 'online_label', label: 'Button text', type: 'text', max: 40, help: 'Leave empty for “Give online”.' },
    { name: 'note', label: 'Note under the breakdown', type: 'textarea', max: 300, help: 'A short line about what recent gifts achieved. Leave empty to hide it.' },
  ],
  lists: {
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
        { name: 'icon', label: 'Icon', type: 'select', required: true, options: icons },
        { name: 'description', label: 'Description', type: 'text', max: 120 },
      ],
    },
    breakdown: {
      label: 'Where the money goes',
      singular: 'line',
      max: 6,
      total: 'percent',
      fields: [
        { name: 'label', label: 'Spent on', type: 'text', required: true, max: 60 },
        { name: 'percent', label: 'Percent', type: 'number', required: true, min: 0, maxValue: 100 },
        { name: 'description', label: 'Description', type: 'textarea', max: 200 },
      ],
    },
  },
  /** The admin form, top to bottom. */
  layout: [
    { list: 'accounts', intro: 'Shown on the Give page with a copy button for each account number. With no accounts and no online link, the page asks donors to email you.' },
    { title: 'Online giving', fields: ['online_url', 'online_label'] },
    { list: 'funds', intro: 'Shown on the Home and Give pages. Donors are asked to put the fund’s name in their transfer description.' },
    { list: 'breakdown', intro: 'Shown beside the accounts on the Give page. The percentages must add up to 100%.' },
    { fields: ['note'] },
  ],
  defaults: {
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
  },
  check(values, errors) {
    const total = values.breakdown.reduce((sum, line) => sum + (line.percent ?? 0), 0)
    if (values.breakdown.length && !errors.breakdown && total !== 100) {
      errors.breakdown = `The percentages add up to ${total}%. They need to add up to 100%.`
    }
  },
}

const stats = {
  label: 'Stats',
  intro: 'The figures about the ministry’s reach on the Home and Activities pages.',
  fields: [
    { name: 'counters_note', label: 'Note under the counters', type: 'text', max: 120, help: 'For example “Updated October 2026”. Leave empty to hide it.' },
  ],
  lists: {
    highlights: {
      label: 'Home: lines under the headline',
      singular: 'line',
      max: 4,
      fields: [
        { name: 'label', label: 'Text', type: 'text', required: true, max: 40, help: 'For example “Active in 12+ Countries”.' },
        { name: 'icon', label: 'Icon', type: 'select', required: true, options: icons },
      ],
    },
    counters: {
      label: 'Home: impact counters',
      singular: 'counter',
      max: 8,
      fields: [
        { name: 'value', label: 'Number', type: 'number', required: true, min: 0, maxValue: 1000000000, help: 'Digits only, such as 500000. It counts up when visitors scroll to it.' },
        { name: 'suffix', label: 'After the number', type: 'text', max: 5, help: 'For example +' },
        { name: 'label', label: 'Label', type: 'text', required: true, max: 40 },
      ],
    },
    activities: {
      label: 'Activities page: figure for each activity',
      // One item per activity in src/data/siteContent.js, matched by id. Editors can't add or remove them.
      fixed: [
        ['medical-outreach', 'Medical Outreach'],
        ['crusade-rallies', 'Crusade Rallies'],
        ['relief-material', 'Relief Material Distribution'],
        ['discipleship', 'Discipleship & Impartation'],
      ],
      fields: [
        { name: 'value', label: 'Figure', type: 'text', max: 20, help: 'For example 50,000+. Leave empty to hide the figure.' },
        { name: 'label', label: 'Label', type: 'text', max: 40 },
      ],
    },
  },
  layout: [
    { list: 'highlights', intro: 'Shown below the main headline on the Home page.' },
    { list: 'counters', intro: 'The red numbers on the Home page. Four fit on one row.' },
    { fields: ['counters_note'] },
    { list: 'activities', intro: 'Shown beside each activity on the Activities page.' },
  ],
  defaults: {
    highlights: [
      { label: 'Active in 12+ Countries', icon: 'Globe' },
      { label: '500,000+ Lives Impacted', icon: 'Users' },
      { label: 'Since 2010', icon: 'Clock' },
    ],
    counters: [
      { value: 500000, suffix: '+', label: 'Souls Saved' },
      { value: 120, suffix: '+', label: 'Medical Outreaches' },
      { value: 25000, suffix: '+', label: 'Relief Packages' },
      { value: 12, suffix: '+', label: 'Nations Reached' },
    ],
    counters_note: 'Updated October 2026 — see our full impact report',
    activities: [
      { id: 'medical-outreach', value: '50,000+', label: 'Patients Treated' },
      { id: 'crusade-rallies', value: '2M+', label: 'Attendees Reached' },
      { id: 'relief-material', value: '25,000+', label: 'Relief Packages Delivered' },
      { id: 'discipleship', value: '8,000+', label: 'Disciples Trained' },
    ],
  },
}

export const settings = { giving, stats }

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
      return [null, `Enter a whole number from ${field.min} to ${field.maxValue.toLocaleString('en')}.`]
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

function checkItem(list, item, path, errors) {
  const clean = {}
  for (const field of list.fields) {
    const [value, error] = checkField(field, item?.[field.name])
    clean[field.name] = value
    if (error) errors[`${path}.${field.name}`] = error
  }
  return clean
}

/**
 * Returns `{ values, errors }` for the setting called `name`. `values` holds only known
 * fields. `errors` maps a field's path, such as `online_url` or `accounts.0.bank`, to a
 * message an editor can act on.
 */
export function validateSettings(name, input) {
  const definition = settings[name]
  const values = {}
  const errors = {}

  for (const field of definition.fields) {
    const [value, error] = checkField(field, input?.[field.name])
    values[field.name] = value
    if (error) errors[field.name] = error
  }

  for (const [listName, list] of Object.entries(definition.lists)) {
    const items = Array.isArray(input?.[listName]) ? input[listName] : []
    if (list.fixed) {
      values[listName] = list.fixed.map(([id], i) => ({
        id,
        ...checkItem(list, items.find((item) => item?.id === id), `${listName}.${i}`, errors),
      }))
      continue
    }
    if (items.length > list.max) errors[listName] = `Add at most ${list.max}.`
    values[listName] = items.slice(0, list.max).map((item, i) => checkItem(list, item, `${listName}.${i}`, errors))
  }

  definition.check?.(values, errors)
  return { values, errors }
}

/** A stored value with the defaults filled in for anything it lacks. */
export const withDefaults = (name, stored) => ({ ...settings[name].defaults, ...stored })
