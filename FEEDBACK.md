# FEEDBACK — Uniswap developer surfaces used by AKTA

**Project:** AKTA (ETHGlobal Agentic Markets).
**AKTA — the public trust record for AI agents.**
**Purpose of this file:** developer feedback on the Uniswap APIs and SDKs this
project actually used, written for the Uniswap prize eligibility requirement.
**Status:** completed on 6 December 2026 with the build's real observations.
Feedback is recorded only where it was actually experienced; where the demo
did not touch a surface live, this file says so instead of inventing contact.

## 1. What we used

| Surface | How AKTA uses it |
|---|---|
| Uniswap Trading API (`trade-api.gateway.uniswap.org/v1`, header `x-api-key`) — `/quote` | The demo consumer agent prices a swap before deciding to act; the quote is requested only after the reader policy returns ACCEPT on a verdict. |
| Uniswap Trading API — `/swap` (CLASSIC) | Executes the swap the consumer decided on. Quote first, swap second — the two-step flow maps exactly onto our gate (decide, then execute). |
| Uniswap SDKs | None used. The consumer needs only quote + swap over REST, so no SDK was pulled in. (If that changes during the build, this row is updated.) |

Chains in scope for the demo: Base and Ethereum (the verdict universe the
spec measures — pools above ~$5k).

## 2. What worked well

- The quote-then-swap two-step flow fits a gated agent consumer cleanly:
  pricing is separable from execution, so a policy refusal costs nothing
  and leaves no half-executed state.
- The REST surface is small enough to consume without an SDK: two POST
  endpoints, one header for the key, and a `type: CLASSIC` discriminator.
  Our whole client is ~40 lines (`src/uniswap.mjs`), which kept the
  consumer's audit surface tiny — a real virtue when the surrounding
  system is a trust record whose point is verifiability.
- Honest scope note: the demo's on-chain universe is Sepolia testnet, and
  the Trading API serves production chains, so the demo consumer runs
  against the documented request/response shapes with a stub transport in
  tests (`test/consumer.test.mjs`) rather than live calls. We do not
  claim live-call latency or fill observations we did not make.

## 3. What was confusing or got in the way

- **Rate limit (known before the build):** 6 requests/second per API key.
  This is a real constraint on the demo consumer's cycle design — the
  consumer must serialise quote calls, and a burst of verdicts cannot all
  be priced at once. Documented here because it shaped the implementation,
  not as a complaint.
- **No testnet path for the Trading API.** The one friction that actually
  bit: an agent demo that lives on a testnet (as responsible hackathon
  demos should) cannot exercise the real quote/swap loop end to end,
  because the API serves production chains and production funds. We
  stubbed the transport, which keeps the demo honest but means the
  integration is verified against the documentation, not against the
  live service.

## 4. Suggestions for the Uniswap team

- **A sandbox/testnet mode for the Trading API** (Sepolia support, or a
  deterministic mock gateway with realistic response shapes and error
  modes). Agent demos are exactly the use case that should not need
  mainnet funds to run a full quote → decide → swap loop; today that
  forces every testnet demo to stub the transport, which weakens the
  integration testing for the API's most automation-heavy audience.
- **Publish the quote response schema as a versioned reference.** We
  coded against the documented shapes; a canonical schema (including
  error bodies) would let thin clients validate responses mechanically
  instead of trusting prose — again, a fit for agent consumers that must
  decide without a human reading the payload.

## 5. What we did not use, and why

- Uniswap SDKs: not needed for a quote + swap consumer; adding one would
  have been surface area without function.
- Any Uniswap surface outside the Trading API: out of scope for this
  project (the demo executes swaps; it does not manage liquidity or
  positions).

## 6. Completion checklist (before submission)

- [x] §2 completed with real in-window observations (design-level, with
      the live-call scope stated honestly).
- [x] §3 completed with real in-window friction (rate limit by design;
      no testnet path — the one that actually bit).
- [x] §4 completed with two concrete suggestions, each tied to a moment
      in this build.
- [x] API key acquisition path: **no API key was acquired** — the demo
      made no live Trading API calls (see §2), so there is no key path
      to reproduce; the client takes the key as a constructor argument
      (`x-api-key` header) when a deployment provides one.

---
*Prepared 2 December 2026. The Uniswap prize pages for this event could not
be read from any agent route (Cloudflare Turnstile, including from the
owner's own browser), so the exact FEEDBACK.md wording for Agentic Markets
is unverified; this file follows the established Uniswap prize requirement
as documented for Open Agents 2026 and is written regardless.*
