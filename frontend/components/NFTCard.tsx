import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { NFT, NFTCardProps } from '@/types';
import { formatCurrency, formatTimeAgo, formatAddress } from '@/utils';
import { 
  HeartIcon, 
  ShareIcon, 
  EyeIcon,
  CurrencyDollarIcon,
  ClockIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { useState } from 'react';

export const NFTCard: React.FC<NFTCardProps> = ({ 
  nft, 
  showActions = true, 
  onAction 
}) => {
  const [isLiked, setIsLiked] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    onAction?.('like', nft);
  };

  const handleShare = () => {
    onAction?.('share', nft);
  };

  const handleView = () => {
    onAction?.('view', nft);
  };

  return (
    <div className="nft-card group">
      {/* NFT Image */}
      <div className="relative overflow-hidden">
        <Link href={`/nft/${nft.id}`}>
          <div className="aspect-square relative cursor-pointer">
            {!imageError ? (
              <Image
                src={nft.image}
                alt={nft.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-500 text-sm">Image not available</span>
              </div>
            )}
            
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
              <button
                onClick={handleView}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white text-gray-900 px-4 py-2 rounded-lg font-medium hover:bg-gray-100"
              >
                <EyeIcon className="w-5 h-5 mr-2 inline" />
                View Details
              </button>
            </div>

            {/* Like button */}
            <button
              onClick={handleLike}
              className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
            >
              {isLiked ? (
                <HeartSolidIcon className="w-5 h-5 text-red-500" />
              ) : (
                <HeartIcon className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </Link>
      </div>

      {/* NFT Info */}
      <div className="p-4">
        {/* Collection */}
        <div className="text-xs text-gray-500 mb-1">
          {nft.contractAddress ? formatAddress(nft.contractAddress) : 'Unknown Collection'}
        </div>

        {/* NFT Name */}
        <Link href={`/nft/${nft.id}`}>
          <h3 className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-1">
            {nft.name}
          </h3>
        </Link>

        {/* Creator */}
        <div className="flex items-center mt-2 text-sm text-gray-600">
          <UserIcon className="w-4 h-4 mr-1" />
          <span className="truncate">
            {formatAddress(nft.creator)}
          </span>
        </div>

        {/* Description */}
        {nft.description && (
          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
            {nft.description}
          </p>
        )}

        {/* Attributes */}
        {nft.attributes && nft.attributes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {nft.attributes.slice(0, 3).map((attr, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded"
              >
                {attr.trait_type}: {attr.value}
              </span>
            ))}
            {nft.attributes.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                +{nft.attributes.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Price and Time */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <CurrencyDollarIcon className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-900">
              {formatCurrency('0.05')} {/* Placeholder price */}
            </span>
          </div>
          
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <ClockIcon className="w-3 h-3" />
            <span>{formatTimeAgo(nft.createdAt)}</span>
          </div>
        </div>

        {/* Actions */}
        {showActions && (
          <div className="mt-4 flex space-x-2">
            <button
              onClick={() => onAction?.('buy', nft)}
              className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
            >
              Buy Now
            </button>
            <button
              onClick={() => onAction?.('offer', nft)}
              className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              Make Offer
            </button>
            <button
              onClick={handleShare}
              className="p-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ShareIcon className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Loading skeleton for NFT cards
export const NFTCardSkeleton: React.FC = () => {
  return (
    <div className="nft-card animate-pulse">
      <div className="aspect-square bg-gray-200 rounded-t-xl"></div>
      <div className="p-4">
        <div className="h-3 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded mb-2"></div>
        <div className="h-3 bg-gray-200 rounded mb-4 w-2/3"></div>
        <div className="flex space-x-2 mb-3">
          <div className="h-6 bg-gray-200 rounded w-16"></div>
          <div className="h-6 bg-gray-200 rounded w-20"></div>
        </div>
        <div className="flex justify-between items-center">
          <div className="h-4 bg-gray-200 rounded w-20"></div>
          <div className="h-3 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="mt-4 flex space-x-2">
          <div className="h-8 bg-gray-200 rounded flex-1"></div>
          <div className="h-8 bg-gray-200 rounded flex-1"></div>
        </div>
      </div>
    </div>
  );
};

// Grid component for displaying multiple NFT cards
interface NFTGridProps {
  nfts: NFT[];
  loading?: boolean;
  onNFTAction?: (action: string, nft: NFT) => void;
  showActions?: boolean;
}

export const NFTGrid: React.FC<NFTGridProps> = ({
  nfts,
  loading = false,
  onNFTAction,
  showActions = true
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <NFTCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (nfts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-4xl">🎨</span>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No NFTs found</h3>
        <p className="text-gray-500 mb-6">Try adjusting your search or filters</p>
        <button className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors">
          Explore All NFTs
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {nfts.map((nft) => (
        <NFTCard
          key={nft.id}
          nft={nft}
          showActions={showActions}
          onAction={onNFTAction}
        />
      ))}
    </div>
  );
};
