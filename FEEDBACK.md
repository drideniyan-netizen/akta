# FEEDBACK — Uniswap developer surfaces used by AKTA

**Project:** AKTA × HALF-LIFE (ETHGlobal Agentic Markets).
**AKTA — the public trust record for AI agents.**
**Purpose of this file:** developer feedback on the Uniswap APIs and SDKs this
project actually used, written for the Uniswap prize eligibility requirement.
**Status:** skeleton prepared on prep day, 2 December 2026. Sections marked
`[TO FILL IN-WINDOW]` will be completed with real observations from the build
(3–6 Dec) before submission. Nothing in those sections is written yet —
feedback is only recorded here after it is actually experienced.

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
- `[TO FILL IN-WINDOW]` — observations from the first live quote/swap
  calls during the build (latency, response shape, error behaviour).

## 3. What was confusing or got in the way

- **Rate limit (known before the build):** 6 requests/second per API key.
  This is a real constraint on the demo consumer's cycle design — the
  consumer must serialise quote calls, and a burst of verdicts cannot all
  be priced at once. Documented here because it shaped the implementation,
  not as a complaint.
- `[TO FILL IN-WINDOW]` — anything that actually confused us during the
  build: auth errors, unclear fields in quote/swap responses, chain or
  token edge cases, documentation gaps.

## 4. Suggestions for the Uniswap team

- `[TO FILL IN-WINDOW]` — concrete suggestions only, each tied to a
  moment in the build where we hit it. No generic wishlist.

## 5. What we did not use, and why

- Uniswap SDKs: not needed for a quote + swap consumer; adding one would
  have been surface area without function.
- Any Uniswap surface outside the Trading API: out of scope for this
  project (the demo executes swaps; it does not manage liquidity or
  positions).

## 6. Completion checklist (before submission)

- [ ] §2 completed with real in-window observations.
- [ ] §3 completed with real in-window friction (or an explicit "none
      beyond the rate limit" if that is honestly the case).
- [ ] §4 completed, or explicitly marked "no suggestions" if the build
      produced none.
- [ ] API key acquisition path noted here (portal, account used) so the
      setup is reproducible.

---
*Prepared 2 December 2026. The Uniswap prize pages for this event could not
be read from any agent route (Cloudflare Turnstile, including from the
owner's own browser), so the exact FEEDBACK.md wording for Agentic Markets
is unverified; this file follows the established Uniswap prize requirement
as documented for Open Agents 2026 and is written regardless.*
