import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keccak256Hex } from '../src/keccak.mjs';
import { namehash, labelhash } from '../src/namehash.mjs';
import { bytesToHex } from '../src/keccak.mjs';

test('keccak256 of empty string matches the published vector', () => {
  assert.equal(keccak256Hex(''), 'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470');
});

test('keccak256 of "hello world" matches the published vector', () => {
  assert.equal(keccak256Hex('hello world'), '47173285a8d7341e5e972fc677286384f802f8ef42a5ec5f03bbfa254cb01fad');
});

test('namehash of empty name is 32 zero bytes', () => {
  assert.equal(namehash(''), '0'.repeat(64));
});

test('namehash of "eth" matches the EIP-137 example value', () => {
  assert.equal(namehash('eth'), '93cdeb708b7545dc668eb9280176169d1c33cfd8ed6f04690a0bcc88a93fc4ae');
});

test('labelhash is keccak256 of the label', () => {
  assert.equal(bytesToHex(labelhash('eth')), keccak256Hex('eth'));
});
