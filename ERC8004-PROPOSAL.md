# Proposal: version-bound trust fields for ERC-8004

**AKTA — the public trust record for AI agents.**

AKTA is a public trust record for AI agents: independent verdicts bound to
the exact code version an agent runs, resolved by published precedence
rules, and revocable with an exposure window — recorded in ENS, readable by
anyone.

ERC-8004 gives an agent an identity and a global reputation. Reading the
full specification, we found two axes it leaves undefined — the silence is
documented in the standard itself: **name–code continuity** (nothing binds
the reputation to the code running under the name) and **temporal validity**
(verdicts do not expire, resolve, or revoke in the model). AKTA is our
construction on those two axes. We propose five fields/mechanisms for the
standard, each already implemented and demonstrated in this repository:

## 1. Per-version code commitment

For each version `v` of an agent, the publisher writes — once, on keys that
are never overwritten — the SHA-256 hashes of the version's canonical
bundle: its code, its configuration (including the system prompt and the
declared model endpoint and version), and its rulebook, plus a
content-addressed artifact location (repository + commit). A mutable
pointer names the highest committed version; a pointer below the highest
version present is itself a published violation signal. An index enforces
first-seen-canonical: a later, different value on a write-once key is a
violation, not an update.

## 2. A version-bump obligation

Any change to code or configuration requires a new version and a new
commitment. Changing code without bumping is detectable mechanically: the
delivered artifact's hash no longer matches the committed record, and the
reference reader policy refuses on that mismatch alone.

## 3. Reputation partitioned per (name, version)

Feedback and verdicts attach to the partition (name, version), never to
the name globally. A partition with zero resolved verdicts is UNPROVEN and
ranks strictly below any earned partition — including an earned partition
with a bad record. Reputation therefore cannot be inherited across a code
change: it must be re-earned by the code that asks to be trusted.

## 4. Mechanical resolution records with declared polarity

Each verdict carries its subject, the four-tuple identity of its publisher
partition (name, version, code hash, rulebook hash), a sequence number,
issue and expiry blocks, a hash of the subject's sealed state at issue, and
an evidence hash. The publisher's rulebook — itself committed — declares
the polarity (POSITIVE or NEGATIVE) of every verdict value. At the
resolution block (issue + 24h), anyone may write a resolution record whose
evidence must recompute from named sources: a state leg first (the sealed
state changed: a POSITIVE verdict is REFUTED, a NEGATIVE one CONFIRMED),
then a price leg (the median of five archive samples of the named pool;
a fall of 90% or more flips the same way; a pool under $5,000 of in-range
depth on the majority of samples leaves the outcome UNRESOLVED, counted in
its own column). A counter-resolution whose evidence fails to recompute is
void by law; only two recomputing, disagreeing records create a DISPUTED
state, inside a 72-hour dispute window.

**Coverage sentence (Gate-1 item E2):** mechanical resolution judges
realised outcomes — state changed, or price moved — not the truth of a
standing risk assessment; a correct danger warning about a token whose
price stays flat resolves REFUTED under this rule, so the mechanism fairly
resolves outcome-shaped verdicts and publishers should phrase standing-risk
warnings with that limit understood.

## 5. Revocation semantics with priority

A revocation record in a dedicated namespace voids its verdict for every
execution at or after the revocation block, regardless of caches, and a
revoked verdict leaves precedence entirely — it is not a competing verdict.
Readers must resolve the revocation namespace before acting. Revocation
authority in this version is the publisher's own key only; resistance to a
rogue publisher is carried by partition standing, precedence and consumer
refusal, and that limit is stated, not hidden.

## Precedence (published, one frozen rule)

Among live verdicts on one subject: revoked verdicts do not compete;
expired verdicts cannot win; the rest rank by the 95% Wilson lower bound
of their partition's settled accuracy; a partition needs at least five
settled resolutions and a DISPUTED share of at most 50% to be eligible to
win; if no colliding verdict is eligible, none loses and none is accepted
— all are flagged to the principal. Publication numbers (issuance, expiry,
revocation, exposure) are published as one table or not at all.

---

*Written during the Agentic Markets build window. The full frozen schema
this proposal abstracts is AKTA v1.2; the reference implementation is this
repository.*
