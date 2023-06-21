// Smart contract helper - Part 6
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Helper6 {
    mapping(uint256 => string) public data;
    
    function setData(uint256 id, string memory value) public {
        data[id] = value;
    }
    
    function getData(uint256 id) public view returns (string memory) {
        return data[id];
    }
}
