// Advanced UI components for NFT marketplace
import React, { useState } from 'react';

export const NFTGallery: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {/* NFT grid implementation */}
    </div>
  );
};

export const AuctionTimer: React.FC<{ endTime: Date }> = ({ endTime }) => {
  const [timeLeft, setTimeLeft] = useState('');
  
  return (
    <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
      {timeLeft}
    </div>
  );
};

export const PriceDisplay: React.FC<{ price: number; currency: string }> = ({ price, currency }) => {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-2xl font-bold">{price}</span>
      <span className="text-gray-500">{currency}</span>
    </div>
  );
};
