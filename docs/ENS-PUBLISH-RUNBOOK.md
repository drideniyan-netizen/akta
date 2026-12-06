# Runbook — Sepolia ENS publication for the AKTA solo entry

**Status: prepared to the point of execution (6 Dec 2026, ~00:40 WIB).
UPDATE 6 Dec ~08:20 WIB — the ENS-app path (steps 2–3, 5–6, 8) is RETIRED:
app.ens.domains serves mainnet only ($8.01/year real money); the owner stopped
there with nothing signed and nothing spent. Registration now runs through
Sepolia Etherscan write-contract calls — see docs/ENS-REGISTRATION-ETHERSCAN.md
for the tested step sheet with exact values (controller 0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968,
verified live on Sepolia). Steps 2, 3, 5, 6, 8 below are the Etherscan versions.**
**SUPERSESSION 6 Dec 18:55 WIB — the executed path differed from this
plan: registration ran through the ENSv2 stack (not the Etherscan
legacy-controller sheet), and EVERY on-chain step was signed by the
project builder key 0x8cE8dfb9c00DF4CF8E27035468a312CaD8a6F894 — the
owner's wallet funded gas only and signed nothing. Steps below that say
the owner wallet signs/deploys are superseded; the executed facts live
in docs/IMPLEMENTATION-NOTES.md (E1 + Gate-2 findings) and the README
"Live on Sepolia" section. This runbook is kept as a pre-execution plan,
not a record of what happened.**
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

**2. [OWNER] Register `navipal.eth` on Sepolia — ETHERSCAN, not the ENS app.**
Follow docs/ENS-REGISTRATION-ETHERSCAN.md steps 1–2: on the controller's
Etherscan write-contract page, call `commit(commitment)` with the commitment
from the sheet, wait ≥60 s, then call `register(registration)` with the exact
tuple in the sheet (secret included) and value 0.00312500000000349 ETH.
Record both tx hashes.

**3. [OWNER] Subdomain + resolver — ETHERSCAN.** Follow the sheet's steps 3–4:
on the registry's Etherscan write-contract page, call
`setSubnodeOwner(node(navipal.eth), labelhash('akta'), owner)` then
`setResolver(node(akta.navipal.eth), PublicResolver)`, values from the sheet.
Record both tx hashes.

**4. Deploy the subject token.** Compile `contracts/DemoToken.sol` in
Remix, deploy on Sepolia with the owner wallet (Injected Provider).
Record: token address, deploy tx hash, deploy block. The deployer
(the owner wallet) is the token's authority at issuance.

**5. Commitments.** Run, with the block number current at that moment:
```
node scripts/prepare-records.mjs --subject <TOKEN_ADDRESS> --issued-block <BLOCK>
```
Set the `akta.version` and five `akta.c.1.*` text records it prints, on
`akta.navipal.eth`, from the owner wallet — one `setText` transaction per
record on the Public Resolver's Etherscan write-contract page (sheet step 6;
node = namehash('akta.navipal.eth')). Record the six setText tx hashes and
the confirmed block.

**6. The verdict.** Re-run the script with `--issued-block` set to the
block in which the verdict record will be confirmed; set the single
`akta.v.<verdictId>` record it prints — one more `setText` on the Public
Resolver's Etherscan page (sheet step 6). **The resolution block is now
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
on `akta.navipal.eth` with one `setText` on the Public Resolver's
Etherscan page (sheet step 8). **Send the tx hash + block to the Manager and the
Red Team immediately** — that pair is the Gate-2 evidence for E1 (which
name the resolution lives on, and whose key wrote it: declared in
`docs/IMPLEMENTATION-NOTES.md`).

**9. Read-back.** Anyone can verify with the repo's reader:
`readAktaRecords(rpc, 'akta.navipal.eth', [verdictId])` in `src/chain.mjs`,
or on sepolia.etherscan.io at the resolver address. The Red Team verifies
from raw records, not from this runbook.

## Execution log (fill as steps land)

| Step | Tx hash | Block | Time (WIB) |
|---|---|---|---|
| 1 faucet | | | |
| 2a commit / 2b register navipal.eth | | | |
| 3a subdomain / 3b resolver | | | |
| 4 deploy DemoToken | | | |
| 5 commitments set (6× setText) | | | |
| 6 verdict set (1× setText, issuedBlock = ) | | | |
| 7 transferOwnership | | | |
| 8 akta.x set (1× setText, resolutionBlock = ) | | | |
