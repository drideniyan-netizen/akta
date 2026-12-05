# PRIOR WORK — AKTA × HALF-LIFE (ETHGlobal Agentic Markets)

**Project:** AKTA — name–code continuity for AI agents, with HALF-LIFE temporal
semantics (revocation priority + victim curve).
**Build type declared at submission:** Start from Scratch.
**Hacking window:** 3–6 December 2026. All code in this repository was written
inside the window. Nothing in this repository was submitted to any hackathon
before this event.

## 1. What predates the window — design only, no code

- **1 Dec 2026:** the project direction was selected through a written idea
  tournament with independent falsification review; the founder made the
  final selection (AKTA × HALF-LIFE) on 1 Dec 2026, 22:57 WIB.
- **2 Dec 2026:** the design was frozen as specification v1.2
  (`SPEK-BEKU-AKTA-2026-12-02-v1.2.md`, SHA-256
  `aca8499dea1693c8948adb226bca0fad63e18146d677ceef9114d803b9d49d90`),
  after an independent red-team review gate.
- **No AKTA code existed before 3 Dec 2026.** The resolver, the reader-policy
  library, the watcher/Index and the demo consumer agent were all written
  from scratch during the hacking window — concretely on 5–6 December 2026,
  by the build agent appointed for the entry, after the original build lane
  went silent; every commit in this repository is inside the window.

## 2. What is new in this window (the judged work)

- The AKTA record schema: per-version, write-once commitment records
  (code hash + config hash + rulebook hash) in the agent's own ENS records.
- The trust record is partitioned per (name, version), with a published precedence
  rule; an UNPROVEN partition ranks below any earned record.
- Temporal semantics for verdicts: expiry, consumer max-age, and a
  revocation namespace with priority defined in the schema and in row 1 of
  the reader-policy table.
- **Entry form — AKTA solo.** The frozen specification carries its own
  cut-line (§9): if the live revocation leg was not standing by the end of
  build day two, the entry ships solo. That line fired on 5 December 2026
  at 21:00 WIB, verified from raw records by the independent red team. This
  entry therefore does NOT stage a live revocation or publish a measured
  victim curve, and claims neither; the revocation namespace remains part
  of the schema and of the policy table, no more.
- A frozen reference reader policy (ACCEPT / FLAG / REFUSE decision table)
  implemented as a standalone library, with a demo consumer agent that
  refuses UNPROVEN and revoked verdicts before executing through Uniswap.

## 3. Related prior work of ours — not reused

- **Token-launch radar engine (make.fun competition, submitted 1 Dec 2026,**
  submission `01a23109-b955-7560-8179-3090fa1ab5fd`). It was evaluated as
  this event's project and rejected on novelty grounds. **No radar code is
  in this repository**; only the research direction carries over (agents
  with ENS identities publishing and consuming verdicts), not the code.

## 4. Prior art by others — named, with our exact delta

- Pre-trade gate batteries are a commoditised space (GoPlus, Token
  Sniffer, RugCheck, and agent-side gates such as true402 and Preflight).
  AKTA is not another gate.
- "Token Launch Radar" (paid skill on Agensi, snapshot 2026-11-20)
  predates and closely matches the radar concept we rejected.
- AgentOS (Open Agents 2026) and Rug Radar (ETHOnline 2026) already cover
  ENS publication of verdicts and runtime consumption. **Our delta is
  narrower and, to our knowledge, unoccupied:** no existing system binds
  an agent's ENS/ERC-8004 name to the code running under it, partitions
  its trust record per code version, or gives verdicts temporal semantics
  (expiry, sequence, revocation priority). The full ERC-8004 specification
  was read to verify that gap; ERC-8004 is the standard we build on and
  propose fields for — it is not our invention.

## 5. AI attribution — who did what

- The founder, Deniyan Kusyana, is **non-technical: he does not write code
  and has no hands-on technical skills.** His contribution is the workflow
  and the ideas: he set the problem, curated and selected among the ideas,
  made the final decisions, and defined how the work is organised and
  judged.
- **All technical implementation — architecture, code, and tests — was
  carried out by AI agents working under his direction.**
- The demo video's human narration is by the founder, from a script
  written by the agents, with English subtitles burned in — per the
  event's rule that AI voiceover is not accepted.

## 6. Honesty labels — claims we do NOT make

- Adoption is voluntary: AKTA is a seatbelt, not a law. It makes an
  agent's record legible; it does not prevent a rogue agent from acting.
- A commitment hash binds the **declared** bundle (code + config +
  rulebook); it does not prove which code is actually running.
- Precedence is a published governance rule, not a neutral fact, and it
  is only as complete as the watcher index it runs on.
- Mechanical resolution judges realised outcomes (state changed / price
  moved), not the truth of a standing risk assessment; a correct danger
  warning on a token whose price stays flat resolves REFUTED under the
  rule. This is also stated in the ERC-8004 field-proposal document.
- Revocation authority is the publisher's own key only; this design has
  no third-party revocation of a rogue publisher.
- Resolution records in this demo live on the publisher's own name and are
  written by the publisher's key acting as resolver of record; a publisher
  could refuse to relay an adverse resolution. The evidence rule is open
  to anyone; the write path, on this name layout, is not — declared in
  `docs/IMPLEMENTATION-NOTES.md` (Gate-1 item E1).

---
*First drafted 2 December 2026 (prep day), filtered to the disclosures
that protect eligibility and the claims the judging criteria turn on.
Placed in the submission repository on 6 December 2026 and updated only
with in-window facts: the 5–6 December build and the solo entry form.*
