// Smart contract helper - Part 3
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Helper3 {
    mapping(uint256 => string) public data;
    
    function setData(uint256 id, string memory value) public {
        data[id] = value;
    }
    
    function getData(uint256 id) public view returns (string memory) {
        return data[id];
    }
}
