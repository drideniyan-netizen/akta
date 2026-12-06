# Implementation notes — declared choices the Gate-1 review asked us to state

## E1 — Where resolution records live, and whose key writes them

Frozen spec §1.4 says "anyone may write" a resolution, but an ENS text
record can only be written by the controller of the name it lives on. The
Gate-1 verifier (item E1) required the implementation choice to be stated
here and checked against the actual records at Gate-2.

**Our choice:** `akta.x.<verdictId>` and `akta.xd.<verdictId>` live on the
**publisher's own name**, next to the verdict they resolve. In this demo we
hold every key, and the publisher's key writes resolutions acting as
**resolver of record**.

**Declared consequence (enters the honesty labels):** under this choice a
publisher could censor an adverse resolution by refusing to write it.
"Anyone may write" is therefore true of the *evidence rule* (anyone can
compute the outcome; an outcome whose evidence does not recompute does not
count) but not of the *write path* on this name layout. The schema-level
alternative — resolution records on a neutral registry name whose
controller is not the publisher — is named here as the production fix and
is deliberately not smuggled into this demo's claims.

**Registry of record (ENSv2, executed 6 Dec 2026):** the demo name lives
on the canonical ENSv2 deployment on Sepolia. `navipal.eth` is registered
in the ENSv2 ETHRegistry (`0xd4ebcbbdf463c9c45784603db0ddd499bc44a8b4`)
through the ENSv2 ETHRegistrar
(`0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3`; register tx
`0xceeaf0e9222f1f331214605dbab0f4ff4207c04f4cef94ce07efcd5ce515d6d1`,
block 12281409). `akta.navipal.eth` is registered in the publisher's own
ENSv2 PermissionedRegistry, deployed as navipal.eth's subregistry
(`0x969DcD922526Ea309a04B0313dD9f0955A0C763c`; register tx
`0x56cdfc474d3863c1b9d507650352cd2446e64052421ac64c11d71ea52fd848b6`,
block 12281411). Records are served by a dedicated resolver,
`AktaV2Resolver` (`0xaBe0b328735C9482fcB9206DeA80b24505f07fE0`), whose
write gate is the live owner of the `akta` entry in that subregistry,
checked on every write; its read surface is the classic text/addr
interface. The ENSv2 public resolver was not used for writes: its
authorisation check answers false even for the verified owner of the
name, and it emitted no TextChanged events in the ~28,000 blocks before
the attempt, so it is not a live write path on this deployment. The
publisher of record is the project builder key
(`0x8cE8dfb9c00DF4CF8E27035468a312CaD8a6F894`); the frozen spec binds
records to the publisher's name and the publisher's key, and nothing in
it binds them to a personal wallet. Execution fact, 6 Dec 2026: every
on-chain step — both registrations, all seven records, the staged
transfer — was signed by the builder key; the owner's wallet funded gas
only. Earlier runbook drafts that describe the owner wallet signing are
superseded by this fact (see the runbook's supersession banner). (History: the legacy Sepolia .eth
registrar path attempted earlier the same day cannot complete
registrations — the legacy controller is not a controller on the Sepolia
base registrar, verified on-chain — and the self-deployed legacy-registry
fallback built against that failure was superseded by this ENSv2
execution and never used.)

## Gate-2 findings (Red Team, 6 Dec 2026, 18:00–19:10 WIB) — declared, not fixed in v1.2

- **issuedblock written twice (D6 write-once violation).** Key
  `akta.c.1.issuedblock` was written twice with different values:
  `'12281433'` (tx `0x522fc1b5…`, block 12281439), then `'12281439'`
  (tx `0x199b915d…`, block 12281440). Canonical first-seen value
  `'12281433'`; the verdict refers to the later value. The chain is the
  chain — this is disclosed in the README, not silently corrected.
- **policy.mjs row 3 does not compare issuedblock.** Spec §1.1 says a
  verdict referencing a non-canonical value fails row 3; the
  implementation compares name/version/codehash/rulebookhash only. Fix
  scheduled for v1.3. It does not change the expected resolution (the
  sealed-state change at block 12281442 sits after both candidate
  blocks).
- **DISPUTED share denominator.** `src/resolver.mjs` computes
  disputed/(settled+disputed); §1.4/§6 can be read as "of settled
  verdicts". No contest exists to test it. Noted for v1.3.
- **Verdict confirmation block.** The verdict record was confirmed at
  block 12281441, two blocks after the issuedBlock value it states
  (12281439). The runbook convention "issuedBlock = confirmation block"
  was not met.
- **What the video claims.** The v2 swap and the consumer ACCEPT + swap
  are scripted demonstrations of the mechanism (code + tests), not
  live on-chain events; the video (v2, 6 Dec evening) labels them as
  scripted, and the v1 partition is labelled UNPROVEN per §3.1.

## E2 — Resolution judges outcomes, not standing risk

The staged NEGATIVE verdict in the demo is outcome-shaped by construction
(the sealed state changes: the mint authority is exercised), so the state
leg resolves it on facts, not on a flat price. The coverage sentence the
Gate-1 verifier required lives in `ERC8004-PROPOSAL.md` §4.

## §3.3 row 4 is shadowed by row 2 — noted, kept in spec order

Section §3.4 defines effective expiry as min(expiryBlock, issuedBlock +
consumer max age). Any readBlock beyond issuedBlock + maxAge is therefore
already beyond the effective expiry, so row 2 fires before row 4 in every
such case. Both rows are implemented in the frozen order; row 4 is kept
for exactness and this note records that the overlap was seen, not missed.

## Settled counting and the dispute window

A resolution counts toward partition standing once it recomputes and is
not DISPUTED. While its 21,600-block dispute window is still open, that
count is **provisional**; the published cycle table must either count only
window-closed resolutions or mark the provisional counts (Red Team note at
Gate-1 closure). The Index exposes `disputed` per verdict so the table can
do either.

## The Index's resolution verifier is injected

`src/index.mjs` takes a `resolutionVerifier(verdict, resolution, counter)`
function. The demo's verifier is structural (well-formed outcome,
evidence hash present, counter within its window). Full archive recompute
— re-reading the sealed state and the five price samples from the named
sources — is the Gate-2 path and plugs into the same interface; the
library does not pretend the structural check is the full recompute.
