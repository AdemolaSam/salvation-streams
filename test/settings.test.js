import assert from 'node:assert/strict'
import { test } from 'node:test'
import { settings, validateSettings } from '../shared/settings.js'
import { activities } from '../src/data/siteContent.js'

const validateGiving = (input) => validateSettings('giving', input)
const givingDefaults = settings.giving.defaults

const account = { bank: 'Zenith Bank', account_name: 'Salvation Streams Outreach', account_number: '1234567890' }

test('accepts the defaults plus an account, and drops unknown fields', () => {
  const { values, errors } = validateGiving({ ...givingDefaults, accounts: [{ ...account, pin: 'x' }], extra: 1 })
  assert.deepEqual(errors, {})
  assert.deepEqual(values.accounts, [{ label: '', ...account, details: '' }])
  assert.ok(!('extra' in values))
})

test('reports missing account fields by position', () => {
  const { errors } = validateGiving({ accounts: [account, { bank: 'GTBank' }] })
  assert.deepEqual(Object.keys(errors), ['accounts.1.account_name', 'accounts.1.account_number'])
})

test('the breakdown must add up to 100%', () => {
  const line = (percent) => ({ label: 'Missions', percent })
  assert.ok(validateGiving({ breakdown: [line(80), line(10)] }).errors.breakdown)
  assert.deepEqual(validateGiving({ breakdown: [line('90'), line(10)] }).errors, {})
  assert.equal(validateGiving({ breakdown: [line('90'), line(10)] }).values.breakdown[0].percent, 90)
  assert.ok(validateGiving({ breakdown: [line(100.5)] }).errors['breakdown.0.percent'])
  assert.deepEqual(validateGiving({ breakdown: [] }).errors, {})
})

test('only accepts an https giving link and known icons', () => {
  for (const online_url of ['javascript:alert(1)', 'http://pay.example.com', 'paystack.com/pay/x']) {
    assert.ok(validateGiving({ online_url }).errors.online_url, online_url)
  }
  assert.deepEqual(validateGiving({ online_url: 'https://paystack.com/pay/x' }).errors, {})
  assert.ok(validateGiving({ funds: [{ label: 'Relief', icon: 'Bomb' }] }).errors['funds.0.icon'])
})

test('limits how many items a list can hold', () => {
  const { values, errors } = validateGiving({ accounts: Array(7).fill(account) })
  assert.ok(errors.accounts)
  assert.equal(values.accounts.length, 6)
})

test('the defaults pass their own checks', () => {
  for (const name of Object.keys(settings)) {
    assert.deepEqual(validateSettings(name, settings[name].defaults).errors, {}, name)
  }
})

test('stats keep one figure per activity, in order', () => {
  assert.deepEqual(settings.stats.lists.activities.fixed.map(([id]) => id), activities.map((a) => a.id))
  const { values, errors } = validateSettings('stats', {
    activities: [{ id: 'discipleship', value: '9,000+', label: 'Trained' }, { id: 'made-up', value: '1' }],
  })
  assert.deepEqual(errors, {})
  assert.deepEqual(values.activities.map((a) => a.id), activities.map((a) => a.id))
  assert.equal(values.activities[3].value, '9,000+')
  assert.equal(values.activities[0].value, '')
})

test('counters need a whole number', () => {
  const counter = (value) => ({ counters: [{ value, label: 'Souls Saved' }] })
  assert.equal(validateSettings('stats', counter('500000')).values.counters[0].value, 500000)
  for (const value of ['500,000', '-1', '1.5', '']) {
    assert.ok(validateSettings('stats', counter(value)).errors['counters.0.value'], value)
  }
})
