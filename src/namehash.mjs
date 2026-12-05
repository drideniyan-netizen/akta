// ENS namehash (EIP-137) over the local Keccak-256.
import { keccak256, bytesToHex } from './keccak.mjs';

export function labelhash(label) {
  return keccak256(new TextEncoder().encode(label));
}

/** namehash('') is 32 zero bytes; labels fold right-to-left. Returns hex (no 0x). */
export function namehash(name) {
  let node = new Uint8Array(32);
  if (name) {
    const labels = name.split('.');
    for (let i = labels.length - 1; i >= 0; i--) {
      const buf = new Uint8Array(64);
      buf.set(node, 0);
      buf.set(labelhash(labels[i]), 32);
      node = keccak256(buf);
    }
  }
  return bytesToHex(node);
}
