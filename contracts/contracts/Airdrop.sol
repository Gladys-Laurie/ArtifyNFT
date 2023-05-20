// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155Receiver.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "./ArtifyNFT.sol";

/**
 * @title Airdrop
 * @dev Airdrop contract for distributing NFTs to multiple recipients
 * @notice Supports both direct airdrops and merkle tree-based airdrops
 */
contract Airdrop is ReentrancyGuard, Pausable, Ownable, IERC721Receiver, IERC1155Receiver {
    using Counters for Counters.Counter;

    // Airdrop status
    enum AirdropStatus {
        ACTIVE,
        COMPLETED,
        CANCELLED
    }

    // Airdrop type
    enum AirdropType {
        DIRECT,     // Direct distribution to specific addresses
        MERKLE      // Merkle tree-based distribution
    }

    // Airdrop structure
    struct AirdropInfo {
        uint256 airdropId;
        address nftContract;
        uint256 tokenId;
        uint256 totalQuantity;
        uint256 distributedQuantity;
        address creator;
        AirdropType airdropType;
        AirdropStatus status;
        bool isERC1155;
        bytes32 merkleRoot; // For merkle tree airdrops
        uint256 startTime;
        uint256 endTime;
    }

    // Recipient structure for direct airdrops
    struct Recipient {
        address recipient;
        uint256 quantity;
        bool claimed;
    }

    // Counter for airdrop IDs
    Counters.Counter private _airdropIdCounter;

    // Mapping from airdrop ID to airdrop info
    mapping(uint256 => AirdropInfo) public airdrops;

    // Mapping from airdrop ID to recipients (for direct airdrops)
    mapping(uint256 => Recipient[]) public airdropRecipients;

    // Mapping from airdrop ID to recipient address to claimed status
    mapping(uint256 => mapping(address => bool)) public claimed;

    // Platform fee configuration
    uint256 public platformFeePercentage = 100; // 1%
    address public platformFeeRecipient;

    // Maximum recipients per airdrop
    uint256 public constant MAX_RECIPIENTS = 1000;

    // Events
    event AirdropCreated(
        uint256 indexed airdropId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address creator,
        uint256 totalQuantity,
        AirdropType airdropType,
        uint256 startTime,
        uint256 endTime,
        bool isERC1155
    );

    event AirdropClaimed(
        uint256 indexed airdropId,
        address indexed recipient,
        uint256 quantity,
        uint256 timestamp
    );

    event AirdropCompleted(uint256 indexed airdropId);
    event AirdropCancelled(uint256 indexed airdropId);

    event PlatformFeeUpdated(uint256 oldPercentage, uint256 newPercentage, address newRecipient);

    /**
     * @dev Constructor
     * @param feeRecipient Platform fee recipient address
     */
    constructor(address feeRecipient) {
        platformFeeRecipient = feeRecipient;
    }

    /**
     * @dev Create a direct airdrop
     * @param nftContract NFT contract address
     * @param tokenId Token ID to airdrop
     * @param recipients Array of recipient addresses
     * @param quantities Array of quantities for each recipient
     * @param duration Airdrop duration in seconds
     * @param isERC1155 Whether the NFT is ERC1155
     * @return airdropId The ID of the created airdrop
     */
    function createDirectAirdrop(
        address nftContract,
        uint256 tokenId,
        address[] memory recipients,
        uint256[] memory quantities,
        uint256 duration,
        bool isERC1155
    ) external payable whenNotPaused nonReentrant returns (uint256) {
        require(recipients.length > 0 && recipients.length <= MAX_RECIPIENTS, "Invalid recipients count");
        require(recipients.length == quantities.length, "Recipients and quantities length mismatch");

        uint256 totalQuantity = 0;
        for (uint256 i = 0; i < quantities.length; i++) {
            require(quantities[i] > 0, "Quantity must be positive");
            totalQuantity += quantities[i];
        }

        // Check ownership and approval
        if (isERC1155) {
            IERC1155 nft = IERC1155(nftContract);
            require(nft.balanceOf(msg.sender, tokenId) >= totalQuantity, "Insufficient balance");
            require(nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        } else {
            IERC721 nft = IERC721(nftContract);
            require(nft.ownerOf(tokenId) == msg.sender, "Not NFT owner");
            require(nft.getApproved(tokenId) == address(this) || nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        }

        uint256 airdropId = _airdropIdCounter.current();
        _auctionIdCounter.increment();

        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + duration;

        airdrops[airdropId] = AirdropInfo({
            airdropId: airdropId,
            nftContract: nftContract,
            tokenId: tokenId,
            totalQuantity: totalQuantity,
            distributedQuantity: 0,
            creator: msg.sender,
            airdropType: AirdropType.DIRECT,
            status: AirdropStatus.ACTIVE,
            isERC1155: isERC1155,
            merkleRoot: bytes32(0),
            startTime: startTime,
            endTime: endTime
        });

        // Store recipients
        for (uint256 i = 0; i < recipients.length; i++) {
            airdropRecipients[airdropId].push(Recipient({
                recipient: recipients[i],
                quantity: quantities[i],
                claimed: false
            }));
        }

        // Transfer NFTs to airdrop contract
        if (isERC1155) {
            IERC1155(nftContract).safeTransferFrom(msg.sender, address(this), tokenId, totalQuantity, "");
        } else {
            // For ERC721, we need to transfer individual tokens
            for (uint256 i = 0; i < totalQuantity; i++) {
                IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);
            }
        }

        emit AirdropCreated(airdropId, nftContract, tokenId, msg.sender, totalQuantity, AirdropType.DIRECT, startTime, endTime, isERC1155);

        return airdropId;
    }

    /**
     * @dev Create a merkle tree airdrop
     * @param nftContract NFT contract address
     * @param tokenId Token ID to airdrop
     * @param totalQuantity Total quantity to distribute
     * @param merkleRoot Merkle root of the distribution tree
     * @param duration Airdrop duration in seconds
     * @param isERC1155 Whether the NFT is ERC1155
     * @return airdropId The ID of the created airdrop
     */
    function createMerkleAirdrop(
        address nftContract,
        uint256 tokenId,
        uint256 totalQuantity,
        bytes32 merkleRoot,
        uint256 duration,
        bool isERC1155
    ) external payable whenNotPaused nonReentrant returns (uint256) {
        require(totalQuantity > 0, "Total quantity must be positive");
        require(merkleRoot != bytes32(0), "Invalid merkle root");

        // Check ownership and approval
        if (isERC1155) {
            IERC1155 nft = IERC1155(nftContract);
            require(nft.balanceOf(msg.sender, tokenId) >= totalQuantity, "Insufficient balance");
            require(nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        } else {
            IERC721 nft = IERC721(nftContract);
            require(nft.ownerOf(tokenId) == msg.sender, "Not NFT owner");
            require(nft.getApproved(tokenId) == address(this) || nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        }

        uint256 airdropId = _auctionIdCounter.current();
        _auctionIdCounter.increment();

        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + duration;

        airdrops[airdropId] = AirdropInfo({
            airdropId: airdropId,
            nftContract: nftContract,
            tokenId: tokenId,
            totalQuantity: totalQuantity,
            distributedQuantity: 0,
            creator: msg.sender,
            airdropType: AirdropType.MERKLE,
            status: AirdropStatus.ACTIVE,
            isERC1155: isERC1155,
            merkleRoot: merkleRoot,
            startTime: startTime,
            endTime: endTime
        });

        // Transfer NFTs to airdrop contract
        if (isERC1155) {
            IERC1155(nftContract).safeTransferFrom(msg.sender, address(this), tokenId, totalQuantity, "");
        } else {
            // For ERC721, we need to transfer individual tokens
            for (uint256 i = 0; i < totalQuantity; i++) {
                IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);
            }
        }

        emit AirdropCreated(airdropId, nftContract, tokenId, msg.sender, totalQuantity, AirdropType.MERKLE, startTime, endTime, isERC1155);

        return airdropId;
    }

    /**
     * @dev Claim from a direct airdrop
     * @param airdropId Airdrop ID
     */
    function claimDirectAirdrop(uint256 airdropId) external whenNotPaused nonReentrant {
        AirdropInfo storage airdrop = airdrops[airdropId];
        require(airdrop.status == AirdropStatus.ACTIVE, "Airdrop not active");
        require(airdrop.auctionType == AirdropType.DIRECT, "Not a direct airdrop");
        require(block.timestamp >= airdrop.startTime && block.timestamp <= airdrop.endTime, "Airdrop not active");
        require(!claimed[airdropId][msg.sender], "Already claimed");

        // Find recipient
        uint256 recipientIndex = 0;
        bool found = false;
        for (uint256 i = 0; i < airdropRecipients[airdropId].length; i++) {
            if (airdropRecipients[airdropId][i].recipient == msg.sender) {
                recipientIndex = i;
                found = true;
                break;
            }
        }
        require(found, "Not eligible for airdrop");

        Recipient storage recipient = airdropRecipients[airdropId][recipientIndex];
        require(!recipient.claimed, "Already claimed");

        recipient.claimed = true;
        claimed[airdropId][msg.sender] = true;
        airdrop.distributedQuantity += recipient.quantity;

        // Transfer NFT to recipient
        if (airdrop.isERC1155) {
            IERC1155(airdrop.nftContract).safeTransferFrom(address(this), msg.sender, airdrop.tokenId, recipient.quantity, "");
        } else {
            IERC721(airdrop.nftContract).transferFrom(address(this), msg.sender, airdrop.tokenId);
        }

        emit AirdropClaimed(airdropId, msg.sender, recipient.quantity, block.timestamp);

        // Check if airdrop is completed
        if (airdrop.distributedQuantity >= airdrop.totalQuantity) {
            airdrop.status = AirdropStatus.COMPLETED;
            emit AirdropCompleted(airdropId);
        }
    }

    /**
     * @dev Claim from a merkle airdrop
     * @param airdropId Airdrop ID
     * @param quantity Quantity to claim
     * @param merkleProof Merkle proof for the claim
     */
    function claimMerkleAirdrop(
        uint256 airdropId,
        uint256 quantity,
        bytes32[] calldata merkleProof
    ) external whenNotPaused nonReentrant {
        AirdropInfo storage airdrop = airdrops[airdropId];
        require(airdrop.status == AirdropStatus.ACTIVE, "Airdrop not active");
        require(airdrop.auctionType == AirdropType.MERKLE, "Not a merkle airdrop");
        require(block.timestamp >= airdrop.startTime && block.timestamp <= airdrop.endTime, "Airdrop not active");
        require(!claimed[airdropId][msg.sender], "Already claimed");
        require(quantity > 0, "Quantity must be positive");

        // Verify merkle proof
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender, quantity));
        require(MerkleProof.verify(merkleProof, airdrop.merkleRoot, leaf), "Invalid merkle proof");

        claimed[airdropId][msg.sender] = true;
        airdrop.distributedQuantity += quantity;

        // Transfer NFT to recipient
        if (airdrop.isERC1155) {
            IERC1155(airdrop.nftContract).safeTransferFrom(address(this), msg.sender, airdrop.tokenId, quantity, "");
        } else {
            IERC721(airdrop.nftContract).transferFrom(address(this), msg.sender, airdrop.tokenId);
        }

        emit AirdropClaimed(airdropId, msg.sender, quantity, block.timestamp);

        // Check if airdrop is completed
        if (airdrop.distributedQuantity >= airdrop.totalQuantity) {
            airdrop.status = AirdropStatus.COMPLETED;
            emit AirdropCompleted(airdropId);
        }
    }

    /**
     * @dev Cancel an airdrop (only creator or owner)
     * @param airdropId Airdrop ID
     */
    function cancelAirdrop(uint256 airdropId) external whenNotPaused nonReentrant {
        AirdropInfo storage airdrop = airdrops[airdropId];
        require(airdrop.status == AirdropStatus.ACTIVE, "Airdrop not active");
        require(msg.sender == airdrop.creator || msg.sender == owner(), "Not authorized");

        airdrop.status = AirdropStatus.CANCELLED;

        // Return remaining NFTs to creator
        uint256 remainingQuantity = airdrop.totalQuantity - airdrop.distributedQuantity;
        if (remainingQuantity > 0) {
            if (airdrop.isERC1155) {
                IERC1155(airdrop.nftContract).safeTransferFrom(address(this), airdrop.creator, airdrop.tokenId, remainingQuantity, "");
            } else {
                // For ERC721, we need to transfer individual tokens
                for (uint256 i = 0; i < remainingQuantity; i++) {
                    IERC721(airdrop.nftContract).transferFrom(address(this), airdrop.creator, airdrop.tokenId);
                }
            }
        }

        emit AirdropCancelled(airdropId);
    }

    /**
     * @dev Get airdrop information
     * @param airdropId Airdrop ID
     * @return Airdrop information
     */
    function getAirdrop(uint256 airdropId) external view returns (AirdropInfo memory) {
        return airdrops[airdropId];
    }

    /**
     * @dev Get recipients for a direct airdrop
     * @param airdropId Airdrop ID
     * @return Array of recipients
     */
    function getAirdropRecipients(uint256 airdropId) external view returns (Recipient[] memory) {
        return airdropRecipients[airdropId];
    }

    /**
     * @dev Check if address has claimed from airdrop
     * @param airdropId Airdrop ID
     * @param recipient Recipient address
     * @return True if claimed
     */
    function hasClaimed(uint256 airdropId, address recipient) external view returns (bool) {
        return claimed[airdropId][recipient];
    }

    /**
     * @dev Update platform fee configuration
     * @param newPercentage New platform fee percentage
     * @param newRecipient New platform fee recipient
     */
    function updatePlatformFee(uint256 newPercentage, address newRecipient) external onlyOwner {
        require(newPercentage <= 500, "Platform fee too high"); // Max 5%
        require(newRecipient != address(0), "Invalid fee recipient");

        uint256 oldPercentage = platformFeePercentage;
        platformFeePercentage = newPercentage;
        platformFeeRecipient = newRecipient;

        emit PlatformFeeUpdated(oldPercentage, newPercentage, newRecipient);
    }

    /**
     * @dev Pause contract (emergency only)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    // ERC721 Receiver implementation
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return this.onERC721Received.selector;
    }

    // ERC1155 Receiver implementation
    function onERC1155Received(
        address,
        address,
        uint256,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return this.onERC1155Received.selector;
    }

    function onERC1155BatchReceived(
        address,
        address,
        uint256[] calldata,
        uint256[] calldata,
        bytes calldata
    ) external pure override returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }

    function supportsInterface(bytes4 interfaceId) external pure override returns (bool) {
        return interfaceId == type(IERC721Receiver).interfaceId ||
               interfaceId == type(IERC1155Receiver).interfaceId;
    }

    /**
     * @dev Emergency withdraw function (owner only)
     */
    function emergencyWithdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}
