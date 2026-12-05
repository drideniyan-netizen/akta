import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manifestOf, fieldHash } from '../src/bundle.mjs';
import { canonicalize, verdictId, stateHash } from '../src/records.mjs';

test('manifest lines are sorted, NUL-separated, one per file (spec §2)', () => {
  const m = manifestOf([
    { path: 'b.txt', content: 'B' },
    { path: 'a.txt', content: 'A' },
  ]);
  const lines = m.split('\n').filter(Boolean);
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('a.txt\0'));
  assert.ok(lines[1].startsWith('b.txt\0'));
});

test('field hash is deterministic and content-sensitive', () => {
  const a = fieldHash([{ path: 'x', content: 'one' }]);
  const b = fieldHash([{ path: 'x', content: 'one' }]);
  const c = fieldHash([{ path: 'x', content: 'two' }]);
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('canonicalize is key-order independent', () => {
  assert.equal(canonicalize({ b: 1, a: { d: 4, c: 3 } }), canonicalize({ a: { c: 3, d: 4 }, b: 1 }));
});

test('verdictId is the full SHA-256 of the canonical verdict (§1.2)', () => {
  const v = { subject: '0xS', pricePool: '0xP', verdict: 'DANGER', name: 'akta.navipal.eth', version: 1, codehash: 'aa', rulebookhash: 'bb', seq: 1, issuedBlock: 10, expiryBlock: 20, stateHash: 's', evidenceHash: 'e' };
  const id = verdictId(v);
  assert.match(id, /^[0-9a-f]{64}$/);
  assert.equal(id, verdictId({ ...v }));
  assert.notEqual(id, verdictId({ ...v, seq: 2 }));
});

test('stateHash sorts the authority set (§5)', () => {
  const a = stateHash({ authorities: ['0xB', '0xA'], mintAuthority: 'held', lpPresent: false });
  const b = stateHash({ authorities: ['0xA', '0xB'], mintAuthority: 'held', lpPresent: false });
  assert.equal(a, b);
});
