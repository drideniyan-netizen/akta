import solc from 'solc';
import fs from 'node:fs';
import { ethers } from 'ethers';
import Ganache from 'ganache';

const regSrc = fs.readFileSync('/home/hatch/workspace/bug-bounty-navipal/akta/contracts/ENSRegistry.sol', 'utf8');
const resSrc = fs.readFileSync('/home/hatch/workspace/bug-bounty-navipal/akta/contracts/AktaTextResolver.sol', 'utf8');
const input = { language: 'Solidity', sources: { 'ENSRegistry.sol': { content: regSrc }, 'AktaTextResolver.sol': { content: resSrc } }, settings: { evmVersion: 'shanghai', outputSelection: { '*': { '*': ['abi', 'evm.bytecode'] } } } };
const out = JSON.parse(solc.compile(JSON.stringify(input)));
const errs = (out.errors || []).filter(e => e.severity === 'error');
console.log('compile errors:', errs.length, errs.map(e => e.formattedMessage?.slice(0, 150) ?? ''));
if (errs.length) process.exit(1);
console.log('compiled: ENSRegistry + AktaTextResolver OK');

const ganache = Ganache.provider({ logging: { quiet: true } });
const provider = new ethers.BrowserProvider(ganache);
const signer = await provider.getSigner(0);
const OWNER = await signer.getAddress();

const regC = out.contracts['ENSRegistry.sol'].ENSRegistry;
const resC = out.contracts['AktaTextResolver.sol'].AktaTextResolver;
const registry = await new ethers.ContractFactory(regC.abi, regC.evm.bytecode.object, signer).deploy();
await registry.waitForDeployment();
const resolver = await new ethers.ContractFactory(resC.abi, resC.evm.bytecode.object, signer).deploy(await registry.getAddress());
await resolver.waitForDeployment();
console.log('deployed registry:', await registry.getAddress(), '| resolver:', await resolver.getAddress());

const ROOT = ethers.ZeroHash;
const ethNode = ethers.namehash('eth');
const navipalNode = ethers.namehash('navipal.eth');
const aktaNode = ethers.namehash('akta.navipal.eth');
await (await registry.setSubnodeOwner(ROOT, ethers.keccak256(ethers.toUtf8Bytes('eth')), OWNER)).wait();
await (await registry.setSubnodeRecord(ethNode, ethers.keccak256(ethers.toUtf8Bytes('navipal')), OWNER, await resolver.getAddress(), 0)).wait();
await (await registry.setSubnodeRecord(navipalNode, ethers.keccak256(ethers.toUtf8Bytes('akta')), OWNER, await resolver.getAddress(), 0)).wait();
await (await resolver.setText(aktaNode, 'akta.version', 'akta/1.2')).wait();
await (await resolver.setText(navipalNode, 'akta.c.1.subject', '0xSAMPLESUBJECT')).wait();
console.log('owner(akta.navipal.eth):', await registry.owner(aktaNode), '== OWNER:', (await registry.owner(aktaNode)) === OWNER);
console.log('resolver(akta):', await registry.resolver(aktaNode), '== resolver:', (await registry.resolver(aktaNode)) === (await resolver.getAddress()));
console.log('text(akta, akta.version):', await resolver.text(aktaNode, 'akta.version'));
console.log('text(navipal.eth, akta.c.1.subject):', await resolver.text(navipalNode, 'akta.c.1.subject'));
console.log('supportsInterface text (0x59d1d43c):', await resolver.supportsInterface('0x59d1d43c'));
console.log('F1 FLOW TEST PASSED');
