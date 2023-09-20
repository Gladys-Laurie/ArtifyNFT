import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { NFTGrid } from '@/components/NFTCard';
import { NFT, Listing, Offer } from '@/types';
import { formatCurrency, formatAddress } from '@/utils';
import { 
  ShoppingCartIcon,
  CurrencyDollarIcon,
  TagIcon,
  TrendingUpIcon,
  FireIcon,
  ClockIcon,
  UserIcon
} from '@heroicons/react/24/outline';

// Mock data
const mockListings: Listing[] = [
  {
    id: '1',
    nftId: '1',
    seller: '0x1234567890123456789012345678901234567890',
    price: '0.5',
    currency: 'ETH',
    status: 'ACTIVE' as any,
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2023-06-01')
  },
  {
    id: '2',
    nftId: '2',
    seller: '0x1234567890123456789012345678901234567890',
    price: '1.2',
    currency: 'ETH',
    status: 'ACTIVE' as any,
    createdAt: new Date('2023-06-02'),
    updatedAt: new Date('2023-06-02')
  },
  {
    id: '3',
    nftId: '3',
    seller: '0x1234567890123456789012345678901234567890',
    price: '2.0',
    currency: 'ETH',
    status: 'ACTIVE' as any,
    createdAt: new Date('2023-06-03'),
    updatedAt: new Date('2023-06-03')
  },
  {
    id: '4',
    nftId: '4',
    seller: '0x1234567890123456789012345678901234567890',
    price: '0.8',
    currency: 'ETH',
    status: 'SOLD' as any,
    createdAt: new Date('2023-06-04'),
    updatedAt: new Date('2023-06-04')
  },
  {
    id: '5',
    nftId: '5',
    seller: '0x1234567890123456789012345678901234567890',
    price: '1.5',
    currency: 'ETH',
    status: 'ACTIVE' as any,
    createdAt: new Date('2023-06-05'),
    updatedAt: new Date('2023-06-05')
  },
  {
    id: '6',
    nftId: '6',
    seller: '0x1234567890123456789012345678901234567890',
    price: '3.0',
    currency: 'ETH',
    status: 'ACTIVE' as any,
    createdAt: new Date('2023-06-06'),
    updatedAt: new Date('2023-06-06')
  }
];

const mockOffers: Offer[] = [
  {
    id: '1',
    nftId: '1',
    offerer: '0x0987654321098765432109876543210987654321',
    amount: '0.4',
    quantity: 1,
    expirationTime: new Date('2023-06-15T10:00:00Z'),
    status: 'ACTIVE' as any,
    isERC1155: false
  },
  {
    id: '2',
    nftId: '2',
    offerer: '0x0987654321098765432109876543210987654321',
    amount: '1.0',
    quantity: 1,
    expirationTime: new Date('2023-06-16T12:00:00Z'),
    status: 'ACTIVE' as any,
    isERC1155: false
  },
  {
    id: '3',
    nftId: '3',
    offerer: '0x0987654321098765432109876543210987654321',
    amount: '1.8',
    quantity: 1,
    expirationTime: new Date('2023-06-17T14:00:00Z'),
    status: 'ACTIVE' as any,
    isERC1155: false
  }
];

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
  },
  {
    id: '4',
    tokenId: 4,
    name: 'Ocean Depths',
    description: 'Dive into the mysterious depths of the digital ocean.',
    image: '/placeholder-nft.jpg',
    attributes: [
      { trait_type: 'Color', value: 'Teal' },
      { trait_type: 'Style', value: 'Realistic' },
      { trait_type: 'Rarity', value: 'Common' }
    ],
    creator: '0x1234567890123456789012345678901234567890',
    owner: '0x0987654321098765432109876543210987654321',
    contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    tokenStandard: 'ERC-721',
    createdAt: new Date('2023-06-04'),
    updatedAt: new Date('2023-06-04')
  },
  {
    id: '5',
    tokenId: 5,
    name: 'Mountain Peaks',
    description: 'Majestic mountain ranges reaching for the digital sky.',
    image: '/placeholder-nft.jpg',
    attributes: [
      { trait_type: 'Color', value: 'Green' },
      { trait_type: 'Style', value: 'Landscape' },
      { trait_type: 'Rarity', value: 'Uncommon' }
    ],
    creator: '0x1234567890123456789012345678901234567890',
    owner: '0x0987654321098765432109876543210987654321',
    contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    tokenStandard: 'ERC-721',
    createdAt: new Date('2023-06-05'),
    updatedAt: new Date('2023-06-05')
  },
  {
    id: '6',
    tokenId: 6,
    name: 'Space Odyssey',
    description: 'Journey through the cosmos in this stunning space-themed artwork.',
    image: '/placeholder-nft.jpg',
    attributes: [
      { trait_type: 'Color', value: 'Purple' },
      { trait_type: 'Style', value: 'Sci-Fi' },
      { trait_type: 'Rarity', value: 'Legendary' }
    ],
    creator: '0x1234567890123456789012345678901234567890',
    owner: '0x0987654321098765432109876543210987654321',
    contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    tokenStandard: 'ERC-721',
    createdAt: new Date('2023-06-06'),
    updatedAt: new Date('2023-06-06')
  }
];

