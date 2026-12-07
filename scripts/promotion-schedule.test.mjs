import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { isDue } from './promotion-schedule.mjs';

test('Monday scheduled runs select only posts explicitly dated for that Monday', () => {
  const monday = '2026-12-14';
  const scheduled = { scheduled: true };
  assert.equal(isDue({ linkedin_promote: 'true', linkedin_promote_date: monday }, monday, scheduled), true);
  assert.equal(isDue({ linkedin_promote: 'true', linkedin_promote_date: '2026-12-07' }, monday, scheduled), false);
  assert.equal(isDue({ linkedin_promote: 'true', linkedin_promote_date: '2026-12-15' }, monday, scheduled), false);
  assert.equal(isDue({ linkedin_promote: 'true' }, monday, scheduled), false);
});

test('Tuesday scheduled runs preserve the due and undated queue', () => {
  const tuesday = '2026-12-15';
  const scheduled = { scheduled: true };
  assert.equal(isDue({ linkedin_promote: 'true', linkedin_promote_date: '2026-12-14' }, tuesday, scheduled), true);
  assert.equal(isDue({ linkedin_promote: 'true', linkedin_promote_date: '2026-12-16' }, tuesday, scheduled), false);
  assert.equal(isDue({ linkedin_promote: 'true' }, tuesday, scheduled), true);
});

test('manual runs preserve existing behavior even on Monday', () => {
  assert.equal(isDue({ linkedin_promote: 'true', linkedin_promote_date: '2026-12-07' }, '2026-12-14'), true);
  assert.equal(isDue({ linkedin_promote: 'true' }, '2026-12-14'), true);
});
