import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { NFTGrid } from '@/components/NFTCard';
import { NFT, SearchFilters } from '@/types';
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  AdjustmentsHorizontalIcon,
  Squares2X2Icon,
  ListBulletIcon
} from '@heroicons/react/24/outline';

// Mock data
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

const ExplorePage: React.FC = () => {
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: '',
    priceMin: undefined,
    priceMax: undefined,
    status: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const loadNFTs = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setNfts(mockNFTs);
      setLoading(false);
    };

    loadNFTs();
  }, [filters]);

  const handleNFTAction = (action: string, nft: NFT) => {
    console.log(`NFT Action: ${action}`, nft);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      category: '',
      priceMin: undefined,
      priceMax: undefined,
      status: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
  };

  const categories = [
    'All',
    'Art',
    'Music',
    'Gaming',
    'Sports',
    'Photography',
    'Collectibles',
    'Virtual Worlds'
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Recently Created' },
    { value: 'price', label: 'Price' },
    { value: 'name', label: 'Name' },
    { value: 'rarity', label: 'Rarity' }
  ];

  return (
    <Layout title="Explore NFTs - ArtifyNFT">
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Explore NFTs</h1>
            <p className="text-gray-600 mb-6">
              Discover amazing digital art and collectibles from creators around the world
            </p>

            {/* Search Bar */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search NFTs, collections, or creators..."
                value={filters.query}
                onChange={(e) => handleFilterChange('query', e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <div className="lg:w-64">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Category Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Category
                    </label>
                    <select
                      value={filters.category}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {categories.map(category => (
                        <option key={category} value={category === 'All' ? '' : category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Price Range (ETH)
                    </label>
                    <div className="space-y-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.priceMin || ''}
                        onChange={(e) => handleFilterChange('priceMin', e.target.value ? parseFloat(e.target.value) : undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.priceMax || ''}
                        onChange={(e) => handleFilterChange('priceMax', e.target.value ? parseFloat(e.target.value) : undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Status Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Status
                    </label>
                    <select
                      value={filters.status}
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">All</option>
                      <option value="buyNow">Buy Now</option>
                      <option value="auction">On Auction</option>
                      <option value="offer">Open to Offers</option>
                    </select>
                  </div>

                  {/* Sort Options */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Sort By
                    </label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {sortOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Sort Order */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Order
                    </label>
                    <select
                      value={filters.sortOrder}
                      onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {loading ? 'Loading...' : `${nfts.length} NFTs found`}
                  </h2>
                  {filters.query && (
                    <p className="text-gray-600 mt-1">
                      Results for "{filters.query}"
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  {/* View Mode Toggle */}
                  <div className="flex items-center bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      <Squares2X2Icon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      <ListBulletIcon className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Mobile Filter Toggle */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden p-2 text-gray-500 hover:text-gray-700"
                  >
                    <FunnelIcon className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Mobile Filters */}
              {showFilters && (
                <div className="lg:hidden mb-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  {/* Mobile filter content - same as sidebar */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={filters.category}
                        onChange={(e) => handleFilterChange('category', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        {categories.map(category => (
                          <option key={category} value={category === 'All' ? '' : category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Min Price
                        </label>
                        <input
                          type="number"
                          placeholder="0"
                          value={filters.priceMin || ''}
                          onChange={(e) => handleFilterChange('priceMin', e.target.value ? parseFloat(e.target.value) : undefined)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Max Price
                        </label>
                        <input
                          type="number"
                          placeholder="∞"
                          value={filters.priceMax || ''}
                          onChange={(e) => handleFilterChange('priceMax', e.target.value ? parseFloat(e.target.value) : undefined)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* NFT Grid */}
              <NFTGrid
                nfts={nfts}
                loading={loading}
                onNFTAction={handleNFTAction}
                showActions={true}
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ExplorePage;
