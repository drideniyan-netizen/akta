import { ethers } from 'ethers';
import fs from 'node:fs';
const provider = new ethers.JsonRpcProvider('https://ethereum-sepolia-rpc.publicnode.com');
const CONTROLLER = '0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968';
const OWNER = '0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43';
const ZERO_ADDR = '0x0000000000000000000000000000000000000000';
const ZERO32 = '0x' + '00'.repeat(32);
const vals = JSON.parse(fs.readFileSync('/home/hatch/workspace/bug-bounty-navipal/akta/docs/ens-etherscan-values.json', 'utf8'));
const abi = [
  'function makeCommitment(tuple(string label, address owner, uint256 duration, bytes32 secret, address resolver, bytes[] data, uint8 reverseRecord, bytes32 referrer) registration) view returns (bytes32)',
  'function commitments(bytes32 commitment) view returns (uint256)',
  'function register(tuple(string label, address owner, uint256 duration, bytes32 secret, address resolver, bytes[] data, uint8 reverseRecord, bytes32 referrer) registration) payable',
];
const c = new ethers.Contract(CONTROLLER, abi, provider);
// 1. commitment for the resolver=0 tuple — must equal the Manager's 0x9a5781...
const reg0 = ['navipal', OWNER, 31536000n, vals.secret, ZERO_ADDR, [], 0, ZERO32];
const comm0 = await c.makeCommitment(reg0);
console.log('makeCommitment(resolver=0):', comm0);
console.log('matches Manager 0x9a5781...be:', comm0 === '0x9a57813176fad6795c4bab681c2e515301cc4c56496de7ac055168aa065802be');
console.log('commitments(new):', (await c.commitments(comm0)).toString(), '(0 = owner has not committed it yet)');
// 2. the Register tx Etherscan showed at block 12278731
const txh = '0x1b4d49a677da54e95f672e36bcef7f39083fec190b5eccf4e66d44a030edf220';
const rcpt = await provider.getTransactionReceipt(txh);
console.log('old Register tx status:', rcpt.status, '| logs:', rcpt.logs.length, '| gasUsed:', rcpt.gasUsed.toString());
const tx = await provider.getTransaction(txh);
const iface = new ethers.Interface(abi);
try {
  const parsed = iface.parseTransaction({ data: tx.data, value: tx.value });
  console.log('method:', parsed.name, '| tuple resolver field:', parsed.args[0][4], '| value ETH:', ethers.formatEther(tx.value));
} catch (e) { console.log('parse failed:', e.message.slice(0, 120)); }
// 3. NameRegistered events, last ~9000 blocks, chunked
const topic = ethers.id('NameRegistered(string,bytes32,address,uint256,uint256,uint256,bytes32)');
const now = await provider.getBlockNumber();
let total = 0, lastBlock = null;
for (let from = now - 9000; from <= now; from += 1500) {
  const logs = await provider.getLogs({ address: CONTROLLER, topics: [topic], fromBlock: from, toBlock: Math.min(from + 1499, now) });
  total += logs.length;
  if (logs.length) lastBlock = logs[logs.length - 1].blockNumber;
}
console.log('NameRegistered events in last 9000 blocks (now=' + now + '):', total, '| most recent at block:', lastBlock);
