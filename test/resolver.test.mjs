import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wilsonLowerBound, partitionStanding, precedence, verdictStatus } from '../src/resolver.mjs';
import { Index } from '../src/index.mjs';
import { canonicalize, verdictId } from '../src/records.mjs';

test('wilson lower bound: 0 of 0 is 0; more evidence at the same rate raises the bound', () => {
  assert.equal(wilsonLowerBound(0, 0), 0);
  assert.ok(wilsonLowerBound(50, 50) > wilsonLowerBound(5, 5));
  assert.ok(wilsonLowerBound(5, 5) > 0.5);
});

test('standing: no settled resolutions is UNPROVEN; one settled is EARNED (§3.1)', () => {
  const v = { version: 1 };
  assert.equal(partitionStanding([], 1).state, 'UNPROVEN');
  const s = partitionStanding([{ verdict: v, resolution: { outcome: 'CONFIRMED' }, disputed: false }], 1);
  assert.equal(s.state, 'EARNED'); assert.equal(s.n, 1); assert.equal(s.eligible, false); // n < 5 cannot win precedence
});

test('standing: DISPUTED and TAK-TERRESOLUSI never count as settled', () => {
  const v = { version: 1 };
  const s = partitionStanding([
    { verdict: v, resolution: { outcome: 'CONFIRMED' }, disputed: true },
    { verdict: v, resolution: { outcome: 'TAK-TERRESOLUSI' }, disputed: false },
  ], 1);
  assert.equal(s.state, 'UNPROVEN'); assert.equal(s.disputed, 1); assert.equal(s.unresolved, 1);
});

test('verdict status: revocation applies from its block; effective expiry caps at consumer max age (§3.2/§3.4)', () => {
  const v = { issuedBlock: 100, expiryBlock: 100000 };
  assert.equal(verdictStatus(v, null, 200, 7200), 'ACTIVE');
  assert.equal(verdictStatus(v, { revokedBlock: 150 }, 200, 7200), 'REVOKED');
  assert.equal(verdictStatus(v, { revokedBlock: 150 }, 149, 7200), 'ACTIVE');
  assert.equal(verdictStatus(v, null, 100 + 7200 + 1, 7200), 'EXPIRED');
});

test('precedence: eligible winner wins; ineligible field is NO_WINNER for all (§6)', () => {
  const strong = { id: 'a', standing: { eligible: true, wilson: 0.8, currency: 'CURRENT' }, commitmentIssuedBlock: 10 };
  const weak = { id: 'b', standing: { eligible: true, wilson: 0.3, currency: 'CURRENT' }, commitmentIssuedBlock: 10 };
  const out = precedence([strong, weak]);
  assert.equal(out.get('a'), 'WINNER'); assert.equal(out.get('b'), 'LOSER');
  const small = { id: 'c', standing: { eligible: false, wilson: 0.9, currency: 'CURRENT' }, commitmentIssuedBlock: 10 };
  const out2 = precedence([small, weak.id === 'b' ? { ...weak, standing: { eligible: false, wilson: 0.3, currency: 'CURRENT' } } : weak]);
  assert.equal(out2.get('c'), 'NO_WINNER');
});

test('Index: first-seen commitment value is canonical; a later differing value is a published violation (D6)', () => {
  const source = {
    listPublishers: () => ['akta.navipal.eth'],
    getRecords: () => [
      { key: 'akta.version', value: '1', block: 10 },
      { key: 'akta.c.1.codehash', value: 'aa', block: 11 },
      { key: 'akta.c.1.codehash', value: 'zz', block: 12 },
    ],
  };
  const idx = new Index(source, () => true).harvest();
  assert.equal(idx.violations.length, 1);
  assert.equal(idx.publishers.get('akta.navipal.eth').commitments.get('1').codehash, 'aa');
});

test('Index: a verdict plus its recomputed resolution yields partition standing', () => {
  const v = { subject: '0xS', pricePool: '0xP', verdict: 'DANGER', name: 'akta.navipal.eth', version: 1, codehash: 'aa', rulebookhash: 'bb', seq: 1, issuedBlock: 10, expiryBlock: 99999, stateHash: 's', evidenceHash: 'e' };
  const id = verdictId(v);
  const source = {
    listPublishers: () => ['akta.navipal.eth'],
    getRecords: () => [
      { key: 'akta.version', value: '1', block: 9 },
      { key: `akta.v.${id}`, value: canonicalize(v), block: 10 },
      { key: `akta.x.${id}`, value: canonicalize({ outcome: 'CONFIRMED', resolutionBlock: 7210, evidenceHash: 'ev', resolver: 'akta.navipal.eth' }), block: 7210 },
    ],
  };
  const idx = new Index(source, () => true).harvest();
  const standings = idx.standingOf('akta.navipal.eth');
  assert.equal(standings.get(1).state, 'EARNED');
  assert.equal(standings.get(1).n, 1);
});
