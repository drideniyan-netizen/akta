// AKTA record schema — frozen spec §1. Keys are ENS text-record keys on the
// publisher's name; structured values are JSON encoded in UTF-8.
import { createHash } from 'node:crypto';

export const keys = {
  versionPointer: 'akta.version',
  commitment: (v, field) => `akta.c.${v}.${field}`, // codehash|confighash|rulebookhash|artifact|issuedblock
  verdict: (verdictId) => `akta.v.${verdictId}`,
  revocation: (verdictId) => `akta.r.${verdictId}`,
  resolution: (verdictId) => `akta.x.${verdictId}`,
  counterResolution: (verdictId) => `akta.xd.${verdictId}`,
};

export const COMMITMENT_FIELDS = ['codehash', 'confighash', 'rulebookhash', 'artifact', 'issuedblock'];

/** Stable JSON: object keys sorted recursively. The one canonical encoding. */
export function canonicalize(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  const ks = Object.keys(value).sort();
  return `{${ks.map((k) => `${JSON.stringify(k)}:${canonicalize(value[k])}`).join(',')}}`;
}

export function sha256HexUtf8(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * verdictId (§1.2, F6): the full SHA-256 over the canonical verdict content.
 * The verdict object carries exactly: subject, pricePool, verdict, name,
 * version, codehash, rulebookhash, seq, issuedBlock, expiryBlock, stateHash,
 * evidenceHash.
 */
export function verdictId(verdict) {
  return sha256HexUtf8(canonicalize(verdict));
}

/** Sealed-state hash (§5): authority set, mint-authority status, LP presence.
 *  Price is NOT a sealed variable; total supply is outside the seal (F8). */
export function stateHash(sealedState) {
  return sha256HexUtf8(canonicalize({
    authorities: [...sealedState.authorities].sort(),
    mintAuthority: sealedState.mintAuthority, // 'held' | 'renounced'
    lpPresent: Boolean(sealedState.lpPresent),
  }));
}

export function encodeRecord(value) {
  return typeof value === 'string' ? value : canonicalize(value);
}

export function decodeRecord(text) {
  try { return JSON.parse(text); } catch { return text; }
}
