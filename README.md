# AKTA

**AKTA — the public trust record for AI agents.**

AKTA is a public trust record for AI agents: independent verdicts bound to the
exact code version an agent runs, resolved by published precedence rules, and
revocable with an exposure window — recorded in ENS, readable by anyone.

An agent's reputation today attaches to its name. The code behind that name
can change overnight, and the reputation never notices. AKTA binds the record
to a versioned commitment — hashes of the agent's code, configuration and
rulebook, written once into the agent's own ENS records — partitions trust
per (name, version), and gives every verdict temporal semantics and a
mechanical resolution. A new version with no resolved verdicts of its own is
**UNPROVEN**, and UNPROVEN ranks strictly below any earned record, even a
bad one.

## What is in this repository

| Piece | Where | Spec |
|---|---|---|
| Record schema (commitments, verdicts, resolutions) | `src/records.mjs` | §1 |
| Canonical bundle hashing | `src/bundle.mjs` | §2 |
| Standing + precedence (Wilson lower bound) | `src/resolver.mjs` | §3.1, §6 |
| Reference reader policy — the frozen decision table | `src/policy.mjs` | §3.3 |
| The Index (watcher): first-seen canonical, recompute, disputes | `src/index.mjs` | §1.5 |
| Sepolia ENS reader (raw JSON-RPC, no SDK) | `src/chain.mjs` | — |
| Demo consumer agent (gate opens only on ACCEPT) | `src/consumer.mjs` | §7 |
| Uniswap Trading API client (quote → swap) | `src/uniswap.mjs` | §7 |
| Publisher rulebook with declared verdict polarity | `rulebook.json` | §1.4 |
| Staged demo subject token (Sepolia construction) | `contracts/DemoToken.sol` | §7 |
| Demo video narration script | `docs/VIDEO-SCRIPT.md` | §10 |
| ENS publication runbook (Sepolia) | `docs/ENS-PUBLISH-RUNBOOK.md` | — |
| Implementation declarations (E1/E2) | `docs/IMPLEMENTATION-NOTES.md` | Gate-1 |
| Prior work + prior art disclosure | `PRIOR-WORK.md` | §10 |
| Uniswap developer feedback | `FEEDBACK.md` | §10 |
| ERC-8004 field proposal | `ERC8004-PROPOSAL.md` | §10 |

The specification this implements is frozen: AKTA schema v1.2
(SHA-256 `aca8499dea1693c8948adb226bca0fad63e18146d677ceef9114d803b9d49d90`),
frozen 2 December 2026 after an independent red-team gate. Changes after a
freeze require a new schema version and a fresh review of the delta.

## Run the tests

```
node --test test/*.test.mjs     # 31 tests, no dependencies, Node >= 18
```

The suite exercises every row of the §3.3 table in order, the published
Keccak/namehash vectors, canonical bundle hashing, standing and precedence,
the Index's first-seen-canonical enforcement, and the headline demo
scenario end to end: a version swapped in at midnight is UNPROVEN, the
consumer's policy answers REFUSE, and no Uniswap quote is ever requested.

## Entry form

This is the **AKTA solo** entry. The frozen spec's own cut-line (§9) fired
on 5 December: the live revocation leg was not standing by the deadline, so
the entry ships without it. The revocation namespace remains defined in the
schema and row 1 of the reader-policy table; what is not claimed is a live
revocation staging or a measured victim curve.

## Honesty labels (binding, spec §9)

- Adoption is voluntary — a seatbelt, not a law.
- Enforcement is reputational, not preventive — a credit bureau, not a lock.
- A commitment proves a declaration plus the consistency of the delivered
  artifact against it — not the code actually running on the publisher's
  machine.
- Precedence is published, gameable and not neutral — and only as complete
  as the Index it runs on.
- The demo evidence is a construction, not a market observation: every
  agent, verdict and transaction in it is ours, on testnet.
- Resolutions in this demo are written on the publisher's own name by the
  publisher's key acting as resolver of record; a publisher could refuse
  to relay an adverse resolution. Declared in
  `docs/IMPLEMENTATION-NOTES.md` (Gate-1 item E1).
- There is no third-party revocation in v1; revocation authority is the
  publisher's own key only.

## Attribution

Conceived and directed by the founder (problem selection, decisions,
workflow). All technical implementation — architecture, code and tests —
was carried out by AI agents working under his direction, inside the
hacking window. See `PRIOR-WORK.md` §5.
