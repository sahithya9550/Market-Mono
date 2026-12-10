import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, classify, parsePrices, priceStats } from './engine.mjs';

test('financial evidence, mixed signals, and abstention', () => {
  assert.equal(classify('Company raises guidance').label, 'Positive');
  assert.equal(classify('Company cuts guidance').label, 'Negative');
  assert.equal(classify('Revenue grew, but demand weakened').label, 'Mixed');
  assert.equal(classify('Company did not raise guidance').label, 'Unclear');
  assert.equal(classify('Company schedules a meeting').label, 'Unclear');
  assert.equal(analyze(['Revenue grew!', 'REVENUE GREW', 'Board meets']).covered, 1);
  assert.equal(analyze(['Revenue grew!', 'REVENUE GREW', 'Board meets']).duplicates, 1);
});

test('historical risk uses sorted distinct valid trading dates', () => {
  const rows = parsePrices('Date,Close\n2026-01-03,90\n2026-01-01,100\n2026-01-02,120');
  assert.equal(priceStats(rows).drawdown, -25);
  assert.ok(Math.abs(priceStats(rows).change + 10) < 1e-10);
  assert.throws(() => parsePrices('Date,Close\n2026-02-30,50\n2026-03-02,100'), /valid/);
  assert.throws(() => parsePrices('Date,Close\n2026-01-01,100\n2026-01-01,110'), /unique/);
});
