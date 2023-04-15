// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title ArtifyNFT
 * @dev Main NFT contract for the ArtifyNFT platform
 * @notice This contract handles NFT minting, metadata management, and royalty distribution
 */
contract ArtifyNFT is 
    ERC721, 
    ERC721URIStorage, 
    ERC721Enumerable, 
    ERC721Burnable, 
    Ownable, 
    Pausable, 
    ReentrancyGuard 
{
    using Counters for Counters.Counter;
    using Strings for uint256;

    // Token ID counter
    Counters.Counter private _tokenIdCounter;
    
    // Base URI for metadata
    string private _baseTokenURI;
    
    // Contract URI for marketplace metadata
    string private _contractURI;
    
    // Royalty information
    struct RoyaltyInfo {
        address recipient;
        uint256 percentage; // Basis points (10000 = 100%)
    }
    
    // Token ID to royalty info mapping
    mapping(uint256 => RoyaltyInfo) private _royalties;
    
    // Creator to token IDs mapping
    mapping(address => uint256[]) private _creatorTokens;
    
    // Token ID to creator mapping
    mapping(uint256 => address) private _tokenCreators;
    
    // Platform fee configuration
    uint256 public platformFeePercentage = 250; // 2.5%
    address public platformFeeRecipient;
    
    // Maximum royalty percentage (10%)
    uint256 public constant MAX_ROYALTY_PERCENTAGE = 1000;
    
    // Events
    event TokenMinted(
        uint256 indexed tokenId,
        address indexed creator,
        address indexed owner,
        string tokenURI,
        uint256 royaltyPercentage
    );
    
    event RoyaltyUpdated(
        uint256 indexed tokenId,
        address indexed recipient,
        uint256 percentage
    );
    
    event PlatformFeeUpdated(
        uint256 oldPercentage,
        uint256 newPercentage,
        address newRecipient
    );
    
    event BaseURIUpdated(string newBaseURI);
    event ContractURIUpdated(string newContractURI);

    /**
     * @dev Constructor
     * @param name Token name
     * @param symbol Token symbol
     * @param baseTokenURI Base URI for token metadata
     * @param contractURI Contract metadata URI
     * @param feeRecipient Platform fee recipient address
     */
    constructor(
        string memory name,
        string memory symbol,
        string memory baseTokenURI,
        string memory contractURI,
        address feeRecipient
    ) ERC721(name, symbol) {
        _baseTokenURI = baseTokenURI;
        _contractURI = contractURI;
        platformFeeRecipient = feeRecipient;
    }

    /**
     * @dev Mint a new NFT
     * @param to Address to mint the token to
     * @param tokenURI URI for the token metadata
     * @param royaltyRecipient Address to receive royalties
     * @param royaltyPercentage Royalty percentage in basis points
     * @return tokenId The ID of the minted token
     */
    function mint(
        address to,
        string memory tokenURI,
        address royaltyRecipient,
        uint256 royaltyPercentage
    ) public whenNotPaused nonReentrant returns (uint256) {
        require(royaltyPercentage <= MAX_ROYALTY_PERCENTAGE, "Royalty too high");
        require(royaltyRecipient != address(0), "Invalid royalty recipient");
        
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        // Set royalty information
        _royalties[tokenId] = RoyaltyInfo({
            recipient: royaltyRecipient,
            percentage: royaltyPercentage
        });
        
        // Track creator
        _tokenCreators[tokenId] = msg.sender;
        _creatorTokens[msg.sender].push(tokenId);
        
        emit TokenMinted(tokenId, msg.sender, to, tokenURI, royaltyPercentage);
        
        return tokenId;
    }

    /**
     * @dev Batch mint multiple NFTs
     * @param to Address to mint tokens to
     * @param tokenURIs Array of URIs for token metadata
     * @param royaltyRecipient Address to receive royalties
     * @param royaltyPercentage Royalty percentage in basis points
     * @return tokenIds Array of minted token IDs
     */
    function batchMint(
        address to,
        string[] memory tokenURIs,
        address royaltyRecipient,
        uint256 royaltyPercentage
    ) public whenNotPaused nonReentrant returns (uint256[] memory) {
        require(tokenURIs.length > 0 && tokenURIs.length <= 50, "Invalid batch size");
        require(royaltyPercentage <= MAX_ROYALTY_PERCENTAGE, "Royalty too high");
        require(royaltyRecipient != address(0), "Invalid royalty recipient");
        
        uint256[] memory tokenIds = new uint256[](tokenURIs.length);
        
        for (uint256 i = 0; i < tokenURIs.length; i++) {
            uint256 tokenId = _tokenIdCounter.current();
            _tokenIdCounter.increment();
            
            _safeMint(to, tokenId);
            _setTokenURI(tokenId, tokenURIs[i]);
            
            // Set royalty information
            _royalties[tokenId] = RoyaltyInfo({
                recipient: royaltyRecipient,
                percentage: royaltyPercentage
            });
            
            // Track creator
            _tokenCreators[tokenId] = msg.sender;
            _creatorTokens[msg.sender].push(tokenId);
            
            tokenIds[i] = tokenId;
            
            emit TokenMinted(tokenId, msg.sender, to, tokenURIs[i], royaltyPercentage);
        }
        
        return tokenIds;
    }

    /**
     * @dev Get royalty information for a token
     * @param tokenId Token ID
     * @return recipient Royalty recipient address
     * @return percentage Royalty percentage in basis points
     */
    function getRoyaltyInfo(uint256 tokenId) public view returns (address recipient, uint256 percentage) {
        RoyaltyInfo memory royalty = _royalties[tokenId];
        return (royalty.recipient, royalty.percentage);
    }

    /**
     * @dev Get creator of a token
     * @param tokenId Token ID
     * @return Creator address
     */
    function getTokenCreator(uint256 tokenId) public view returns (address) {
        return _tokenCreators[tokenId];
    }

    /**
     * @dev Get tokens created by an address
     * @param creator Creator address
     * @return Array of token IDs
     */
    function getCreatorTokens(address creator) public view returns (uint256[] memory) {
        return _creatorTokens[creator];
    }

    /**
     * @dev Get total number of tokens created by an address
     * @param creator Creator address
     * @return Number of tokens created
     */
    function getCreatorTokenCount(address creator) public view returns (uint256) {
        return _creatorTokens[creator].length;
    }

    /**
     * @dev Update royalty information for a token (only creator or owner)
     * @param tokenId Token ID
     * @param recipient New royalty recipient
     * @param percentage New royalty percentage
     */
    function updateRoyalty(
        uint256 tokenId,
        address recipient,
        uint256 percentage
    ) public {
        require(_exists(tokenId), "Token does not exist");
        require(percentage <= MAX_ROYALTY_PERCENTAGE, "Royalty too high");
        require(recipient != address(0), "Invalid royalty recipient");
        
        // Only creator or current owner can update royalty
        require(
            _tokenCreators[tokenId] == msg.sender || ownerOf(tokenId) == msg.sender,
            "Not authorized"
        );
        
        _royalties[tokenId] = RoyaltyInfo({
            recipient: recipient,
            percentage: percentage
        });
        
        emit RoyaltyUpdated(tokenId, recipient, percentage);
    }

    /**
     * @dev Set base URI for token metadata
     * @param baseTokenURI New base URI
     */
    function setBaseURI(string memory baseTokenURI) public onlyOwner {
        _baseTokenURI = baseTokenURI;
        emit BaseURIUpdated(baseTokenURI);
    }

    /**
     * @dev Set contract URI for marketplace metadata
     * @param contractURI New contract URI
     */
    function setContractURI(string memory contractURI) public onlyOwner {
        _contractURI = contractURI;
        emit ContractURIUpdated(contractURI);
    }

    /**
     * @dev Update platform fee configuration
     * @param newPercentage New platform fee percentage
     * @param newRecipient New platform fee recipient
     */
    function updatePlatformFee(uint256 newPercentage, address newRecipient) public onlyOwner {
        require(newPercentage <= 1000, "Platform fee too high"); // Max 10%
        require(newRecipient != address(0), "Invalid fee recipient");
        
        uint256 oldPercentage = platformFeePercentage;
        platformFeePercentage = newPercentage;
        platformFeeRecipient = newRecipient;
        
        emit PlatformFeeUpdated(oldPercentage, newPercentage, newRecipient);
    }

    /**
     * @dev Pause contract (emergency only)
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    /**
     * @dev Get current token ID counter
     * @return Current token ID
     */
    function getCurrentTokenId() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev Get total supply
     * @return Total number of tokens minted
     */
    function totalSupply() public view override returns (uint256) {
        return _tokenIdCounter.current();
    }

    // Override functions
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override(ERC721, ERC721Enumerable) whenNotPaused {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721Enumerable) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    /**
     * @dev Get contract URI for marketplace metadata
     * @return Contract metadata URI
     */
    function contractURI() public view returns (string memory) {
        return _contractURI;
    }
}
