// The demo consumer agent — frozen spec §7.
// It reads AKTA only through the §3.3 table (via the Index + policy), and
// its Uniswap execution gate opens ONLY on ACCEPT: quote first, swap
// second. On FLAG it escalates to its principal and does not act; on
// REFUSE it does not even price the trade — a refusal costs nothing and
// leaves no half-executed state.

import { decide, DECISION } from './policy.mjs';

export class DemoConsumer {
  /**
   * index: a harvested Index; uniswap: UniswapTradingApi (or a stub);
   * consumerMaxAgeBlocks: demo 7200 (24h on a 12s chain).
   */
  constructor({ index, uniswap, consumerMaxAgeBlocks = 7200, log = null }) {
    this.index = index;
    this.uniswap = uniswap;
    this.consumerMaxAgeBlocks = consumerMaxAgeBlocks;
    this.log = log;
  }

  /**
   * Evaluate one publisher's verdict about a subject at readBlock, and act
   * on the policy's answer. swapParams are passed to quote/swap untouched
   * and are only used when the decision is ACCEPT.
   */
  async consider({ publisher, verdictId, stateHashNow, readBlock, swapParams }) {
    const store = this.index.publishers.get(publisher);
    if (!store) return { decision: DECISION.REFUSE, row: 3, reason: 'publisher not in index' };
    const verdict = store.verdicts.get(verdictId);
    if (!verdict) return { decision: DECISION.REFUSE, row: 3, reason: 'verdict not in index' };

    const commitmentRaw = store.commitments.get(String(verdict.version)) ?? {};
    const commitment = {
      name: publisher, version: verdict.version,
      codehash: commitmentRaw.codehash, rulebookhash: commitmentRaw.rulebookhash,
    };
    const standings = this.index.standingOf(publisher);
    const standing = standings.get(verdict.version);
    const prec = this.index.precedenceFor(verdict.subject, readBlock, this.consumerMaxAgeBlocks);
    const precedenceOutcome = prec.outcomes.get(verdictId) ?? 'NO_COLLISION';

    const entry = decide({
      verdict: { ...verdict, __id: verdictId },
      commitment,
      revocation: store.revocations.get(verdictId) ?? null,
      standing, precedenceOutcome, stateHashNow, readBlock,
      consumerMaxAgeBlocks: this.consumerMaxAgeBlocks, log: this.log,
    });

    if (entry.decision !== DECISION.ACCEPT) return { ...entry, acted: false };

    const quote = await this.uniswap.quote(swapParams);
    const swap = await this.uniswap.swap({ ...swapParams, quote });
    return { ...entry, acted: true, quote, swap };
  }
}
