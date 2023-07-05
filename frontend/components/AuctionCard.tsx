import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Auction, AuctionCardProps, AuctionType, AuctionStatus } from '@/types';
import { formatCurrency, formatTimeRemaining, formatAddress } from '@/utils';
import { 
  ClockIcon, 
  CurrencyDollarIcon,
  UserIcon,
  GavelIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useWallet } from '@/hooks/useWallet';

export const AuctionCard: React.FC<AuctionCardProps> = ({ 
  auction, 
  onBid, 
  onView 
}) => {
  const { account, isConnected } = useWallet();
  const [bidAmount, setBidAmount] = useState('');
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const endTime = new Date(auction.endTime);
      const remaining = endTime.getTime() - now.getTime();
      
      if (remaining > 0) {
        setIsActive(true);
        setTimeRemaining(formatTimeRemaining(endTime));
      } else {
        setIsActive(false);
        setTimeRemaining('Ended');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [auction.endTime]);

  const handleBid = () => {
    if (!isConnected) {
      // Handle wallet connection
      return;
    }
    
    if (parseFloat(bidAmount) <= auction.currentBid) {
      // Handle invalid bid amount
      return;
    }
    
    onBid?.(auction, bidAmount);
  };

  const getAuctionTypeLabel = (type: AuctionType) => {
    switch (type) {
      case AuctionType.ENGLISH:
        return 'English Auction';
      case AuctionType.DUTCH:
        return 'Dutch Auction';
      case AuctionType.SEALED_BID:
        return 'Sealed Bid';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status: AuctionStatus) => {
    switch (status) {
      case AuctionStatus.ACTIVE:
        return 'bg-green-100 text-green-800';
      case AuctionStatus.ENDED:
        return 'bg-gray-100 text-gray-800';
      case AuctionStatus.CANCELLED:
        return 'bg-red-100 text-red-800';
      case AuctionStatus.SETTLED:
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: AuctionStatus) => {
    switch (status) {
      case AuctionStatus.ACTIVE:
        return 'Active';
      case AuctionStatus.ENDED:
        return 'Ended';
      case AuctionStatus.CANCELLED:
        return 'Cancelled';
      case AuctionStatus.SETTLED:
        return 'Settled';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Auction Image */}
      <div className="relative">
        <Link href={`/auction/${auction.id}`}>
          <div className="aspect-square relative cursor-pointer">
            <Image
              src="/placeholder-nft.jpg" // Replace with actual NFT image
              alt={`Auction ${auction.id}`}
              fill
              className="object-cover"
            />
            
            {/* Status Badge */}
            <div className="absolute top-3 left-3">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(auction.status)}`}>
                {getStatusLabel(auction.status)}
              </span>
            </div>

            {/* Auction Type Badge */}
            <div className="absolute top-3 right-3">
              <span className="px-2 py-1 bg-black/50 text-white rounded-full text-xs font-medium">
                {getAuctionTypeLabel(auction.auctionType)}
              </span>
            </div>

            {/* Time Remaining Overlay */}
            {isActive && (
              <div className="absolute bottom-3 left-3 right-3">
                <div className="bg-black/50 backdrop-blur-sm rounded-lg p-2">
                  <div className="flex items-center text-white text-sm">
                    <ClockIcon className="w-4 h-4 mr-1" />
                    <span>{timeRemaining}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Link>
      </div>

      {/* Auction Info */}
      <div className="p-4">
        {/* Auction ID */}
        <div className="text-xs text-gray-500 mb-1">
          Auction #{auction.id}
        </div>

        {/* NFT Info */}
        <Link href={`/auction/${auction.id}`}>
          <h3 className="font-semibold text-gray-900 hover:text-primary-600 transition-colors">
            NFT Token #{auction.tokenId}
          </h3>
        </Link>

        {/* Seller */}
        <div className="flex items-center mt-2 text-sm text-gray-600">
          <UserIcon className="w-4 h-4 mr-1" />
          <span className="truncate">
            Seller: {formatAddress(auction.seller)}
          </span>
        </div>

        {/* Current Bid */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <CurrencyDollarIcon className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Current Bid:</span>
          </div>
          <span className="font-semibold text-gray-900">
            {formatCurrency(auction.currentBid.toString())}
          </span>
        </div>

        {/* Reserve Price */}
        {auction.reservePrice && (
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <GavelIcon className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Reserve:</span>
            </div>
            <span className="text-sm text-gray-900">
              {formatCurrency(auction.reservePrice.toString())}
            </span>
          </div>
        )}

        {/* Highest Bidder */}
        {auction.highestBidder && (
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm text-gray-600">Highest Bidder:</span>
            <span className="text-sm text-gray-900">
              {formatAddress(auction.highestBidder)}
            </span>
          </div>
        )}

        {/* Bid Input and Actions */}
        {auction.status === AuctionStatus.ACTIVE && isActive && (
          <div className="mt-4 space-y-3">
            {/* Bid Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Place Bid (ETH)
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder="0.0"
                  min={auction.currentBid + 0.001}
                  step="0.001"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  onClick={handleBid}
                  disabled={!isConnected || !bidAmount || parseFloat(bidAmount) <= auction.currentBid}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Bid
                </button>
              </div>
              {!isConnected && (
                <p className="text-xs text-red-600 mt-1">
                  Please connect your wallet to place a bid
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2">
              <button
                onClick={() => onView?.(auction)}
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                View Details
              </button>
              <button
                onClick={() => onBid?.(auction, (auction.currentBid + 0.001).toString())}
                disabled={!isConnected}
                className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                Quick Bid
              </button>
            </div>
          </div>
        )}

        {/* Ended Auction Actions */}
        {auction.status === AuctionStatus.ENDED && (
          <div className="mt-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600 mb-3">
              <ExclamationTriangleIcon className="w-4 h-4" />
              <span>Auction has ended</span>
            </div>
            <button
              onClick={() => onView?.(auction)}
              className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              View Results
            </button>
          </div>
        )}

        {/* Cancelled Auction */}
        {auction.status === AuctionStatus.CANCELLED && (
          <div className="mt-4">
            <div className="flex items-center space-x-2 text-sm text-red-600 mb-3">
              <ExclamationTriangleIcon className="w-4 h-4" />
              <span>Auction was cancelled</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Loading skeleton for auction cards
export const AuctionCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200"></div>
      <div className="p-4">
        <div className="h-3 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded mb-2"></div>
        <div className="h-3 bg-gray-200 rounded mb-4 w-2/3"></div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <div className="h-4 bg-gray-200 rounded w-20"></div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
          </div>
          <div className="flex justify-between">
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className="h-4 bg-gray-200 rounded w-20"></div>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-8 bg-gray-200 rounded"></div>
          <div className="flex space-x-2">
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Grid component for displaying multiple auction cards
interface AuctionGridProps {
  auctions: Auction[];
  loading?: boolean;
  onBid?: (auction: Auction, amount: string) => void;
  onView?: (auction: Auction) => void;
}

export const AuctionGrid: React.FC<AuctionGridProps> = ({
  auctions,
  loading = false,
  onBid,
  onView
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <AuctionCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (auctions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-4xl">🔨</span>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No auctions found</h3>
        <p className="text-gray-500 mb-6">Check back later for new auctions</p>
        <button className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors">
          View All Auctions
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {auctions.map((auction) => (
        <AuctionCard
          key={auction.id}
          auction={auction}
          onBid={onBid}
          onView={onView}
        />
      ))}
    </div>
  );
};
