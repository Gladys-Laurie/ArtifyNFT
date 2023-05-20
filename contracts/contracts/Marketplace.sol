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
import "./ArtifyNFT.sol";

/**
 * @title Marketplace
 * @dev Marketplace contract for NFT trading
 * @notice Supports fixed price listings, offers, and secondary market trading
 */
contract Marketplace is ReentrancyGuard, Pausable, Ownable, IERC721Receiver, IERC1155Receiver {
    using Counters for Counters.Counter;

    // Listing status
    enum ListingStatus {
        ACTIVE,
        SOLD,
        CANCELLED
    }

    // Offer status
    enum OfferStatus {
        ACTIVE,
        ACCEPTED,
        CANCELLED,
        EXPIRED
    }

    // Listing structure
    struct Listing {
        uint256 listingId;
        address nftContract;
        uint256 tokenId;
        address seller;
        uint256 price;
        uint256 quantity; // For ERC1155
        uint256 startTime;
        uint256 endTime;
        ListingStatus status;
        bool isERC1155;
    }

    // Offer structure
    struct Offer {
        uint256 offerId;
        address nftContract;
        uint256 tokenId;
        address offerer;
        uint256 amount;
        uint256 quantity; // For ERC1155
        uint256 expirationTime;
        OfferStatus status;
        bool isERC1155;
    }

    // Counter for listing IDs
    Counters.Counter private _listingIdCounter;

    // Counter for offer IDs
    Counters.Counter private _offerIdCounter;

    // Mapping from listing ID to listing info
    mapping(uint256 => Listing) public listings;

    // Mapping from offer ID to offer info
    mapping(uint256 => Offer) public offers;

    // Mapping from NFT contract and token ID to active listing
    mapping(address => mapping(uint256 => uint256)) public activeListings;

    // Platform fee configuration
    uint256 public platformFeePercentage = 250; // 2.5%
    address public platformFeeRecipient;

    // Minimum listing duration (1 hour)
    uint256 public constant MIN_LISTING_DURATION = 3600;

    // Maximum listing duration (365 days)
    uint256 public constant MAX_LISTING_DURATION = 31536000;

    // Events
    event ListingCreated(
        uint256 indexed listingId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address seller,
        uint256 price,
        uint256 quantity,
        uint256 startTime,
        uint256 endTime,
        bool isERC1155
    );

    event ListingUpdated(
        uint256 indexed listingId,
        uint256 newPrice,
        uint256 newEndTime
    );

    event ListingCancelled(uint256 indexed listingId);
    event ListingSold(uint256 indexed listingId, address indexed buyer, uint256 price);

    event OfferCreated(
        uint256 indexed offerId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address offerer,
        uint256 amount,
        uint256 quantity,
        uint256 expirationTime,
        bool isERC1155
    );

    event OfferAccepted(uint256 indexed offerId, address indexed seller);
    event OfferCancelled(uint256 indexed offerId);

    event PlatformFeeUpdated(uint256 oldPercentage, uint256 newPercentage, address newRecipient);

    /**
     * @dev Constructor
     * @param feeRecipient Platform fee recipient address
     */
    constructor(address feeRecipient) {
        platformFeeRecipient = feeRecipient;
    }

    /**
     * @dev Create a listing for an NFT
     * @param nftContract NFT contract address
     * @param tokenId Token ID to list
     * @param price Listing price
     * @param quantity Quantity to list (for ERC1155)
     * @param duration Listing duration in seconds
     * @param isERC1155 Whether the NFT is ERC1155
     * @return listingId The ID of the created listing
     */
    function createListing(
        address nftContract,
        uint256 tokenId,
        uint256 price,
        uint256 quantity,
        uint256 duration,
        bool isERC1155
    ) external whenNotPaused nonReentrant returns (uint256) {
        require(price > 0, "Price must be positive");
        require(quantity > 0, "Quantity must be positive");
        require(duration >= MIN_LISTING_DURATION && duration <= MAX_LISTING_DURATION, "Invalid duration");

        // Check if there's already an active listing for this NFT
        require(activeListings[nftContract][tokenId] == 0, "NFT already listed");

        // Check ownership and approval
        if (isERC1155) {
            IERC1155 nft = IERC1155(nftContract);
            require(nft.balanceOf(msg.sender, tokenId) >= quantity, "Insufficient balance");
            require(nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        } else {
            IERC721 nft = IERC721(nftContract);
            require(nft.ownerOf(tokenId) == msg.sender, "Not NFT owner");
            require(nft.getApproved(tokenId) == address(this) || nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        }

        uint256 listingId = _listingIdCounter.current();
        _listingIdCounter.increment();

        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + duration;

        listings[listingId] = Listing({
            listingId: listingId,
            nftContract: nftContract,
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            quantity: quantity,
            startTime: startTime,
            endTime: endTime,
            status: ListingStatus.ACTIVE,
            isERC1155: isERC1155
        });

        // Set active listing
        activeListings[nftContract][tokenId] = listingId;

        // Transfer NFT to marketplace contract
        if (isERC1155) {
            IERC1155(nftContract).safeTransferFrom(msg.sender, address(this), tokenId, quantity, "");
        } else {
            IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);
        }

        emit ListingCreated(listingId, nftContract, tokenId, msg.sender, price, quantity, startTime, endTime, isERC1155);

        return listingId;
    }

    /**
     * @dev Buy an NFT from a listing
     * @param listingId Listing ID
     */
    function buyNFT(uint256 listingId) external payable whenNotPaused nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.status == ListingStatus.ACTIVE, "Listing not active");
        require(block.timestamp >= listing.startTime && block.timestamp <= listing.endTime, "Listing expired");
        require(msg.value >= listing.price, "Insufficient payment");

        listing.status = ListingStatus.SOLD;

        // Clear active listing
        activeListings[listing.nftContract][listing.tokenId] = 0;

        // Transfer NFT to buyer
        if (listing.isERC1155) {
            IERC1155(listing.nftContract).safeTransferFrom(address(this), msg.sender, listing.tokenId, listing.quantity, "");
        } else {
            IERC721(listing.nftContract).transferFrom(address(this), msg.sender, listing.tokenId);
        }

        // Distribute proceeds
        _distributeProceeds(listingId, listing.price, listing.seller);

        emit ListingSold(listingId, msg.sender, listing.price);
    }

    /**
     * @dev Update a listing
     * @param listingId Listing ID
     * @param newPrice New price
     * @param newEndTime New end time
     */
    function updateListing(
        uint256 listingId,
        uint256 newPrice,
        uint256 newEndTime
    ) external whenNotPaused {
        Listing storage listing = listings[listingId];
        require(listing.status == ListingStatus.ACTIVE, "Listing not active");
        require(listing.seller == msg.sender, "Not listing seller");
        require(newPrice > 0, "Price must be positive");
        require(newEndTime > block.timestamp, "End time must be in future");

        listing.price = newPrice;
        listing.endTime = newEndTime;

        emit ListingUpdated(listingId, newPrice, newEndTime);
    }

    /**
     * @dev Cancel a listing
     * @param listingId Listing ID
     */
    function cancelListing(uint256 listingId) external whenNotPaused nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.status == ListingStatus.ACTIVE, "Listing not active");
        require(listing.seller == msg.sender || msg.sender == owner(), "Not authorized");

        listing.status = ListingStatus.CANCELLED;

        // Clear active listing
        activeListings[listing.nftContract][listing.tokenId] = 0;

        // Return NFT to seller
        if (listing.isERC1155) {
            IERC1155(listing.nftContract).safeTransferFrom(address(this), listing.seller, listing.tokenId, listing.quantity, "");
        } else {
            IERC721(listing.nftContract).transferFrom(address(this), listing.seller, listing.tokenId);
        }

        emit ListingCancelled(listingId);
    }

    /**
     * @dev Create an offer for an NFT
     * @param nftContract NFT contract address
     * @param tokenId Token ID
     * @param amount Offer amount
     * @param quantity Quantity to offer for (for ERC1155)
     * @param expirationTime Offer expiration time
     * @param isERC1155 Whether the NFT is ERC1155
     * @return offerId The ID of the created offer
     */
    function createOffer(
        address nftContract,
        uint256 tokenId,
        uint256 amount,
        uint256 quantity,
        uint256 expirationTime,
        bool isERC1155
    ) external payable whenNotPaused nonReentrant returns (uint256) {
        require(amount > 0, "Amount must be positive");
        require(quantity > 0, "Quantity must be positive");
        require(expirationTime > block.timestamp, "Expiration time must be in future");
        require(msg.value >= amount, "Insufficient payment");

        uint256 offerId = _offerIdCounter.current();
        _offerIdCounter.increment();

        offers[offerId] = Offer({
            offerId: offerId,
            nftContract: nftContract,
            tokenId: tokenId,
            offerer: msg.sender,
            amount: amount,
            quantity: quantity,
            expirationTime: expirationTime,
            status: OfferStatus.ACTIVE,
            isERC1155: isERC1155
        });

        emit OfferCreated(offerId, nftContract, tokenId, msg.sender, amount, quantity, expirationTime, isERC1155);

        return offerId;
    }

    /**
     * @dev Accept an offer
     * @param offerId Offer ID
     */
    function acceptOffer(uint256 offerId) external whenNotPaused nonReentrant {
        Offer storage offer = offers[offerId];
        require(offer.status == OfferStatus.ACTIVE, "Offer not active");
        require(block.timestamp <= offer.expirationTime, "Offer expired");

        // Check ownership
        if (offer.isERC1155) {
            IERC1155 nft = IERC1155(offer.nftContract);
            require(nft.balanceOf(msg.sender, offer.tokenId) >= offer.quantity, "Insufficient balance");
            require(nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        } else {
            IERC721 nft = IERC721(offer.nftContract);
            require(nft.ownerOf(offer.tokenId) == msg.sender, "Not NFT owner");
            require(nft.getApproved(offer.tokenId) == address(this) || nft.isApprovedForAll(msg.sender, address(this)), "Contract not approved");
        }

        offer.status = OfferStatus.ACCEPTED;

        // Transfer NFT to offerer
        if (offer.isERC1155) {
            IERC1155(offer.nftContract).safeTransferFrom(msg.sender, offer.offerer, offer.tokenId, offer.quantity, "");
        } else {
            IERC721(offer.nftContract).transferFrom(msg.sender, offer.offerer, offer.tokenId);
        }

        // Distribute proceeds
        _distributeOfferProceeds(offerId, offer.amount, msg.sender);

        emit OfferAccepted(offerId, msg.sender);
    }

    /**
     * @dev Cancel an offer
     * @param offerId Offer ID
     */
    function cancelOffer(uint256 offerId) external whenNotPaused nonReentrant {
        Offer storage offer = offers[offerId];
        require(offer.status == OfferStatus.ACTIVE, "Offer not active");
        require(offer.offerer == msg.sender, "Not offer creator");

        offer.status = OfferStatus.CANCELLED;

        // Refund offerer
        payable(offer.offerer).transfer(offer.amount);

        emit OfferCancelled(offerId);
    }

    /**
     * @dev Get listing information
     * @param listingId Listing ID
     * @return Listing information
     */
    function getListing(uint256 listingId) external view returns (Listing memory) {
        return listings[listingId];
    }

    /**
     * @dev Get offer information
     * @param offerId Offer ID
     * @return Offer information
     */
    function getOffer(uint256 offerId) external view returns (Offer memory) {
        return offers[offerId];
    }

    /**
     * @dev Get active listing for an NFT
     * @param nftContract NFT contract address
     * @param tokenId Token ID
     * @return Listing ID (0 if no active listing)
     */
    function getActiveListing(address nftContract, uint256 tokenId) external view returns (uint256) {
        return activeListings[nftContract][tokenId];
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
     * @dev Distribute listing proceeds
     * @param listingId Listing ID
     * @param totalProceeds Total proceeds from sale
     * @param seller Seller address
     */
    function _distributeProceeds(uint256 listingId, uint256 totalProceeds, address seller) internal {
        // Calculate platform fee
        uint256 platformFee = (totalProceeds * platformFeePercentage) / 10000;
        uint256 sellerProceeds = totalProceeds - platformFee;

        // Transfer platform fee
        if (platformFee > 0) {
            payable(platformFeeRecipient).transfer(platformFee);
        }

        // Transfer seller proceeds
        if (sellerProceeds > 0) {
            payable(seller).transfer(sellerProceeds);
        }
    }

    /**
     * @dev Distribute offer proceeds
     * @param offerId Offer ID
     * @param totalProceeds Total proceeds from offer
     * @param seller Seller address
     */
    function _distributeOfferProceeds(uint256 offerId, uint256 totalProceeds, address seller) internal {
        // Calculate platform fee
        uint256 platformFee = (totalProceeds * platformFeePercentage) / 10000;
        uint256 sellerProceeds = totalProceeds - platformFee;

        // Transfer platform fee
        if (platformFee > 0) {
            payable(platformFeeRecipient).transfer(platformFee);
        }

        // Transfer seller proceeds
        if (sellerProceeds > 0) {
            payable(seller).transfer(sellerProceeds);
        }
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
