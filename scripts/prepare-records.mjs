// Prepare every deterministic AKTA record value for the Sepolia publication.
// Pure computation — no keys, no chain writes. Run at publish time (see
// docs/ENS-PUBLISH-RUNBOOK.md) once the demo token exists and the verdict's
// issuance block is known:
//
//   node scripts/prepare-records.mjs --subject 0xTOKEN --issued-block 12345678
//
// After the resolution block (issued + 7200) and the second state portrait:
//
//   node scripts/prepare-records.mjs --subject 0xTOKEN --issued-block 12345678 \
//     --state2-mint exercised --resolution-block 12352878
//
// Output: the ordered list of ENS text records to set, with exact values.
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fieldHashFromDisk, listTree } from '../src/bundle.mjs';
import { canonicalize, sha256HexUtf8, stateHash, verdictId } from '../src/records.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1]]);
    return acc;
  }, []),
);

const subject = args.subject ?? '0x0000000000000000000000000000000000000000';
const issuedBlock = Number(args['issued-block'] ?? 0);
const owner = args.owner ?? '0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43';

// --- v1 commitment (frozen spec §1.1, §2) ---
const codeFiles = listTree(join(root, 'src')).map((p) => `src/${p}`);
const codehash = fieldHashFromDisk(root, codeFiles);
const confighash = fieldHashFromDisk(root, ['demo/config.json']);
const rulebookhash = fieldHashFromDisk(root, ['rulebook.json']);
const commit = execSync('git rev-parse HEAD', { cwd: root }).toString().trim();
const artifact = `akta repo (github URL to be set at submission) @ ${commit}`;

// --- staged verdict (§1.2): a NEGATIVE (DANGER) verdict over the demo token.
// Sealed state at issuance: mint authority HELD by the owner, no LP (§5).
const sealed1 = { authorities: [owner], mintAuthority: 'held', lpPresent: false };
const evidence1 = { kind: 'sealed-state-portrait', atBlock: issuedBlock, sealedState: sealed1 };
const verdict = {
  subject,
  pricePool: '0x0000000000000000000000000000000000000000', // no pool exists; the price leg is inapplicable by construction (see runbook)
  verdict: 'DANGER',
  name: 'akta.navipal.eth',
  version: 1,
  codehash,
  rulebookhash,
  seq: 1,
  issuedBlock,
  expiryBlock: issuedBlock + 30 * 7200, // 30 days; consumer max-age (24h) binds first via §3.4
  stateHash: stateHash(sealed1),
  evidenceHash: sha256HexUtf8(canonicalize(evidence1)),
};
const id = verdictId(verdict);

const records = [
  ['akta.version', '1'],
  ['akta.c.1.codehash', codehash],
  ['akta.c.1.confighash', confighash],
  ['akta.c.1.rulebookhash', rulebookhash],
  ['akta.c.1.artifact', artifact],
  ['akta.c.1.issuedblock', String(issuedBlock)],
  [`akta.v.${id}`, canonicalize(verdict)],
];

// --- resolution (§1.4): state leg. Portrait 2 is taken at the resolution
// block; if the sealed state changed, a NEGATIVE verdict is CONFIRMED.
if (args['resolution-block']) {
  const resolutionBlock = Number(args['resolution-block']);
  const newAuthority = args['state2-authority'] ?? owner;
  const sealed2 = { authorities: [newAuthority], mintAuthority: 'held', lpPresent: false };
  // The state leg is mechanical (§1.4): compare the sealed-state hash at
  // the resolution block against the hash the verdict committed at
  // issuance. Changed + NEGATIVE polarity = CONFIRMED; unchanged falls
  // through to the price leg, which is inapplicable here (no pool: depth
  // $0 is under the $5,000 floor), so the outcome is TAK-TERRESOLUSI.
  const changed = stateHash(sealed2) !== verdict.stateHash;
  const outcome = changed ? 'CONFIRMED' : 'TAK-TERRESOLUSI';
  const evidence = {
    kind: 'resolution-evidence',
    leg: changed ? 'state' : 'price-inapplicable',
    issuedPortrait: evidence1,
    resolutionPortrait: { atBlock: resolutionBlock, sealedState: sealed2 },
    stateChanged: changed,
    basis: changed
      ? 'authority set changed between issuedBlock and resolutionBlock (transferOwnership tx in the runbook log)'
      : 'sealed state unchanged and no price pool exists (depth $0 < $5,000 floor, §1.4 leg 3)',
  };
  const resolution = {
    outcome,
    resolutionBlock,
    evidenceHash: sha256HexUtf8(canonicalize(evidence)),
    resolver: 'akta.navipal.eth',
  };
  records.push([`akta.x.${id}`, canonicalize(resolution)]);
  console.log(`# resolution outcome: ${outcome} (state leg ${changed ? 'determines' : 'does not determine'})`);
}

console.log(`# verdictId: ${id}`);
console.log('# ENS text records to set on akta.navipal.eth (Sepolia), in order:');
for (const [k, v] of records) console.log(`${k}\t${v}`);
