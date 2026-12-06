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
