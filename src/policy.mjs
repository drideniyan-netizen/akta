// The reference reader policy — frozen spec §3.3, implemented exactly.
// First matching row decides. Every decision is evaluated at a readBlock
// (§3.4) and written to the decision log with its outcome.
// Enforcement remains the reader's choice (§9 label 2): this library
// answers; the consumer decides whether to honour the answer.

export const DECISION = { ACCEPT: 'ACCEPT', FLAG: 'FLAG', REFUSE: 'REFUSE' };

export class DecisionLog {
  constructor() { this.entries = []; }
  record(entry) { this.entries.push(entry); return entry; }
}

/**
 * Decide on one verdict.
 * ctx: {
 *   verdict,                 // §1.2 verdict object
 *   commitment,              // canonical §1.1 commitment for (verdict.name, verdict.version) or null
 *   revocation,              // §1.3 record or null
 *   standing,                // partitionStanding() of the publisher partition
 *   precedenceOutcome,       // 'WINNER'|'LOSER'|'NO_WINNER'|'NO_COLLISION'
 *   stateHashNow,            // sealed-state hash re-read at readBlock (§5), or null if not re-read
 *   readBlock,               // §3.4
 *   consumerMaxAgeBlocks,    // demo: 24h = 7200 blocks on a 12s chain
 *   log,                     // optional DecisionLog
 * }
 */
export function decide(ctx) {
  const {
    verdict, commitment, revocation, standing, precedenceOutcome,
    stateHashNow, readBlock, consumerMaxAgeBlocks, log,
  } = ctx;
  let decision, row;

  const effectiveExpiry = Math.min(verdict.expiryBlock, verdict.issuedBlock + consumerMaxAgeBlocks);

  if (revocation && readBlock >= revocation.revokedBlock) {
    decision = DECISION.REFUSE; row = 1;                       // §3.3 row 1 — REVOKED at readBlock
  } else if (readBlock > effectiveExpiry) {
    decision = DECISION.REFUSE; row = 2;                       // row 2 — EXPIRED (effective expiry)
  } else if (
    !commitment ||
    commitment.name !== verdict.name ||
    commitment.version !== verdict.version ||
    commitment.codehash !== verdict.codehash ||
    commitment.rulebookhash !== verdict.rulebookhash
  ) {
    decision = DECISION.REFUSE; row = 3;                       // row 3 — four-tuple mismatch vs canonical commitment
  } else if (readBlock - verdict.issuedBlock > consumerMaxAgeBlocks) {
    decision = DECISION.REFUSE; row = 4;                       // row 4 — older than the consumer max age
  } else if (standing.state === 'UNPROVEN') {
    decision = DECISION.REFUSE; row = 5;                       // row 5 — publisher partition UNPROVEN
  } else if (precedenceOutcome === 'LOSER') {
    decision = DECISION.REFUSE; row = 6;                       // row 6 — lost frozen precedence
  } else if (precedenceOutcome === 'NO_WINNER') {
    decision = DECISION.FLAG; row = 7;                         // row 7 — collision with no eligible winner
  } else if (stateHashNow !== null && stateHashNow !== undefined && stateHashNow !== verdict.stateHash) {
    decision = DECISION.REFUSE; row = 8;                       // row 8 — sealed state changed since the verdict
  } else if (standing.currency === 'SUPERSEDED') {
    decision = DECISION.FLAG; row = 9;                         // row 9 — earned but superseded version
  } else {
    decision = DECISION.ACCEPT; row = 10;                      // row 10 — EARNED + CURRENT + ACTIVE + all checks pass
  }

  const entry = { readBlock, verdictId: verdict.__id ?? null, decision, row };
  if (row === 8) entry.publishMismatchRecord = true;           // §3.3 row 8: publish a mismatch record
  if (log) log.record(entry);
  return entry;
}
