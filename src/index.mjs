// The Index (watcher) — frozen spec §1.5.
// Harvests AKTA records from a record source, enforces first-seen canonical
// commitments (§1.1, answering D6), recomputes resolution evidence through
// an injected verifier (§1.4), and serves standings + precedence to the
// resolver/policy layer.
// Honesty label (§1.5): precedence is only as complete as this index —
// unregistered or unharvested publishers do not compete, and every
// precedence output must say so.

import { keys, decodeRecord, verdictId } from './records.mjs';
import { partitionStanding, precedence, verdictStatus } from './resolver.mjs';

export class Index {
  /**
   * source: { listPublishers(): string[], getRecords(name): [{key, value, block}] }
   * Records must be returned in chain order; the FIRST value seen for a
   * per-version commitment key is canonical.
   * resolutionVerifier: (verdict, resolution, counter) -> boolean
   * (whether the resolution's evidence recomputes; a counter-resolution
   * whose evidence fails is void by law — §1.4, D3.)
   */
  constructor(source, resolutionVerifier) {
    this.source = source;
    this.resolutionVerifier = resolutionVerifier;
    this.publishers = new Map(); // name -> harvested store
    this.violations = [];        // published first-seen-canonical violations
  }

  harvest() {
    for (const name of this.source.listPublishers()) {
      const store = {
        versionPointer: null,
        commitments: new Map(),  // version -> {field: value, block}
        verdicts: new Map(),     // verdictId -> verdict object
        revocations: new Map(),
        resolutions: new Map(),
        counters: new Map(),
      };
      for (const rec of this.source.getRecords(name)) {
        const value = decodeRecord(rec.value);
        if (rec.key === keys.versionPointer) { store.versionPointer = value; continue; }
        let m;
        if ((m = rec.key.match(/^akta\.c\.(\d+)\.(\w+)$/))) {
          const [, v, field] = m;
          if (!store.commitments.has(v)) store.commitments.set(v, {});
          const slot = store.commitments.get(v);
          if (slot[field] === undefined) {
            slot[field] = value; slot[`${field}Block`] = rec.block;
          } else if (slot[field] !== value) {
            // §1.1/D6: a later, different value on a write-once key is a
            // published violation signal; the first-seen value stays canonical.
            this.violations.push({ name, key: rec.key, block: rec.block, canonical: slot[field], seen: value });
          }
          continue;
        }
        if ((m = rec.key.match(/^akta\.v\.([0-9a-f]{64})$/))) { store.verdicts.set(m[1], value); continue; }
        if ((m = rec.key.match(/^akta\.r\.([0-9a-f]{64})$/))) { store.revocations.set(m[1], value); continue; }
        if ((m = rec.key.match(/^akta\.x\.([0-9a-f]{64})$/))) { store.resolutions.set(m[1], { ...value, __recordBlock: rec.block }); continue; }
        if ((m = rec.key.match(/^akta\.xd\.([0-9a-f]{64})$/))) { store.counters.set(m[1], { ...value, __recordBlock: rec.block }); continue; }
      }
      this.publishers.set(name, store);
    }
    return this;
  }

  /** A verdict with its resolution state per §1.4 (dispute window 21,600 blocks). */
  resolutionState(store, id) {
    const resolution = store.resolutions.get(id) ?? null;
    const counter = store.counters.get(id) ?? null;
    if (!resolution) return { resolution: null, disputed: false };
    const verdict = store.verdicts.get(id);
    let disputed = false;
    if (counter && counter.__recordBlock - resolution.__recordBlock <= 21600) {
      // DISPUTED is born only when BOTH sides recompute and disagree (D3).
      const resOk = this.resolutionVerifier(verdict, resolution, null);
      const counterOk = this.resolutionVerifier(verdict, counter, resolution);
      if (resOk && counterOk && counter.outcome !== resolution.outcome) disputed = true;
    }
    return { resolution, disputed };
  }

  standingOf(name) {
    const store = this.publishers.get(name);
    if (!store) return null;
    const items = [];
    for (const [id, verdict] of store.verdicts) {
      const { resolution, disputed } = this.resolutionState(store, id);
      const verified = resolution
        ? (this.resolutionVerifier(verdict, resolution, null) ? resolution : null)
        : null;
      items.push({ verdict: { ...verdict, __id: id }, resolution: verified, disputed });
    }
    // Standing is per (name, version); group by the verdict's version.
    const byVersion = new Map();
    for (const item of items) {
      const v = item.verdict.version;
      if (!byVersion.has(v)) byVersion.set(v, []);
      byVersion.get(v).push(item);
    }
    const out = new Map();
    for (const [v, list] of byVersion) out.set(v, partitionStanding(list, store.versionPointer));
    return out;
  }

  /**
   * Precedence view over one subject at a readBlock, across all harvested
   * publishers. Only ACTIVE verdicts compete (§6 steps 1–2).
   * The output carries the §1.5 completeness label.
   */
  precedenceFor(subject, readBlock, consumerMaxAgeBlocks) {
    const colliding = [];
    for (const [name, store] of this.publishers) {
      const standings = this.standingOf(name);
      for (const [id, verdict] of store.verdicts) {
        if (verdict.subject !== subject) continue;
        const status = verdictStatus(verdict, store.revocations.get(id) ?? null, readBlock, consumerMaxAgeBlocks);
        if (status !== 'ACTIVE') continue;
        colliding.push({
          id, verdict,
          standing: standings.get(verdict.version),
          commitmentIssuedBlock: store.commitments.get(String(verdict.version))?.issuedblockBlock ?? 0,
        });
      }
    }
    return {
      outcomes: precedence(colliding),
      completeness: 'Precedence is only as complete as this index: it covers exactly the publishers harvested above; unregistered or unharvested publishers do not compete.',
      considered: colliding.map((c) => c.id),
    };
  }

  /** Recompute a verdictId from content (sanity: keys must equal content hash). */
  static checkVerdictKey(id, verdict) {
    return verdictId(verdict) === id;
  }
}
