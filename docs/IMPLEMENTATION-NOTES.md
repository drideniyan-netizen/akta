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

**Registry of record (F1, declared 6 Dec 2026):** the canonical Sepolia
.eth registrar does not complete registrations on 6 Dec 2026 — the
publisher's commit was correct and `register` still reverted with no data
on every simulation, including the resolver=0 variant, and the legacy
controller emitted zero NameRegistered events in the 9,000 blocks before
the attempt. The demo name therefore lives in an ENS registry the
publisher deployed on Sepolia from the canonical ENSRegistry contract
(`contracts/ENSRegistry.sol`, unmodified logic), with records served by
`contracts/AktaTextResolver.sol`. The name, namehashes, keys, and values
are exactly the designed ones; only the registry address differs, and the
repo's reader takes it as a parameter. Registry address:
`F1_REGISTRY_ADDRESS` (filled in when deployed, before Gate-2).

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
