// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title DemoToken — the staged subject for the AKTA solo demo (Sepolia).
/// A minimal ERC-20 whose mint authority is held by its owner at issuance.
/// The AKTA demo issues a NEGATIVE (DANGER) verdict over this token with the
/// sealed state {authorities: [owner], mintAuthority: held, lpPresent:
/// false}; the authority is then EXERCISED (a large mint), the sealed state
/// changes, and the frozen resolution rule (§1.4, state leg) resolves the
/// verdict CONFIRMED. Every step is our own construction on testnet.
/// (An earlier draft staged a mint as the state change; that was wrong —
/// total supply is outside the seal (F8) and a mint changes no sealed
/// variable. The authority-set transfer is the change the rule sees.)
contract DemoToken {
    string public name = "AKTA Demo Subject";
    string public symbol = "ADS";
    uint8 public decimals = 18;
    uint256 public totalSupply;
    address public owner;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 amount);
    event Approval(address indexed owner_, address indexed spender, uint256 amount);

    constructor() {
        owner = msg.sender;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "balance");
        require(allowance[from][msg.sender] >= amount, "allowance");
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }

    /// Transfer the authority set to a new address. This is the staged
    /// sealed-state change the demo resolution turns on: the authority set
    /// (§5 sealed variable 1) at the resolution block differs from the set
    /// the verdict assessed at issuance.
    function transferOwnership(address newOwner) external {
        require(msg.sender == owner, "not authority");
        owner = newOwner;
    }

    /// The mint authority, held by the owner.
    function mint(address to, uint256 amount) external {
        require(msg.sender == owner, "not authority");
        balanceOf[to] += amount;
        totalSupply += amount;
        emit Transfer(address(0), to, amount);
    }
}
