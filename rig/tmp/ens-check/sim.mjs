import { ethers } from 'ethers';
import fs from 'node:fs';
const provider = new ethers.JsonRpcProvider('https://ethereum-sepolia-rpc.publicnode.com');
const CONTROLLER = '0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968';
const OWNER = '0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43';
const ZERO_ADDR = '0x0000000000000000000000000000000000000000';
const ZERO32 = '0x' + '00'.repeat(32);
const vals = JSON.parse(fs.readFileSync('/home/hatch/workspace/bug-bounty-navipal/akta/docs/ens-etherscan-values.json', 'utf8'));
const abi = [
  'function commitments(bytes32 commitment) view returns (uint256)',
  'function register(tuple(string label, address owner, uint256 duration, bytes32 secret, address resolver, bytes[] data, uint8 reverseRecord, bytes32 referrer) registration) payable',
];
const c = new ethers.Contract(CONTROLLER, abi, provider);
const COMM0 = '0x9a57813176fad6795c4bab681c2e515301cc4c56496de7ac055168aa065802be';
const ts = (await c.commitments(COMM0)).toString();
console.log('commitments(new resolver=0):', ts);
if (ts !== '0') {
  const now = Math.floor(Date.now() / 1000);
  console.log('commit age (s):', now - Number(ts));
  if (now - Number(ts) >= 62) {
    const reg0 = ['navipal', OWNER, 31536000n, vals.secret, ZERO_ADDR, [], 0, ZERO32];
    try {
      await c.register.staticCall(reg0, { from: OWNER, value: ethers.parseEther('0.005') });
      console.log('SIMULATION: register(resolver=0, 0.005 ETH) WOULD SUCCEED');
    } catch (e) {
      console.log('SIMULATION: register REVERTS —', (e.shortMessage || e.message || '').slice(0, 160), '| data:', e.data ?? 'none');
    }
  } else console.log('not yet 60s old — simulate again shortly');
}
