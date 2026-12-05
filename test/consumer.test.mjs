import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Index } from '../src/index.mjs';
import { DemoConsumer } from '../src/consumer.mjs';
import { canonicalize, verdictId } from '../src/records.mjs';

function buildIndex() {
  const v = { subject: '0xSubject', pricePool: '0xPool', verdict: 'SOUND', name: 'akta.navipal.eth', version: 1, codehash: 'aa', rulebookhash: 'bb', seq: 1, issuedBlock: 100, expiryBlock: 999999, stateHash: 'sh', evidenceHash: 'eh' };
  const id = verdictId(v);
  const source = {
    listPublishers: () => ['akta.navipal.eth'],
    getRecords: () => [
      { key: 'akta.version', value: '1', block: 90 },
      { key: 'akta.c.1.codehash', value: 'aa', block: 91 },
      { key: 'akta.c.1.rulebookhash', value: 'bb', block: 91 },
      { key: `akta.v.${id}`, value: canonicalize(v), block: 100 },
      { key: `akta.x.${id}`, value: canonicalize({ outcome: 'CONFIRMED', resolutionBlock: 7300, evidenceHash: 'ev', resolver: 'akta.navipal.eth' }), block: 7300 },
    ],
  };
  return { idx: new Index(source, () => true).harvest(), id };
}

function stubUniswap(calls) {
  return {
    quote: async (p) => { calls.push(['quote', p]); return { amountOut: '1' }; },
    swap: async (p) => { calls.push(['swap', p]); return { txHash: '0xtx' }; },
  };
}

test('consumer executes quote-then-swap only on ACCEPT', async () => {
  const { idx, id } = buildIndex();
  const calls = [];
  const consumer = new DemoConsumer({ index: idx, uniswap: stubUniswap(calls) });
  const r = await consumer.consider({ publisher: 'akta.navipal.eth', verdictId: id, stateHashNow: 'sh', readBlock: 200, swapParams: { tokenIn: 'A', tokenOut: 'B', amount: '1' } });
  assert.equal(r.decision, 'ACCEPT');
  assert.equal(r.acted, true);
  assert.deepEqual(calls.map((c) => c[0]), ['quote', 'swap']);
});

test('consumer refuses an UNPROVEN partition without even pricing (the midnight swap)', async () => {
  const { idx } = buildIndex();
  // v2 appears with a commitment but no resolved verdicts of its own.
  const v2 = { subject: '0xSubject', pricePool: '0xPool', verdict: 'SOUND', name: 'akta.navipal.eth', version: 2, codehash: 'cc', rulebookhash: 'bb', seq: 2, issuedBlock: 300, expiryBlock: 999999, stateHash: 'sh', evidenceHash: 'eh' };
  const id2 = verdictId(v2);
  idx.publishers.get('akta.navipal.eth').verdicts.set(id2, v2);
  idx.publishers.get('akta.navipal.eth').commitments.set('2', { codehash: 'cc', rulebookhash: 'bb' });
  const calls = [];
  const consumer = new DemoConsumer({ index: idx, uniswap: stubUniswap(calls) });
  const r = await consumer.consider({ publisher: 'akta.navipal.eth', verdictId: id2, stateHashNow: 'sh', readBlock: 400, swapParams: {} });
  assert.equal(r.decision, 'REFUSE');
  assert.equal(r.row, 5);
  assert.equal(r.acted, false);
  assert.equal(calls.length, 0);
});
