// Minimal Sepolia ENS reader over raw JSON-RPC (eth_call) — no SDK.
// Registry: ENS registry on Sepolia (chain 11155111).
// Reads: registry.resolver(node) -> resolver.text(node, key).
import { keccak256Hex } from './keccak.mjs';
import { namehash } from './namehash.mjs';

export const SEPOLIA_REGISTRY = '0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e';
export const SEPOLIA_CHAIN_ID = 11155111;

const selector = (sig) => keccak256Hex(sig).slice(0, 8);

function encodeCall(sig, argsHex) {
  return '0x' + selector(sig) + argsHex.join('');
}
const word = (hexNoPrefix) => hexNoPrefix.padStart(64, '0');

export class Rpc {
  constructor(url) { this.url = url; this.id = 0; }
  async call(method, params) {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++this.id, method, params }),
    });
    const json = await res.json();
    if (json.error) throw new Error(`${method}: ${json.error.message ?? JSON.stringify(json.error)}`);
    return json.result;
  }
  ethCall(to, data, block = 'latest') { return this.call('eth_call', [{ to, data }, block]); }
  blockNumber() { return this.call('eth_blockNumber', []).then((h) => parseInt(h, 16)); }
  getBalance(address) { return this.call('eth_getBalance', [address, 'latest']).then((h) => BigInt(h)); }
}

function decodeAddress(hex) {
  return '0x' + hex.replace(/^0x/, '').slice(-40);
}

function decodeString(hex) {
  const clean = hex.replace(/^0x/, '');
  const len = parseInt(clean.slice(64, 128), 16);
  const dataHex = clean.slice(128, 128 + len * 2);
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = parseInt(dataHex.slice(i * 2, i * 2 + 2), 16);
  return new TextDecoder().decode(bytes);
}

/** Read one ENS text record. Returns '' when unset. The registry defaults
 *  to the canonical Sepolia registry; pass another registry address to read
 *  a name living in a different registry (the F1 self-deployed registry —
 *  see docs/F1-SELF-REGISTRY-PACKAGE.md). The record semantics are the
 *  standard ones either way: registry.resolver(node), then text(node, key). */
export async function readTextRecord(rpc, name, key, registry = SEPOLIA_REGISTRY) {
  const node = namehash(name);
  const resolverHex = await rpc.ethCall(registry, encodeCall('resolver(bytes32)', [word(node)]));
  const resolver = decodeAddress(resolverHex);
  if (/^0x0{40}$/.test(resolver)) return '';
  // text(bytes32,string): args = node, then offset(0x40), length, data
  const keyBytes = new TextEncoder().encode(key);
  const keyData = [...keyBytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const keyPadded = keyData.padEnd(Math.ceil(keyData.length / 64) * 64 || 64, '0');
  const data = '0x' + selector('text(bytes32,string)') + word(node) + word('40') + word(keyBytes.length.toString(16)) + keyPadded;
  const out = await rpc.ethCall(resolver, data);
  if (!out || out === '0x') return '';
  return decodeString(out);
}

/** Read the full AKTA record set of one name (all keys the schema defines
 *  for the versions/verdicts discovered through the version pointer). */
export async function readAktaRecords(rpc, name, verdictIds = [], registry = SEPOLIA_REGISTRY) {
  const records = [];
  const push = async (key) => {
    const value = await readTextRecord(rpc, name, key, registry);
    if (value !== '') records.push({ key, value });
  };
  await push('akta.version');
  const version = records.length ? records[0].value : null;
  const top = version ? parseInt(version, 10) : 0;
  for (let v = 1; v <= top; v++) {
    for (const f of ['codehash', 'confighash', 'rulebookhash', 'artifact', 'issuedblock'])
      await push(`akta.c.${v}.${f}`);
  }
  for (const id of verdictIds) {
    await push(`akta.v.${id}`);
    await push(`akta.r.${id}`);
    await push(`akta.x.${id}`);
    await push(`akta.xd.${id}`);
  }
  return records;
}
