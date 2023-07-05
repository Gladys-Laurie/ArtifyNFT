import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { NFTGrid } from '@/components/NFTCard';
import { AuctionGrid } from '@/components/AuctionCard';
import { NFT, Auction } from '@/types';
import { 
  FireIcon, 
  SparklesIcon, 
  TrendingUpIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UsersIcon
} from '@heroicons/react/24/outline';

// Mock data - in production, this would come from API
const mockNFTs: NFT[] = [
  {
    id: '1',
    tokenId: 1,
    name: 'Digital Dreams #1',
    description: 'A mesmerizing digital artwork exploring the intersection of technology and creativity.',
    image: '/placeholder-nft.jpg',
    attributes: [
      { trait_type: 'Color', value: 'Blue' },
      { trait_type: 'Style', value: 'Abstract' },
      { trait_type: 'Rarity', value: 'Legendary' }
    ],
    creator: '0x1234567890123456789012345678901234567890',
    owner: '0x0987654321098765432109876543210987654321',
    contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    tokenStandard: 'ERC-721',
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2023-06-01')
  },
  {
    id: '2',
    tokenId: 2,
    name: 'Cosmic Symphony',
    description: 'An ethereal composition of colors and forms that dance across the digital canvas.',
    image: '/placeholder-nft.jpg',
    attributes: [
      { trait_type: 'Color', value: 'Purple' },
      { trait_type: 'Style', value: 'Surreal' },
      { trait_type: 'Rarity', value: 'Epic' }
    ],
    creator: '0x1234567890123456789012345678901234567890',
    owner: '0x0987654321098765432109876543210987654321',
    contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    tokenStandard: 'ERC-721',
    createdAt: new Date('2023-06-02'),
    updatedAt: new Date('2023-06-02')
  },
  {
    id: '3',
    tokenId: 3,
    name: 'Neon Genesis',
    description: 'A futuristic vision of urban landscapes illuminated by neon lights.',
    image: '/placeholder-nft.jpg',
    attributes: [
      { trait_type: 'Color', value: 'Neon' },
      { trait_type: 'Style', value: 'Cyberpunk' },
      { trait_type: 'Rarity', value: 'Rare' }
    ],
    creator: '0x1234567890123456789012345678901234567890',
    owner: '0x0987654321098765432109876543210987654321',
    contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    tokenStandard: 'ERC-721',
    createdAt: new Date('2023-06-03'),
    updatedAt: new Date('2023-06-03')
  }
];

const mockAuctions: Auction[] = [
  {
    id: '1',
    nftId: '1',
    seller: '0x1234567890123456789012345678901234567890',
    startPrice: '0.5',
    reservePrice: '1.0',
    currentBid: '0.8',
    highestBidder: '0x0987654321098765432109876543210987654321',
    startTime: new Date('2023-06-01T10:00:00Z'),
    endTime: new Date('2023-06-08T10:00:00Z'),
    status: 'ACTIVE' as any,
    auctionType: 'ENGLISH' as any,
    bids: [],
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2023-06-01')
  },
  {
    id: '2',
    nftId: '2',
    seller: '0x1234567890123456789012345678901234567890',
    startPrice: '1.0',
    reservePrice: '2.0',
    currentBid: '1.5',
    highestBidder: '0x0987654321098765432109876543210987654321',
    startTime: new Date('2023-06-02T12:00:00Z'),
    endTime: new Date('2023-06-09T12:00:00Z'),
    status: 'ACTIVE' as any,
    auctionType: 'DUTCH' as any,
    bids: [],
    createdAt: new Date('2023-06-02'),
    updatedAt: new Date('2023-06-02')
  }
];

const HomePage: React.FC = () => {
  const [featuredNFTs, setFeaturedNFTs] = useState<NFT[]>([]);
  const [trendingAuctions, setTrendingAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API loading
    const loadData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setFeaturedNFTs(mockNFTs);
      setTrendingAuctions(mockAuctions);
      setLoading(false);
    };

    loadData();
  }, []);

  const handleNFTAction = (action: string, nft: NFT) => {
    console.log(`NFT Action: ${action}`, nft);
    // Handle NFT actions (buy, offer, like, share, etc.)
  };

  const handleAuctionBid = (auction: Auction, amount: string) => {
    console.log(`Auction Bid: ${amount} ETH`, auction);
    // Handle auction bidding
  };

  const handleAuctionView = (auction: Auction) => {
    console.log('View Auction:', auction);
    // Navigate to auction details
  };

  return (
    <Layout title="ArtifyNFT - Decentralized NFT Platform">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-accent-600 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover, Create & Trade
              <span className="block text-accent-300">Digital Art NFTs</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100 max-w-3xl mx-auto">
              Join the decentralized revolution of digital art. Create, auction, and trade NFTs 
              on the most innovative platform built for artists and collectors.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                Explore NFTs
              </button>
              <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors">
                Start Creating
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CurrencyDollarIcon className="w-8 h-8 text-primary-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">$2.4M</div>
              <div className="text-gray-600">Total Volume</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UsersIcon className="w-8 h-8 text-accent-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">12.5K</div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <SparklesIcon className="w-8 h-8 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">8.2K</div>
              <div className="text-gray-600">NFTs Created</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ClockIcon className="w-8 h-8 text-orange-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">156</div>
              <div className="text-gray-600">Live Auctions</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured NFTs Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <FireIcon className="w-8 h-8 text-orange-500" />
              <h2 className="text-3xl font-bold text-gray-900">Featured NFTs</h2>
            </div>
            <button className="text-primary-600 hover:text-primary-700 font-medium">
              View All →
            </button>
          </div>
          
          <NFTGrid
            nfts={featuredNFTs}
            loading={loading}
            onNFTAction={handleNFTAction}
            showActions={true}
          />
        </div>
      </section>

      {/* Trending Auctions Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <TrendingUpIcon className="w-8 h-8 text-green-500" />
              <h2 className="text-3xl font-bold text-gray-900">Trending Auctions</h2>
            </div>
            <button className="text-primary-600 hover:text-primary-700 font-medium">
              View All →
            </button>
          </div>
          
          <AuctionGrid
            auctions={trendingAuctions}
            loading={loading}
            onBid={handleAuctionBid}
            onView={handleAuctionView}
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-accent-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Your NFT Journey?
          </h2>
          <p className="text-xl mb-8 text-primary-100 max-w-2xl mx-auto">
            Join thousands of artists and collectors who are already creating, trading, 
            and discovering amazing digital art on ArtifyNFT.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Create Your First NFT
            </button>
            <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors">
              Explore Marketplace
            </button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HomePage;
