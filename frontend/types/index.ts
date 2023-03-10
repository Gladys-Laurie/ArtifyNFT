// NFT Types
export interface NFT {
  id: string;
  tokenId: number;
  name: string;
  description: string;
  image: string;
  animationUrl?: string;
  attributes: NFTAttribute[];
  creator: string;
  owner: string;
  contractAddress: string;
  tokenStandard: 'ERC-721' | 'ERC-1155';
  createdAt: Date;
  updatedAt: Date;
}

export interface NFTAttribute {
  trait_type: string;
  value: string | number;
  display_type?: string;
}

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  animation_url?: string;
  attributes: NFTAttribute[];
  external_url?: string;
  background_color?: string;
}

// User Types
export interface User {
  id: string;
  address: string;
  username?: string;
  bio?: string;
  avatar?: string;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Creator extends User {
  totalSales: number;
  totalVolume: number;
  followers: number;
  following: number;
  nfts: NFT[];
}

export interface Collector extends User {
  collection: NFT[];
  totalSpent: number;
  favoriteArtists: string[];
}

// Auction Types
export interface Auction {
  id: string;
  nftId: string;
  seller: string;
  startPrice: string;
  reservePrice?: string;
  currentBid?: string;
  highestBidder?: string;
  startTime: Date;
  endTime: Date;
  status: AuctionStatus;
  auctionType: AuctionType;
  bids: Bid[];
  createdAt: Date;
  updatedAt: Date;
}

export enum AuctionStatus {
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
  CANCELLED = 'CANCELLED',
  SETTLED = 'SETTLED'
}

export enum AuctionType {
  ENGLISH = 'ENGLISH',
  DUTCH = 'DUTCH',
  SEALED_BID = 'SEALED_BID'
}

export interface Bid {
  id: string;
  auctionId: string;
  bidder: string;
  amount: string;
  timestamp: Date;
  status: BidStatus;
}

export enum BidStatus {
  ACTIVE = 'ACTIVE',
  OUTBID = 'OUTBID',
  WON = 'WON',
  LOST = 'LOST'
}

// Marketplace Types
export interface Listing {
  id: string;
  nftId: string;
  seller: string;
  price: string;
  currency: string;
  status: ListingStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum ListingStatus {
  ACTIVE = 'ACTIVE',
  SOLD = 'SOLD',
  CANCELLED = 'CANCELLED'
}

export interface Transaction {
  id: string;
  type: TransactionType;
  from: string;
  to: string;
  nftId?: string;
  amount?: string;
  currency?: string;
  txHash: string;
  blockNumber: number;
  timestamp: Date;
  status: TransactionStatus;
}

export enum TransactionType {
  MINT = 'MINT',
  TRANSFER = 'TRANSFER',
  SALE = 'SALE',
  BID = 'BID',
  AUCTION_SETTLE = 'AUCTION_SETTLE',
  AIRDROP = 'AIRDROP'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED'
}

// Wallet Types
export interface WalletConnection {
  address: string;
  chainId: number;
  provider: any;
  signer: any;
}

export interface NetworkConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  blockExplorer: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Form Types
export interface CreateNFTForm {
  name: string;
  description: string;
  image: File;
  animationUrl?: File;
  attributes: NFTAttribute[];
  royalty: number;
  collection?: string;
}

export interface CreateAuctionForm {
  nftId: string;
  startPrice: string;
  reservePrice?: string;
  duration: number; // in hours
  auctionType: AuctionType;
}

export interface CreateListingForm {
  nftId: string;
  price: string;
  currency: string;
}

// Search and Filter Types
export interface SearchFilters {
  query?: string;
  category?: string;
  priceMin?: number;
  priceMax?: number;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CollectionFilters {
  creator?: string;
  owner?: string;
  contractAddress?: string;
  tokenStandard?: 'ERC-721' | 'ERC-1155';
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Component Props Types
export interface NFTCardProps {
  nft: NFT;
  showActions?: boolean;
  onAction?: (action: string, nft: NFT) => void;
}

export interface AuctionCardProps {
  auction: Auction;
  onBid?: (auction: Auction, amount: string) => void;
  onView?: (auction: Auction) => void;
}

export interface UserProfileProps {
  user: User | Creator | Collector;
  isOwnProfile?: boolean;
}

// Hook Return Types
export interface UseWalletReturn {
  connect: () => Promise<void>;
  disconnect: () => void;
  account: string | null;
  chainId: number | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface UseNFTsReturn {
  nfts: NFT[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createNFT: (data: CreateNFTForm) => Promise<NFT>;
  updateNFT: (id: string, data: Partial<NFT>) => Promise<NFT>;
  deleteNFT: (id: string) => Promise<void>;
}

export interface UseAuctionsReturn {
  auctions: Auction[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createAuction: (data: CreateAuctionForm) => Promise<Auction>;
  placeBid: (auctionId: string, amount: string) => Promise<Bid>;
  settleAuction: (auctionId: string) => Promise<void>;
}
