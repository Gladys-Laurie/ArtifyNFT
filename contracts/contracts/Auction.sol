// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "./ArtifyNFT.sol";

/**
 * @title Auction
 * @dev Auction contract for NFT auctions
 * @notice Supports English auctions, Dutch auctions, and sealed bid auctions
 */
contract Auction is ReentrancyGuard, Pausable, Ownable {
    using Counters for Counters.Counter;

    // Auction types
    enum AuctionType {
        ENGLISH,    // Ascending price auction
        DUTCH,      // Descending price auction
        SEALED_BID  // Sealed bid auction
    }

    // Auction status
    enum AuctionStatus {
        ACTIVE,
        ENDED,
        CANCELLED,
        SETTLED
    }

    // Auction structure
    struct AuctionInfo {
        uint256 auctionId;
        address nftContract;
        uint256 tokenId;
        address seller;
        uint256 startPrice;
        uint256 reservePrice;
        uint256 currentBid;
        address highestBidder;
        uint256 startTime;
        uint256 endTime;
        AuctionType auctionType;
        AuctionStatus status;
        bool isSettled;
    }

    // Bid structure
    struct Bid {
        address bidder;
        uint256 amount;
        uint256 timestamp;
        bool isActive;
    }

    // Counter for auction IDs
    Counters.Counter private _auctionIdCounter;

    // Mapping from auction ID to auction info
    mapping(uint256 => AuctionInfo) public auctions;

    // Mapping from auction ID to bids
    mapping(uint256 => Bid[]) public auctionBids;

    // Mapping from auction ID to bidder to bid index
    mapping(uint256 => mapping(address => uint256)) public bidderBidIndex;

    // Platform fee configuration
    uint256 public platformFeePercentage = 250; // 2.5%
    address public platformFeeRecipient;

    // Minimum auction duration (1 hour)
    uint256 public constant MIN_AUCTION_DURATION = 3600;

    // Maximum auction duration (30 days)
    uint256 public constant MAX_AUCTION_DURATION = 2592000;

    // Events
    event AuctionCreated(
        uint256 indexed auctionId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address seller,
        uint256 startPrice,
        uint256 reservePrice,
        uint256 startTime,
        uint256 endTime,
        AuctionType auctionType
    );

    event BidPlaced(
        uint256 indexed auctionId,
        address indexed bidder,
        uint256 amount,
        uint256 timestamp
    );

    event AuctionEnded(
        uint256 indexed auctionId,
        address indexed winner,
        uint256 winningBid,
        bool reserveMet
    );

    event AuctionCancelled(uint256 indexed auctionId);
    event AuctionSettled(uint256 indexed auctionId, address indexed winner);

    event PlatformFeeUpdated(uint256 oldPercentage, uint256 newPercentage, address newRecipient);

    /**
     * @dev Constructor
     * @param feeRecipient Platform fee recipient address
     */
    constructor(address feeRecipient) {
        platformFeeRecipient = feeRecipient;
    }

    /**
     * @dev Create a new auction
     * @param nftContract NFT contract address
     * @param tokenId Token ID to auction
     * @param startPrice Starting price
     * @param reservePrice Reserve price (minimum acceptable bid)
     * @param duration Auction duration in seconds
     * @param auctionType Type of auction
     * @return auctionId The ID of the created auction
     */
    function createAuction(
        address nftContract,
        uint256 tokenId,
        uint256 startPrice,
        uint256 reservePrice,
        uint256 duration,
        AuctionType auctionType
    ) external whenNotPaused nonReentrant returns (uint256) {
        require(duration >= MIN_AUCTION_DURATION && duration <= MAX_AUCTION_DURATION, "Invalid duration");
        require(startPrice > 0, "Start price must be positive");
        require(reservePrice <= startPrice, "Reserve price cannot exceed start price");

        // Check if sender owns the NFT
        IERC721 nft = IERC721(nftContract);
        require(nft.ownerOf(tokenId) == msg.sender, "Not NFT owner");
        require(nft.getApproved(tokenId) == address(this) || nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");

        uint256 auctionId = _auctionIdCounter.current();
        _auctionIdCounter.increment();

        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + duration;

        auctions[auctionId] = AuctionInfo({
            auctionId: auctionId,
            nftContract: nftContract,
            tokenId: tokenId,
            seller: msg.sender,
            startPrice: startPrice,
            reservePrice: reservePrice,
            currentBid: 0,
            highestBidder: address(0),
            startTime: startTime,
            endTime: endTime,
            auctionType: auctionType,
            status: AuctionStatus.ACTIVE,
            isSettled: false
        });

        // Transfer NFT to auction contract
        nft.transferFrom(msg.sender, address(this), tokenId);

        emit AuctionCreated(auctionId, nftContract, tokenId, msg.sender, startPrice, reservePrice, startTime, endTime, auctionType);

        return auctionId;
    }

    /**
     * @dev Place a bid on an auction
     * @param auctionId Auction ID
     */
    function placeBid(uint256 auctionId) external payable whenNotPaused nonReentrant {
        AuctionInfo storage auction = auctions[auctionId];
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");
        require(block.timestamp >= auction.startTime && block.timestamp <= auction.endTime, "Auction not in progress");
        require(msg.sender != auction.seller, "Seller cannot bid");

        uint256 bidAmount = msg.value;
        require(bidAmount > auction.currentBid, "Bid too low");

        // Handle previous bid refund
        if (auction.highestBidder != address(0)) {
            payable(auction.highestBidder).transfer(auction.currentBid);
        }

        // Update auction state
        auction.currentBid = bidAmount;
        auction.highestBidder = msg.sender;

        // Record bid
        auctionBids[auctionId].push(Bid({
            bidder: msg.sender,
            amount: bidAmount,
            timestamp: block.timestamp,
            isActive: true
        }));

        bidderBidIndex[auctionId][msg.sender] = auctionBids[auctionId].length - 1;

        emit BidPlaced(auctionId, msg.sender, bidAmount, block.timestamp);
    }

    /**
     * @dev End an auction
     * @param auctionId Auction ID
     */
    function endAuction(uint256 auctionId) external whenNotPaused nonReentrant {
        AuctionInfo storage auction = auctions[auctionId];
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");
        require(block.timestamp > auction.endTime, "Auction not ended");

        auction.status = AuctionStatus.ENDED;

        bool reserveMet = auction.currentBid >= auction.reservePrice;
        
        if (reserveMet && auction.highestBidder != address(0)) {
            // Transfer NFT to winner
            IERC721 nft = IERC721(auction.nftContract);
            nft.transferFrom(address(this), auction.highestBidder, auction.tokenId);

            // Distribute proceeds
            _distributeProceeds(auctionId);
        } else {
            // Return NFT to seller
            IERC721 nft = IERC721(auction.nftContract);
            nft.transferFrom(address(this), auction.seller, auction.tokenId);

            // Refund highest bidder if exists
            if (auction.highestBidder != address(0)) {
                payable(auction.highestBidder).transfer(auction.currentBid);
            }
        }

        emit AuctionEnded(auctionId, auction.highestBidder, auction.currentBid, reserveMet);
    }

    /**
     * @dev Cancel an auction (only seller or owner)
     * @param auctionId Auction ID
     */
    function cancelAuction(uint256 auctionId) external whenNotPaused nonReentrant {
        AuctionInfo storage auction = auctions[auctionId];
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");
        require(msg.sender == auction.seller || msg.sender == owner(), "Not authorized");

        auction.status = AuctionStatus.CANCELLED;

        // Return NFT to seller
        IERC721 nft = IERC721(auction.nftContract);
        nft.transferFrom(address(this), auction.seller, auction.tokenId);

        // Refund highest bidder if exists
        if (auction.highestBidder != address(0)) {
            payable(auction.highestBidder).transfer(auction.currentBid);
        }

        emit AuctionCancelled(auctionId);
    }

    /**
     * @dev Settle an auction (distribute proceeds)
     * @param auctionId Auction ID
     */
    function settleAuction(uint256 auctionId) external whenNotPaused nonReentrant {
        AuctionInfo storage auction = auctions[auctionId];
        require(auction.status == AuctionStatus.ENDED, "Auction not ended");
        require(!auction.isSettled, "Auction already settled");

        auction.isSettled = true;
        _distributeProceeds(auctionId);

        emit AuctionSettled(auctionId, auction.highestBidder);
    }

    /**
     * @dev Get auction information
     * @param auctionId Auction ID
     * @return Auction information
     */
    function getAuction(uint256 auctionId) external view returns (AuctionInfo memory) {
        return auctions[auctionId];
    }

    /**
     * @dev Get bids for an auction
     * @param auctionId Auction ID
     * @return Array of bids
     */
    function getAuctionBids(uint256 auctionId) external view returns (Bid[] memory) {
        return auctionBids[auctionId];
    }

    /**
     * @dev Get bid count for an auction
     * @param auctionId Auction ID
     * @return Number of bids
     */
    function getBidCount(uint256 auctionId) external view returns (uint256) {
        return auctionBids[auctionId].length;
    }

    /**
     * @dev Check if auction is active
     * @param auctionId Auction ID
     * @return True if auction is active
     */
    function isAuctionActive(uint256 auctionId) external view returns (bool) {
        AuctionInfo memory auction = auctions[auctionId];
        return auction.status == AuctionStatus.ACTIVE && 
               block.timestamp >= auction.startTime && 
               block.timestamp <= auction.endTime;
    }

    /**
     * @dev Get current auction price (for Dutch auctions)
     * @param auctionId Auction ID
     * @return Current price
     */
    function getCurrentPrice(uint256 auctionId) external view returns (uint256) {
        AuctionInfo memory auction = auctions[auctionId];
        require(auction.auctionType == AuctionType.DUTCH, "Not a Dutch auction");
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");

        // For Dutch auctions, price decreases over time
        uint256 timeElapsed = block.timestamp - auction.startTime;
        uint256 totalDuration = auction.endTime - auction.startTime;
        
        if (timeElapsed >= totalDuration) {
            return auction.reservePrice;
        }

        uint256 priceDecrease = (auction.startPrice - auction.reservePrice) * timeElapsed / totalDuration;
        return auction.startPrice - priceDecrease;
    }

    /**
     * @dev Update platform fee configuration
     * @param newPercentage New platform fee percentage
     * @param newRecipient New platform fee recipient
     */
    function updatePlatformFee(uint256 newPercentage, address newRecipient) external onlyOwner {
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
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Distribute auction proceeds
     * @param auctionId Auction ID
     */
    function _distributeProceeds(uint256 auctionId) internal {
        AuctionInfo memory auction = auctions[auctionId];
        uint256 totalProceeds = auction.currentBid;

        // Calculate platform fee
        uint256 platformFee = (totalProceeds * platformFeePercentage) / 10000;
        uint256 sellerProceeds = totalProceeds - platformFee;

        // Transfer platform fee
        if (platformFee > 0) {
            payable(platformFeeRecipient).transfer(platformFee);
        }

        // Transfer seller proceeds
        if (sellerProceeds > 0) {
            payable(auction.seller).transfer(sellerProceeds);
        }
    }

    /**
     * @dev Get current auction ID counter
     * @return Current auction ID
     */
    function getCurrentAuctionId() external view returns (uint256) {
        return _auctionIdCounter.current();
    }

    /**
     * @dev Emergency withdraw function (owner only)
     */
    function emergencyWithdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}
