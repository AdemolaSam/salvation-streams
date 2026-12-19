import assert from 'node:assert/strict'
import { test } from 'node:test'
import { givingDefaults, validateGiving } from '../shared/giving.js'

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
