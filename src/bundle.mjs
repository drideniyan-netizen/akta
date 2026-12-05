// Canonical bundle hashing — frozen spec §2 (answers Gate-1 finding D7).
// For a field's named file set, the manifest is the lexicographically sorted
// list of lines `path \0 SHA-256(content) \n` (UTF-8); the field hash is the
// SHA-256 of that manifest. A git commit hash (SHA-1) only NAMES the tree;
// every AKTA hash is a SHA-256 over a manifest, recomputable by anyone from
// the named commit (Gate-2 test iii).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export function sha256Hex(data) {
  return createHash('sha256').update(data).digest('hex');
}

/** Manifest string for an explicit list of {path, content} entries. */
export function manifestOf(entries) {
  const sorted = [...entries].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return sorted.map((e) => `${e.path}\0${sha256Hex(e.content)}\n`).join('');
}

export function fieldHash(entries) {
  return sha256Hex(new TextEncoder().encode(manifestOf(entries)));
}

/** Read a file set (paths relative to root) and hash it as one field. */
export function fieldHashFromDisk(root, relPaths) {
  return fieldHash(relPaths.map((p) => ({ path: p, content: readFileSync(join(root, p)) })));
}

/** All files under root (excluding .git), as repo-relative POSIX paths. */
export function listTree(root) {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === '.git') continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else out.push(relative(root, full).split('\\').join('/'));
    }
  };
  walk(root);
  return out.sort();
}

/** Whole-tree bundle hash (the §2 canonical bundle of a named commit). */
export function bundleHashFromDisk(root) {
  return fieldHashFromDisk(root, listTree(root));
}
