import assert from 'node:assert/strict'
import test from 'node:test'
import { parseSolarTelemetry } from '../src/types/solar.ts'

const valid = {
  plantId: 'PLANT_001',
  generation: 12.45,
  voltage: 425.5,
  current: 25.4,
  timestamp: '2026-12-30T12:00:00Z',
}

test('accepts a complete telemetry reading including zero values', () => {
  assert.deepEqual(parseSolarTelemetry(JSON.stringify({ ...valid, current: 0 })), { ...valid, current: 0 })
})

test('rejects malformed JSON and invalid telemetry fields', () => {
  const invalid = [
    '{',
    'null',
    '[]',
    JSON.stringify({ ...valid, plantId: ' ' }),
    JSON.stringify({ ...valid, generation: -1 }),
    JSON.stringify({ ...valid, voltage: '425' }),
    JSON.stringify({ ...valid, current: null }),
    JSON.stringify({ ...valid, timestamp: 'not-a-date' }),
  ]
  for (const payload of invalid) assert.throws(() => parseSolarTelemetry(payload))
})
