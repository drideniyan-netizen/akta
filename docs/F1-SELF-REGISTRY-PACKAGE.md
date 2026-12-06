# AKTA — F1 FALLBACK PACKAGE: self-deployed ENS registry on Sepolia

> **Status: ACTIVE (6 Dec 2026, ~15:30 WIB).** The canonical Sepolia .eth
> registrar does not complete registrations today: the owner's commit was
> correct, but `register` reverts with empty data on every simulation —
> including the resolver=0 variant, simulated exactly before sending — and
> the controller emitted **zero NameRegistered events in the last 9,000
> blocks (~30 hours)**. The failure is in the deployment, not the package.
> F1 therefore replaces Phase A of the signing package. Phases B and D are
> unchanged; Phases C and E keep their exact keys/values, only the contract
> receiving the `setText` calls changes (our resolver instead of the
> canonical Public Resolver).

## What F1 is

The owner deploys the **canonical ENSRegistry contract** (unmodified logic,
source in Appendix A) and a minimal standard text resolver (Appendix B)
from the owner wallet on Sepolia. In that registry the owner holds the
root, so `navipal.eth` and `akta.navipal.eth` are created directly — the
namehashes are identical to any ENS registry — and every AKTA record is
published exactly as designed. Anyone can verify the records from the raw
contracts (registry `owner`/`resolver`, resolver `text`), and the repo's
reader reads them by passing this registry's address.

Honesty label (extends the E1 declaration): the name lives in the
publisher's own Sepolia ENS registry because the canonical Sepolia .eth
registrar is not completing registrations on 6 Dec 2026 (evidence: zero
NameRegistered events in 9,000 blocks; the owner's correct register calls
revert with no data).

## Step F1-1 — deploy the registry (Remix)

1. Open https://remix.ethereum.org — MetaMask on **Sepolia**, owner wallet.
2. Create a file `ENSRegistry.sol`, paste Appendix A, compile (any 0.8.x).
3. Deploy & Run → Environment **Injected Provider - MetaMask** → contract
   **ENSRegistry** → **Deploy** → confirm in MetaMask.
4. **Report back: the registry contract address.**

## Step F1-2 — deploy the resolver (Remix)

1. Create `AktaTextResolver.sol`, paste Appendix B, compile.
2. Deploy with constructor argument `registry` = the F1-1 address.
3. **Report back: the resolver contract address.**

## Step F1-3 — create the names (Remix, deployed ENSRegistry panel)

Three calls, in order. `resolver` in calls 2–3 is the F1-2 address.

1. `setSubnodeOwner`
   - node: `0x0000000000000000000000000000000000000000000000000000000000000000`
   - label: `0x4f5b812789fc606be1b3b16908db13fc7a9adf7ca72641f84d75b47069d3d7f0` (keccak of "eth")
   - owner: `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43`
2. `setSubnodeRecord` (creates navipal.eth with its resolver)
   - node: `0x93cdeb708b7545dc668eb9280176169d1c33cfd8ed6f04690a0bcc88a93fc4ae` (namehash of "eth")
   - label: `0xf5f1813ab687b3ef1c95e6d87816d51ac39acfd6ca9cca9500eeb4dc59be9f2d` (keccak of "navipal")
   - owner: `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43`
   - resolver: <F1-2 resolver address>
   - ttl: `0`
3. `setSubnodeRecord` (creates akta.navipal.eth with its resolver)
   - node: `0x96c31bc4b2b00c4000c2100ec052976261051360b46547180a1059c9a45e1fde` (namehash of "navipal.eth")
   - label: `0x71bd41cb96324707aea6cfa91c29a9eeda803362cd0c4a565d94d02e17aa86f4` (keccak of "akta")
   - owner: `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43`
   - resolver: <F1-2 resolver address>
   - ttl: `0`

The build side verifies all three from the chain as soon as the addresses
arrive. Then Phases B (DemoToken, unchanged), C (the seven `setText` calls
— on the **AktaTextResolver** contract's panel in Remix, same keys and
values as the signing package), D (transferOwnership, unchanged), and E
(`akta.x` setText on the resolver, at the resolution block) proceed.

Total F1 signing: 2 deploys + 3 registry calls; with B–E the sitting is
15 transactions, all Sepolia.

## Appendix A — ENSRegistry.sol (canonical, interface inlined)