const MarketplacePage: React.FC = () => {
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'buy' | 'sell' | 'offers'>('buy');
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({ min: 0, max: 10 });
  const [sortBy, setSortBy] = useState<'price' | 'date' | 'popularity'>('date');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setNfts(mockNFTs);
      setListings(mockListings);
      setOffers(mockOffers);
      setLoading(false);
    };

    loadData();
  }, [activeTab, priceRange, sortBy]);

  const filteredNFTs = nfts.filter(nft => {
    const listing = listings.find(l => l.nftId === nft.id);
    if (!listing) return false;
    
    const price = parseFloat(listing.price);
    return price >= priceRange.min && price <= priceRange.max;
  });

  const handleNFTAction = (action: string, nft: NFT) => {
    console.log(`NFT Action: ${action}`, nft);
  };

  const handleBuyNow = (nft: NFT) => {
    console.log('Buy Now:', nft);
  };

  const handleMakeOffer = (nft: NFT) => {
    console.log('Make Offer:', nft);
  };

  const handleAcceptOffer = (offer: Offer) => {
    console.log('Accept Offer:', offer);
  };

  const tabs = [
    { id: 'buy', label: 'Buy Now', count: listings.filter(l => l.status === 'ACTIVE').length },
    { id: 'sell', label: 'Sell NFT', count: 0 },
    { id: 'offers', label: 'Offers', count: offers.filter(o => o.status === 'ACTIVE').length }
  ];

  const totalVolume = listings.reduce((sum, listing) => {
    return sum + parseFloat(listing.price);
  }, 0);

  const averagePrice = totalVolume / listings.length;

  return (
    <Layout title="Marketplace - ArtifyNFT">
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center space-x-3 mb-4">
              <ShoppingCartIcon className="w-8 h-8 text-primary-600" />
              <h1 className="text-3xl font-bold text-gray-900">Marketplace</h1>
            </div>
            <p className="text-gray-600 mb-6">
              Buy and sell NFTs instantly. Discover amazing digital art at fixed prices.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-primary-50 rounded-lg p-4">
                <div className="flex items-center">
                  <CurrencyDollarIcon className="w-8 h-8 text-primary-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-primary-900">
                      {totalVolume.toFixed(1)} ETH
                    </div>
                    <div className="text-sm text-primary-700">Total Volume</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center">
                  <TagIcon className="w-8 h-8 text-green-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-green-900">
                      {listings.filter(l => l.status === 'ACTIVE').length}
                    </div>
                    <div className="text-sm text-green-700">Active Listings</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-center">
                  <TrendingUpIcon className="w-8 h-8 text-orange-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-orange-900">
                      {averagePrice.toFixed(2)} ETH
                    </div>
                    <div className="text-sm text-orange-700">Average Price</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center">
                  <FireIcon className="w-8 h-8 text-purple-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-purple-900">
                      {offers.filter(o => o.status === 'ACTIVE').length}
                    </div>
                    <div className="text-sm text-purple-700">Active Offers</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          {/* Buy Tab */}
          {activeTab === 'buy' && (
            <div>
              {/* Filters */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                <div className="flex flex-col lg:flex-row gap-6">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Price Range (ETH)
                    </label>
                    <div className="flex space-x-4">
                      <input
                        type="number"
                        placeholder="Min"
                        value={priceRange.min}
                        onChange={(e) => setPriceRange(prev => ({ ...prev, min: parseFloat(e.target.value) || 0 }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={priceRange.max}
                        onChange={(e) => setPriceRange(prev => ({ ...prev, max: parseFloat(e.target.value) || 10 }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  
                  <div className="lg:w-64">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="date">Recently Listed</option>
                      <option value="price">Price</option>
                      <option value="popularity">Most Popular</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Results */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {loading ? 'Loading...' : `${filteredNFTs.length} NFTs available`}
                </h2>
              </div>

              <NFTGrid
                nfts={filteredNFTs}
                loading={loading}
                onNFTAction={handleNFTAction}
                showActions={true}
              />
            </div>
          )}

          {/* Sell Tab */}
          {activeTab === 'sell' && (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">📈</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Sell Your NFTs</h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                List your NFTs for sale at fixed prices. Set your price and start earning from your digital art.
              </p>
              <button className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition-colors">
                List NFT for Sale
              </button>
            </div>
          )}

          {/* Offers Tab */}
          {activeTab === 'offers' && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {offers.filter(o => o.status === 'ACTIVE').length} Active Offers
                </h2>
                <p className="text-gray-600 mt-1">
                  Manage offers made on your NFTs
                </p>
              </div>

              <div className="space-y-4">
                {offers.filter(o => o.status === 'ACTIVE').map(offer => {
                  const nft = nfts.find(n => n.id === offer.nftId);
                  if (!nft) return null;

                  return (
                    <div key={offer.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <img
                            src={nft.image}
                            alt={nft.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div>
                            <h3 className="font-semibold text-gray-900">{nft.name}</h3>
                            <p className="text-sm text-gray-600">
                              Offer from {formatAddress(offer.offerer)}
                            </p>
                            <p className="text-sm text-gray-500">
                              Expires: {offer.expirationTime.toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900">
                            {formatCurrency(offer.amount)}
                          </div>
                          <div className="flex space-x-2 mt-2">
                            <button
                              onClick={() => handleAcceptOffer(offer)}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                              Accept
                            </button>
                            <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                              Decline
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {offers.filter(o => o.status === 'ACTIVE').length === 0 && (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl">💌</span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Offers</h3>
                  <p className="text-gray-500 mb-6">You don't have any pending offers on your NFTs</p>
                </div>
              )}
            </div>
          )}

          {/* How It Works */}
          <div className="mt-16 bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">How the Marketplace Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">1</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Browse NFTs</h3>
                <p className="text-gray-600 text-sm">
                  Explore thousands of NFTs available for purchase
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">2</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Buy Instantly</h3>
                <p className="text-gray-600 text-sm">
                  Purchase NFTs at fixed prices with one click
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">3</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Make Offers</h3>
                <p className="text-gray-600 text-sm">
                  Submit offers below the asking price
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">4</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Trade Securely</h3>
                <p className="text-gray-600 text-sm">
                  All transactions are secured by smart contracts
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MarketplacePage;
