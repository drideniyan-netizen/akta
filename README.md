# AKTA

**AKTA — the public trust record for AI agents.**

AKTA is a public trust record for AI agents: independent verdicts bound to the
exact code version an agent runs, resolved by published precedence rules —
recorded in ENS, readable by anyone.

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
| Dedicated ENSv2 resolver for the demo name | `contracts/AktaV2Resolver.sol` | — |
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

## Live on Sepolia — the ENSv2 record (verify it yourself)

The demo record is published on the canonical ENSv2 deployment on Sepolia
and can be read back from the registry root with no permission:

- **navipal.eth** — registered in the ENSv2 ETHRegistry
  (`0xd4ebcbbdf463c9c45784603db0ddd499bc44a8b4`) via the ENSv2 ETHRegistrar,
  tx `0xceeaf0e9222f1f331214605dbab0f4ff4207c04f4cef94ce07efcd5ce515d6d1`
  (block 12281409).
- **akta.navipal.eth** — registered in navipal.eth's own ENSv2
  PermissionedRegistry subregistry
  (`0x969DcD922526Ea309a04B0313dD9f0955A0C763c`, tx
  `0x56cdfc474d3863c1b9d507650352cd2446e64052421ac64c11d71ea52fd848b6`,
  block 12281411).
- **Records** are served by `AktaV2Resolver`
  (`0xaBe0b328735C9482fcB9206DeA80b24505f07fE0`) — call
  `text(namehash("akta.navipal.eth"), key)` for `akta.version`,
  `akta.c.1.codehash`, `akta.c.1.confighash`, `akta.c.1.rulebookhash`,
  `akta.c.1.artifact`, `akta.c.1.issuedblock` and the verdict
  record `akta.v.c047a9a652807df96acefb801ac792dae92d6ddd447fd9efbf7c222c3ab14d21`.
  The verdict record was confirmed at block **12281441**; its resolution
  (`akta.x…`) is staged, due at block **12288639** (±7 Dec 16:21 WIB) —
  it is ISSUED, not resolved.
- **Demo subject:** `DemoToken`
  (`0xf1bb474F2Fcf571A23b6C237425cE90F9594e955`); its ownership was
  transferred to the demo's second authority as the staged sealed-state
  change (tx `0x5a132ef6f12310002a5a11fa99baadde22e4dde144fbda02b3fc478d79581773`,
  block 12281442).

## What the demo video shows — live vs scripted

Only three things in the video are live on-chain facts: the v1 commitment
(hashes above), the issued DANGER verdict, and the staged sealed-state
change. The version-swap scene (v2) and the consumer's ACCEPT + swap are
scripted demonstrations of the mechanism, run in code against the live
record values — no v2 commitment exists on chain, and no swap was
executed in this testnet demo. The video labels those scenes as scripted.

## Known deviations (Red Team Gate-2, 6 Dec 2026)

- **issuedblock written twice (D6 write-once violation).** The write-once
  key `akta.c.1.issuedblock` was written twice with different values:
  `'12281433'` at block 12281439, then `'12281439'` at block 12281440.
  The canonical first-seen value is `'12281433'`; the verdict refers to
  the later, non-canonical value. The record as currently read returns
  `'12281439'`. Disclosed here rather than silently corrected — the chain
  is the chain.
- **policy.mjs row 3 does not compare issuedblock.** The spec (§1.1) says
  a verdict referencing a non-canonical value fails row 3; the
  implementation compares name/version/codehash/rulebookhash only. Fix
  scheduled for v1.3; it does not change the expected resolution (the
  state change at block 12281442 sits after both candidate blocks).
- **Execution key.** Every on-chain step (registrations, records,
  transfer) was executed by the builder key
  `0x8cE8dfb9c00DF4CF8E27035468a312CaD8a6F894`; the owner funded gas only.
  Earlier runbook drafts that describe the owner wallet signing are
  superseded.
- **DISPUTED share denominator** (`src/resolver.mjs` vs §1.4/§6 wording)
  differs in reading; no contest exists to test it. Noted for v1.3.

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