```solidity
// SPDX-License-Identifier: MIT
// AKTA F1 fallback — the canonical ENS registry, deployed by the publisher on
// Sepolia because the canonical Sepolia .eth registrar does not complete
// registrations (zero NameRegistered events in the 9,000 blocks before
// deployment, verified 6 Dec 2026).
//
// This file is the canonical ENSRegistry from @ensdomains/ens-contracts
// (contracts/registry/ENSRegistry.sol) with its ENS interface
// (contracts/registry/ENS.sol) inlined into one file for single-file Remix
// deployment. No logic is changed.
pragma solidity >=0.8.4;


interface ENS {
    // Logged when the owner of a node assigns a new owner to a subnode.
    event NewOwner(bytes32 indexed node, bytes32 indexed label, address owner);

    // Logged when the owner of a node transfers ownership to a new account.
    event Transfer(bytes32 indexed node, address owner);

    // Logged when the resolver for a node changes.
    event NewResolver(bytes32 indexed node, address resolver);

    // Logged when the TTL of a node changes
    event NewTTL(bytes32 indexed node, uint64 ttl);

    // Logged when an operator is added or removed.
    event ApprovalForAll(
        address indexed owner,
        address indexed operator,
        bool approved
    );

    function setRecord(
        bytes32 node,
        address owner,
        address resolver,
        uint64 ttl
    ) external;

    function setSubnodeRecord(
        bytes32 node,
        bytes32 label,
        address owner,
        address resolver,
        uint64 ttl
    ) external;

    function setSubnodeOwner(
        bytes32 node,
        bytes32 label,
        address owner
    ) external returns (bytes32);

    function setResolver(bytes32 node, address resolver) external;

    function setOwner(bytes32 node, address owner) external;

    function setTTL(bytes32 node, uint64 ttl) external;

    function setApprovalForAll(address operator, bool approved) external;

    function owner(bytes32 node) external view returns (address);

    function resolver(bytes32 node) external view returns (address);

    function ttl(bytes32 node) external view returns (uint64);

    function recordExists(bytes32 node) external view returns (bool);

    function isApprovedForAll(
        address owner,
        address operator
    ) external view returns (bool);
}

pragma solidity >=0.8.4;


/// The ENS registry contract.
contract ENSRegistry is ENS {
    struct Record {
        address owner;
        address resolver;
        uint64 ttl;
    }

    mapping(bytes32 => Record) records;
    mapping(address => mapping(address => bool)) operators;

    // Permits modifications only by the owner of the specified node.
    modifier authorised(bytes32 node) {
        address owner = records[node].owner;
        require(owner == msg.sender || operators[owner][msg.sender]);
        _;
    }

    /// @dev Constructs a new ENS registry.
    constructor() public {
        records[0x0].owner = msg.sender;
    }

    /// @dev Sets the record for a node.
    /// @param node The node to update.
    /// @param owner The address of the new owner.
    /// @param resolver The address of the resolver.
    /// @param ttl The TTL in seconds.
    function setRecord(
        bytes32 node,
        address owner,
        address resolver,
        uint64 ttl
    ) external virtual override {
        setOwner(node, owner);
        _setResolverAndTTL(node, resolver, ttl);
    }

    /// @dev Sets the record for a subnode.
    /// @param node The parent node.
    /// @param label The hash of the label specifying the subnode.
    /// @param owner The address of the new owner.
    /// @param resolver The address of the resolver.
    /// @param ttl The TTL in seconds.
    function setSubnodeRecord(
        bytes32 node,
        bytes32 label,
        address owner,
        address resolver,
        uint64 ttl
    ) external virtual override {
        bytes32 subnode = setSubnodeOwner(node, label, owner);
        _setResolverAndTTL(subnode, resolver, ttl);
    }

    /// @dev Transfers ownership of a node to a new address. May only be called by the current owner of the node.
    /// @param node The node to transfer ownership of.
    /// @param owner The address of the new owner.
    function setOwner(
        bytes32 node,
        address owner
    ) public virtual override authorised(node) {
        _setOwner(node, owner);
        emit Transfer(node, owner);
    }

    /// @dev Transfers ownership of a subnode keccak256(node, label) to a new address. May only be called by the owner of the parent node.
    /// @param node The parent node.
    /// @param label The hash of the label specifying the subnode.
    /// @param owner The address of the new owner.
    function setSubnodeOwner(
        bytes32 node,
        bytes32 label,
        address owner
    ) public virtual override authorised(node) returns (bytes32) {
        bytes32 subnode = keccak256(abi.encodePacked(node, label));
        _setOwner(subnode, owner);
        emit NewOwner(node, label, owner);
        return subnode;
    }

    /// @dev Sets the resolver address for the specified node.
    /// @param node The node to update.
    /// @param resolver The address of the resolver.
    function setResolver(
        bytes32 node,
        address resolver
    ) public virtual override authorised(node) {
        emit NewResolver(node, resolver);
        records[node].resolver = resolver;
    }

    /// @dev Sets the TTL for the specified node.
    /// @param node The node to update.
    /// @param ttl The TTL in seconds.
    function setTTL(
        bytes32 node,
        uint64 ttl
    ) public virtual override authorised(node) {
        emit NewTTL(node, ttl);
        records[node].ttl = ttl;
    }

    /// @dev Enable or disable approval for a third party ("operator") to manage
    ///      all of `msg.sender`'s ENS records. Emits the ApprovalForAll event.
    /// @param operator Address to add to the set of authorized operators.
    /// @param approved True if the operator is approved, false to revoke approval.
    function setApprovalForAll(
        address operator,
        bool approved
    ) external virtual override {
        operators[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    /// @dev Returns the address that owns the specified node.
    /// @param node The specified node.
    /// @return address of the owner.
    function owner(
        bytes32 node
    ) public view virtual override returns (address) {
        address addr = records[node].owner;
        if (addr == address(this)) {
            return address(0x0);
        }

        return addr;
    }

    /// @dev Returns the address of the resolver for the specified node.
    /// @param node The specified node.
    /// @return address of the resolver.
    function resolver(
        bytes32 node
    ) public view virtual override returns (address) {
        return records[node].resolver;
    }

    /// @dev Returns the TTL of a node, and any records associated with it.
    /// @param node The specified node.
    /// @return ttl of the node.
    function ttl(bytes32 node) public view virtual override returns (uint64) {
        return records[node].ttl;
    }

    /// @dev Returns whether a record has been imported to the registry.
    /// @param node The specified node.
    /// @return Bool if record exists
    function recordExists(
        bytes32 node
    ) public view virtual override returns (bool) {
        return records[node].owner != address(0x0);
    }

    /// @dev Query if an address is an authorized operator for another address.
    /// @param owner The address that owns the records.
    /// @param operator The address that acts on behalf of the owner.
    /// @return True if `operator` is an approved operator for `owner`, false otherwise.
    function isApprovedForAll(
        address owner,
        address operator
    ) external view virtual override returns (bool) {
        return operators[owner][operator];
    }

    function _setOwner(bytes32 node, address owner) internal virtual {
        records[node].owner = owner;
    }

    function _setResolverAndTTL(
        bytes32 node,
        address resolver,
        uint64 ttl
    ) internal {
        if (resolver != records[node].resolver) {
            records[node].resolver = resolver;
            emit NewResolver(node, resolver);
        }

        if (ttl != records[node].ttl) {
            records[node].ttl = ttl;
            emit NewTTL(node, ttl);
        }
    }
}

```

