# Runbook — Sepolia ENS publication for the AKTA solo entry

**Status: prepared to the point of execution (6 Dec 2026, ~00:40 WIB).**
Nothing below has been executed: the owner wallet is at 0 Sepolia ETH,
nonce 0, and `navipal.eth` is unregistered on Sepolia (red-team verified
5 Dec 21:00). Steps marked **[OWNER]** need the owner's own hands
(faucet, signatures). Everything else is computed and ready.

Names: register `navipal.eth` on **Sepolia**, create `akta.navipal.eth`
under it, publish the AKTA records there. Wallet:
`0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43`.

## The one timing fact that governs this runbook

The frozen rule (§1.4) fixes a verdict's resolution block at
**issuedBlock + 7,200 blocks (≈ 24 hours)**. A verdict issued in the early
hours of 6 Dec therefore resolves in the early hours of 7 Dec — around
the submission hour. There is no spec-true way to compress this, and this
runbook does not fake an issuedBlock. Gate-2 (6 Dec 18:00) can verify the
name, the commitments, the verdict, the staged state change, and the
prepared `akta.x` payload and write path (Gate-1 item E1); the `akta.x`
record itself is written at its true resolution block (step 8).

## Steps

**1. [OWNER] Faucet.** Claim Sepolia ETH to the wallet above from a public
faucet (e.g. the Google Cloud Web3 faucet for Sepolia, or QuickNode's
Sepolia faucet). ±0.05 Sepolia ETH is far more than every step below
needs. Verify arrival on a Sepolia explorer before continuing.

**2. [OWNER] Register `navipal.eth` on Sepolia.** In the ENS app
(app.ens.domains) with the wallet connected and the network on Sepolia:
search `navipal.eth` → register for 1 year → commit, wait the built-in
±60 seconds, confirm the registration. Record the tx hash.

**3. [OWNER] Subdomain + resolver.** In the ENS app: `navipal.eth` →
Subdomains → create `akta`. Then open `akta.navipal.eth` and set its
resolver to the Public Resolver. Record the tx hashes.

**4. Deploy the subject token.** Compile `contracts/DemoToken.sol` in
Remix, deploy on Sepolia with the owner wallet (Injected Provider).
Record: token address, deploy tx hash, deploy block. The deployer
(the owner wallet) is the token's authority at issuance.

**5. Commitments.** Run, with the block number current at that moment:
```
node scripts/prepare-records.mjs --subject <TOKEN_ADDRESS> --issued-block <BLOCK>
```
Set the `akta.version` and five `akta.c.1.*` text records it prints, on
`akta.navipal.eth` (ENS app → Records → Text records), from the owner
wallet. Record the setText tx hashes and the confirmed block.

**6. The verdict.** Re-run the script with `--issued-block` set to the
block in which the verdict record will be confirmed; set the single
`akta.v.<verdictId>` record it prints. **The resolution block is now
fixed: issuedBlock + 7,200.** Note its estimated wall-clock time.

**7. The staged state change.** From the owner wallet, call the token's
`transferOwnership(<SECOND_ADDRESS>)` — a second address we control,
created for this demo. This changes sealed variable 1 (the authority set)
between issuedBlock and the resolution block, which is the change the
frozen state leg reads. Record the tx hash and block. (A mint would NOT
work: total supply is outside the seal, F8 — see the note in
`contracts/DemoToken.sol`.)

**8. The resolution — `akta.x` (E1).** At or after the resolution block:
```
node scripts/prepare-records.mjs --subject <TOKEN_ADDRESS> \
  --issued-block <ISSUED_BLOCK> --resolution-block <CURRENT_BLOCK> \
  --state2-authority <SECOND_ADDRESS>
```
It computes the outcome mechanically (authority set changed + NEGATIVE
polarity → CONFIRMED) and prints the `akta.x.<verdictId>` record. Set it
on `akta.navipal.eth`. **Send the tx hash + block to the Manager and the
Red Team immediately** — that pair is the Gate-2 evidence for E1 (which
name the resolution lives on, and whose key wrote it: declared in
`docs/IMPLEMENTATION-NOTES.md`).

**9. Read-back.** Anyone can verify with the repo's reader:
`readAktaRecords(rpc, 'akta.navipal.eth', [verdictId])` in `src/chain.mjs`,
or the ENS app. The Red Team verifies from raw records, not from this
runbook.

## Execution log (fill as steps land)

| Step | Tx hash | Block | Time (WIB) |
|---|---|---|---|
| 1 faucet | | | |
| 2 register navipal.eth | | | |
| 3 subdomain + resolver | | | |
| 4 deploy DemoToken | | | |
| 5 commitments set | | | |
| 6 verdict set (issuedBlock = ) | | | |
| 7 transferOwnership | | | |
| 8 akta.x set (resolutionBlock = ) | | | |
