// Standing, verdict status and precedence — frozen spec §3.1, §3.2, §6.
// The resolver is a pure function layer over records the Index harvested;
// it never talks to a chain itself.

/** Wilson score lower bound at 95% (z = 1.959964) — §6 step 3. */
export function wilsonLowerBound(confirmed, n, z = 1.959964) {
  if (n === 0) return 0;
  const p = confirmed / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const centre = p + z2 / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return (centre - margin) / denom;
}

export const OUTCOME = { CONFIRMED: 'CONFIRMED', REFUTED: 'REFUTED', UNRESOLVED: 'TAK-TERRESOLUSI' };

/**
 * Standing of one (name, version) partition — §3.1.
 * Input: the partition's verdicts with their settled resolutions attached
 * by the Index: [{verdict, resolution|null, disputed:boolean}].
 * A resolution counts as settled when it recomputed, is not DISPUTED and
 * is not TAK-TERRESOLUSI. UNPROVEN (n settled = 0) is strictly worse than
 * any EARNED standing, including a bad one.
 */
export function partitionStanding(partitionVerdicts, currentVersion) {
  let settled = 0, confirmed = 0, disputed = 0, unresolved = 0;
  for (const item of partitionVerdicts) {
    if (item.disputed) { disputed++; continue; }
    if (!item.resolution) continue;
    if (item.resolution.outcome === OUTCOME.UNRESOLVED) { unresolved++; continue; }
    settled++;
    if (item.resolution.outcome === OUTCOME.CONFIRMED) confirmed++;
  }
  const version = partitionVerdicts.length ? partitionVerdicts[0].verdict.version : null;
  return {
    state: settled === 0 ? 'UNPROVEN' : 'EARNED',
    n: settled,
    confirmed,
    disputed,
    unresolved,
    accuracy: settled ? confirmed / settled : 0,
    wilson: wilsonLowerBound(confirmed, settled),
    currency: version === currentVersion ? 'CURRENT' : 'SUPERSEDED',
    // §6 step 4: eligibility to WIN precedence.
    eligible: settled >= 5 && (settled + disputed === 0 || disputed / (settled + disputed) <= 0.5),
  };
}

/** Verdict status at a read block — §3.2 + §3.4 (effective expiry). */
export function verdictStatus(verdict, revocation, readBlock, consumerMaxAgeBlocks) {
  if (revocation && readBlock >= revocation.revokedBlock) return 'REVOKED';
  const effectiveExpiry = Math.min(verdict.expiryBlock, verdict.issuedBlock + consumerMaxAgeBlocks);
  if (readBlock > effectiveExpiry) return 'EXPIRED';
  return 'ACTIVE';
}

/**
 * Precedence among ACTIVE verdicts on one subject — §6.
 * Input: [{verdict, standing}] for the colliding ACTIVE verdicts (revoked
 * and expired verdicts never compete: §6 steps 1–2 are applied by the
 * caller through verdictStatus). Returns a Map verdictId-ish key ->
 * 'WINNER' | 'LOSER' | 'NO_WINNER' using the item's `id` field.
 * §6 step 5: if no colliding verdict is eligible to win, NONE loses and
 * none is accepted — the policy table turns that into FLAG for all.
 */
export function precedence(colliding) {
  const result = new Map();
  if (colliding.length <= 1) {
    for (const c of colliding) result.set(c.id, 'NO_COLLISION');
    return result;
  }
  const eligible = colliding.filter((c) => c.standing.eligible);
  if (eligible.length === 0) {
    for (const c of colliding) result.set(c.id, 'NO_WINNER');
    return result;
  }
  const ranked = [...eligible].sort((a, b) => {
    if (b.standing.wilson !== a.standing.wilson) return b.standing.wilson - a.standing.wilson;
    const cur = (s) => (s.currency === 'CURRENT' ? 1 : 0);
    if (cur(b.standing) !== cur(a.standing)) return cur(b.standing) - cur(a.standing);
    return (b.commitmentIssuedBlock ?? 0) - (a.commitmentIssuedBlock ?? 0);
  });
  const winner = ranked[0];
  for (const c of colliding) result.set(c.id, c === winner ? 'WINNER' : 'LOSER');
  return result;
}
