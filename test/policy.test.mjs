import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide, DecisionLog } from '../src/policy.mjs';

const verdict = { subject: '0xSubject', pricePool: '0xPool', verdict: 'SOUND', name: 'akta.navipal.eth', version: 1, codehash: 'aa', rulebookhash: 'bb', seq: 1, issuedBlock: 100, expiryBlock: 100000, stateHash: 'sh', evidenceHash: 'eh', __id: 'v1' };
const commitment = { name: 'akta.navipal.eth', version: 1, codehash: 'aa', rulebookhash: 'bb' };
const earned = { state: 'EARNED', currency: 'CURRENT', n: 6, disputed: 0, unresolved: 0 };

const base = () => ({
  verdict, commitment, revocation: null,
  standing: earned, precedenceOutcome: 'NO_COLLISION',
  stateHashNow: 'sh', readBlock: 200, consumerMaxAgeBlocks: 7200,
});

test('row 10: clean EARNED + CURRENT + ACTIVE verdict is ACCEPT', () => {
  const r = decide(base());
  assert.equal(r.decision, 'ACCEPT'); assert.equal(r.row, 10); assert.equal(r.readBlock, 200);
});

test('row 1: REVOKED at readBlock is REFUSE, ahead of every other row', () => {
  const ctx = base(); ctx.revocation = { revokedBlock: 150 };
  ctx.standing = { state: 'UNPROVEN', currency: 'SUPERSEDED' };
  const r = decide(ctx);
  assert.equal(r.decision, 'REFUSE'); assert.equal(r.row, 1);
});

test('row 1 does not fire before the revocation block (§3.4)', () => {
  const ctx = base(); ctx.revocation = { revokedBlock: 250 };
  const r = decide(ctx);
  assert.equal(r.decision, 'ACCEPT');
});

test('row 2: past effective expiry is REFUSE', () => {
  const ctx = base(); ctx.verdict = { ...verdict, expiryBlock: 150 };
  const r = decide(ctx);
  assert.equal(r.decision, 'REFUSE'); assert.equal(r.row, 2);
});

test('row 3: four-tuple mismatch against the canonical commitment is REFUSE', () => {
  const ctx = base(); ctx.commitment = { ...commitment, codehash: 'zz' };
  const r = decide(ctx);
  assert.equal(r.decision, 'REFUSE'); assert.equal(r.row, 3);
});

test('row 3: a missing commitment record is REFUSE', () => {
  const ctx = base(); ctx.commitment = null;
  const r = decide(ctx);
  assert.equal(r.decision, 'REFUSE'); assert.equal(r.row, 3);
});

// NOTE (also in docs/IMPLEMENTATION-NOTES.md): row 4 (age beyond the
// consumer max age) is shadowed by row 2 whenever §3.4's effective expiry
// — min(expiryBlock, issuedBlock + maxAge) — applies: any readBlock past
// issuedBlock + maxAge is already past the effective expiry. Both rows are
// implemented in spec order; row 4 is kept for exactness.

test('row 5: UNPROVEN publisher partition is REFUSE (strictly worse than any earned)', () => {
  const ctx = base(); ctx.standing = { state: 'UNPROVEN', currency: 'CURRENT', n: 0, disputed: 0, unresolved: 0 };
  const r = decide(ctx);
  assert.equal(r.decision, 'REFUSE'); assert.equal(r.row, 5);
});

test('row 6: losing frozen precedence is REFUSE', () => {
  const ctx = base(); ctx.precedenceOutcome = 'LOSER';
  const r = decide(ctx);
  assert.equal(r.decision, 'REFUSE'); assert.equal(r.row, 6);
});

test('row 7: collision with no eligible winner is FLAG for everyone (§6 step 5)', () => {
  const ctx = base(); ctx.precedenceOutcome = 'NO_WINNER';
  const r = decide(ctx);
  assert.equal(r.decision, 'FLAG'); assert.equal(r.row, 7);
});

test('row 8: sealed-state mismatch at readBlock is REFUSE and publishes a mismatch record', () => {
  const ctx = base(); ctx.stateHashNow = 'changed';
  const r = decide(ctx);
  assert.equal(r.decision, 'REFUSE'); assert.equal(r.row, 8); assert.equal(r.publishMismatchRecord, true);
});

test('row 9: earned but SUPERSEDED version is FLAG', () => {
  const ctx = base(); ctx.standing = { ...earned, currency: 'SUPERSEDED' };
  const r = decide(ctx);
  assert.equal(r.decision, 'FLAG'); assert.equal(r.row, 9);
});

test('every decision lands in the decision log with its readBlock (§3.4)', () => {
  const log = new DecisionLog();
  const ctx = base(); ctx.log = log;
  decide(ctx);
  assert.equal(log.entries.length, 1);
  assert.equal(log.entries[0].readBlock, 200);
  assert.equal(log.entries[0].verdictId, 'v1');
});
