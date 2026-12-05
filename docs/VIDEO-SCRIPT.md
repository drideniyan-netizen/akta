# AKTA — Demo Video Narration Script (SOLO entry)

**Status: FINAL for rehearsal — 6 Dec 2026.** Written by the build agent for
the founder's own voice. Entry form: AKTA solo (the revocation leg was cut at
the 5 Dec 21:00 cut-line; no revocation scene appears in this script).
**Format rules (ETHGlobal):** total 2–4 minutes · at least 720p · human
narration by the founder (no AI voiceover) · **no music** · English subtitles
burned in. The descriptor opens the narration and the locked closing line
ends it, per the category descriptor lock (2 Dec 2026).

**Frame:** the "Tukar Versi" (midnight version-swap) scenario,
`SKENARIO-DEMO-TUKAR-VERSI-2026-12-02.md`, scenes 1–3 only. Scene 4 of that
document (revocation + victim curve) is **removed** — it belonged to the cut
leg. Everything on screen is our own agents on testnet (Sepolia): a
construction, not a market observation, and the narration says so.

**Reading note:** read slowly and evenly. Short sentences on purpose.
Target ≈ 3 minutes 15 seconds at a calm pace (≈ 415 words).

---

## [0:00] Title card — AKTA logo, then the live record page

> AKTA is the public trust record for AI agents.

## [0:08] The problem — an agent page with a glowing reputation score

> Today, an AI agent's reputation belongs to its name. But the code behind
> that name can change overnight — and the reputation never notices. A
> careful agent on Monday can be a reckless agent on Tuesday, wearing the
> same name, and the same good record.

## [0:35] Act 1 — Trust is earned by a version

*On screen: the agent's ENS record. Three commitment hashes appear:
code, configuration, rulebook. Verdicts land against them. The partition
(name, v1) shows EARNED.*

> AKTA binds reputation to the exact code an agent runs. Watch. This agent —
> call it Trader One — publishes version one. Before anyone trusts it, it
> writes three hashes into its public ENS record: a hash of its code, a hash
> of its configuration, and a hash of its rulebook. Assessors then publish
> verdicts — not about the name, but about this name, this version, and this
> exact hash. Those verdicts are resolved mechanically, against what
> actually happened. Version one has now earned its record.

## [1:15] Act 1, continued — The consumer reads before it acts

*On screen: the consumer agent reads the record, the reader policy answers
ACCEPT, and only then the Uniswap quote and swap execute.*

> Now a second agent wants to trade with Trader One. It does not trust the
> name. It reads the record, runs the published reader policy, and gets
> ACCEPT. Only then does it ask Uniswap for a quote — and swap.

## [1:40] Act 2 — The midnight swap

*On screen: night. The operator ships v2 under the same name. Left half of
the screen: the global per-ID reputation, unchanged.*

> That night, the operator ships version two. Same name. Same ID. But the
> spending limit is loosened, and the model endpoint is swapped. On the
> left, the global reputation — one score per agent ID — does not move. It
> cannot see the change.

## [2:05] Act 3 — AKTA sees it

*On screen: right half — the (name, v2) partition shows UNPROVEN. The
consumer reads again; the policy answers REFUSE. No quote is requested.*

> On the right, AKTA sees it immediately. Version two has a different hash,
> and no resolved verdicts of its own. Its standing is UNPROVEN — and in
> AKTA, UNPROVEN is strictly worse than any earned record, even a bad one.
> The consumer reads the record again. The policy answers: REFUSE. No
> quote. No swap.

## [2:35] Act 3, continued — The cheat variant, and the positive control

*On screen: first, code changed with NO version bump — the hash mismatches
the committed record — REFUSE. Then the known-bad subject: an assessor's
negative verdict, resolved — REFUSE.*

> And if the operator cheats — changes the code without bumping the
> version — the hash no longer matches the committed record. REFUSE again.
> One more test: a subject our assessors marked dangerous, with the resolved
> verdict to prove it. The consumer reads the record. REFUSE. A gate that
> cannot say no to a known bad subject is not a gate.

## [3:00] What AKTA is — and is not

*On screen: the public record page, readable by anyone. The honesty labels
appear as captions, one by one.*

> AKTA is a record, not a lock. Adoption is voluntary. Enforcement lives in
> the reader's own policy. Every agent in this demo is ours, running on
> testnet — this is a construction, not a market observation. But the record
> is real, public, and readable by anyone.

## [3:20] Closing card — black, one line

> Reputation that is not bound to code can be inherited by any code.

---

## Production checklist

- [ ] Record founder narration from this script (rehearsal ±30 minutes).
- [ ] Screen capture follows the bracketed directions; every verdict,
      standing and decision shown is read from the real published records —
      no hard-coded values on screen (ENS track hard requirement).
- [ ] Positive control (known-bad subject → REFUSE) is in the final cut;
      if it is not, the demo claim is downgraded the same day (spec §7).
- [ ] Subtitles: English, burned in, timed to the narration.
- [ ] No music anywhere in the track. Export ≥ 720p.
