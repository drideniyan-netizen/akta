// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

interface IRegistryOwner {
    function getOwner(uint256 anyId) external view returns (address);
}

/// @title AktaV2Resolver — single-name resolver for akta.navipal.eth on ENSv2.
/// Write access follows the live owner of the `akta` entry in its
/// PermissionedRegistry subregistry (checked dynamically on every write).
/// Read interface is the classic resolver surface (text/addr) that
/// universal resolvers and indexers have called for years.
contract AktaV2Resolver {
    IRegistryOwner public immutable SUBREGISTRY;
    uint256 public immutable LABEL_ID;
    bytes32 public immutable NODE;

    mapping(bytes32 => mapping(string => string)) private _texts;
    mapping(bytes32 => address) private _addrs;

    event TextChanged(bytes32 indexed node, string indexed indexedKey, string key, string value);
    event AddrChanged(bytes32 indexed node, address a);

    constructor(address subregistry, uint256 labelId, bytes32 node) {
        SUBREGISTRY = IRegistryOwner(subregistry);
        LABEL_ID = labelId;
        NODE = node;
    }

    function _authorised(bytes32 node) internal view returns (bool) {
        return node == NODE && msg.sender == SUBREGISTRY.getOwner(LABEL_ID);
    }

    function setText(bytes32 node, string calldata key, string calldata value) external {
        require(_authorised(node), "not authorised");
        _texts[node][key] = value;
        emit TextChanged(node, key, key, value);
    }

    function text(bytes32 node, string calldata key) external view returns (string memory) {
        return _texts[node][key];
    }

    function setAddr(bytes32 node, address a) external {
        require(_authorised(node), "not authorised");
        _addrs[node] = a;
        emit AddrChanged(node, a);
    }

    function addr(bytes32 node) external view returns (address) {
        return _addrs[node];
    }

    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return
            interfaceId == 0x01ffc9a7 || // ERC165
            interfaceId == 0x59d1d43c || // text records
            interfaceId == 0x3b3b57de; // addr record
    }
}