## Appendix B — AktaTextResolver.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.4;

/// @title AktaTextResolver — a minimal, standard ENS resolver (F1 fallback).
/// @notice Implements the standard ENS addr (0x3b3b57de) and text (0x59d1d43c)
///         record interfaces against any ENS registry, here the publisher's
///         own Sepolia registry (contracts/ENSRegistry.sol). Writes are
///         authorised exactly the ENS way: the node's owner in the registry,
///         or an operator the owner approved there. Deployed because the
///         canonical Sepolia .eth registrar does not complete registrations
///         (see ENSRegistry.sol header); the record semantics are unchanged.
interface IENS {
    function owner(bytes32 node) external view returns (address);
    function isApprovedForAll(address owner, address operator) external view returns (bool);
}

contract AktaTextResolver {
    IENS public ens;

    mapping(bytes32 => address) private _addrs;
    mapping(bytes32 => mapping(string => string)) private _texts;

    event AddrChanged(bytes32 indexed node, address a);
    event TextChanged(bytes32 indexed node, string indexed indexedKey, string key, string value);

    constructor(address registry) {
        ens = IENS(registry);
    }

    modifier authorised(bytes32 node) {
        address nodeOwner = ens.owner(node);
        require(nodeOwner == msg.sender || ens.isApprovedForAll(nodeOwner, msg.sender), "not authorised");
        _;
    }

    function setAddr(bytes32 node, address a) external authorised(node) {
        _addrs[node] = a;
        emit AddrChanged(node, a);
    }

    function addr(bytes32 node) external view returns (address) {
        return _addrs[node];
    }

    function setText(bytes32 node, string calldata key, string calldata value) external authorised(node) {
        _texts[node][key] = value;
        emit TextChanged(node, key, key, value);
    }

    function text(bytes32 node, string calldata key) external view returns (string memory) {
        return _texts[node][key];
    }

    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return
            interfaceId == 0x01ffc9a7 || // ERC165
            interfaceId == 0x3b3b57de || // addr(bytes32)
            interfaceId == 0x59d1d43c;   // text(bytes32,string)
    }
}

```
