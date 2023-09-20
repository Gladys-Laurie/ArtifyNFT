import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { AuctionGrid } from '@/components/AuctionCard';
import { Auction, AuctionType, AuctionStatus } from '@/types';
import { 
  ClockIcon,
  FireIcon,
  TrendingUpIcon,
  GavelIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

// Mock data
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
  },
  {
    id: '3',
    nftId: '3',
    seller: '0x1234567890123456789012345678901234567890',
    startPrice: '2.0',
    reservePrice: '3.0',
    currentBid: '2.5',
    highestBidder: '0x0987654321098765432109876543210987654321',
    startTime: new Date('2023-06-03T14:00:00Z'),
    endTime: new Date('2023-06-10T14:00:00Z'),
    status: 'ACTIVE' as any,
    auctionType: 'SEALED_BID' as any,
    bids: [],
    createdAt: new Date('2023-06-03'),
    updatedAt: new Date('2023-06-03')
  },
  {
    id: '4',
    nftId: '4',
    seller: '0x1234567890123456789012345678901234567890',
    startPrice: '0.3',
    reservePrice: '0.5',
    currentBid: '0.4',
    highestBidder: '0x0987654321098765432109876543210987654321',
    startTime: new Date('2023-05-25T09:00:00Z'),
    endTime: new Date('2023-06-01T09:00:00Z'),
    status: 'ENDED' as any,
    auctionType: 'ENGLISH' as any,
    bids: [],
    createdAt: new Date('2023-05-25'),
    updatedAt: new Date('2023-06-01')
  },
  {
    id: '5',
    nftId: '5',
    seller: '0x1234567890123456789012345678901234567890',
    startPrice: '1.5',
    reservePrice: '2.5',
    currentBid: '2.0',
    highestBidder: '0x0987654321098765432109876543210987654321',
    startTime: new Date('2023-06-04T16:00:00Z'),
    endTime: new Date('2023-06-11T16:00:00Z'),
    status: 'ACTIVE' as any,
    auctionType: 'ENGLISH' as any,
    bids: [],
    createdAt: new Date('2023-06-04'),
    updatedAt: new Date('2023-06-04')
  },
  {
    id: '6',
    nftId: '6',
    seller: '0x1234567890123456789012345678901234567890',
    startPrice: '0.8',
    reservePrice: '1.2',
    currentBid: '1.0',
    highestBidder: '0x0987654321098765432109876543210987654321',
    startTime: new Date('2023-06-05T11:00:00Z'),
    endTime: new Date('2023-06-12T11:00:00Z'),
    status: 'ACTIVE' as any,
    auctionType: 'DUTCH' as any,
    bids: [],
    createdAt: new Date('2023-06-05'),
    updatedAt: new Date('2023-06-05')
  }
];

const AuctionsPage: React.FC = () => {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'ending' | 'ended'>('all');
  const [auctionType, setAuctionType] = useState<AuctionType | 'all'>('all');

  useEffect(() => {
    const loadAuctions = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setAuctions(mockAuctions);
      setLoading(false);
    };

    loadAuctions();
  }, [activeTab, auctionType]);

  const filteredAuctions = auctions.filter(auction => {
    const now = new Date();
    const endTime = new Date(auction.endTime);
    const timeRemaining = endTime.getTime() - now.getTime();
    const hoursRemaining = timeRemaining / (1000 * 60 * 60);

    // Filter by status
    if (activeTab === 'active' && auction.status !== 'ACTIVE') return false;
    if (activeTab === 'ending' && (auction.status !== 'ACTIVE' || hoursRemaining > 24)) return false;
    if (activeTab === 'ended' && auction.status !== 'ENDED') return false;

    // Filter by auction type
    if (auctionType !== 'all' && auction.auctionType !== auctionType) return false;

    return true;
  });

  const handleAuctionBid = (auction: Auction, amount: string) => {
    console.log(`Auction Bid: ${amount} ETH`, auction);
  };

  const handleAuctionView = (auction: Auction) => {
    console.log('View Auction:', auction);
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

  const tabs = [
    { id: 'all', label: 'All Auctions', count: auctions.length },
    { id: 'active', label: 'Active', count: auctions.filter(a => a.status === 'ACTIVE').length },
    { id: 'ending', label: 'Ending Soon', count: auctions.filter(a => {
      const now = new Date();
      const endTime = new Date(a.endTime);
      const hoursRemaining = (endTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      return a.status === 'ACTIVE' && hoursRemaining <= 24;
    }).length },
    { id: 'ended', label: 'Ended', count: auctions.filter(a => a.status === 'ENDED').length }
  ];

  const auctionTypes = [
    { value: 'all', label: 'All Types' },
    { value: AuctionType.ENGLISH, label: 'English Auction' },
    { value: AuctionType.DUTCH, label: 'Dutch Auction' },
    { value: AuctionType.SEALED_BID, label: 'Sealed Bid' }
  ];

  return (
    <Layout title="Auctions - ArtifyNFT">
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center space-x-3 mb-4">
              <GavelIcon className="w-8 h-8 text-primary-600" />
              <h1 className="text-3xl font-bold text-gray-900">Auctions</h1>
            </div>
            <p className="text-gray-600 mb-6">
              Bid on amazing NFTs in live auctions. Find unique digital art and collectibles.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-primary-50 rounded-lg p-4">
                <div className="flex items-center">
                  <FireIcon className="w-8 h-8 text-primary-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-primary-900">
                      {auctions.filter(a => a.status === 'ACTIVE').length}
                    </div>
                    <div className="text-sm text-primary-700">Live Auctions</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-center">
                  <ClockIcon className="w-8 h-8 text-orange-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-orange-900">
                      {auctions.filter(a => {
                        const now = new Date();
                        const endTime = new Date(a.endTime);
                        const hoursRemaining = (endTime.getTime() - now.getTime()) / (1000 * 60 * 60);
                        return a.status === 'ACTIVE' && hoursRemaining <= 24;
                      }).length}
                    </div>
                    <div className="text-sm text-orange-700">Ending Soon</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center">
                  <TrendingUpIcon className="w-8 h-8 text-green-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-green-900">
                      {auctions.reduce((sum, a) => sum + parseFloat(a.currentBid), 0).toFixed(1)}
                    </div>
                    <div className="text-sm text-green-700">Total Volume (ETH)</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center">
                  <ExclamationTriangleIcon className="w-8 h-8 text-purple-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-purple-900">
                      {auctions.filter(a => a.status === 'ENDED').length}
                    </div>
                    <div className="text-sm text-purple-700">Completed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Tabs */}
              <div className="flex-1">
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

              {/* Auction Type Filter */}
              <div className="lg:w-64">
                <select
                  value={auctionType}
                  onChange={(e) => setAuctionType(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {auctionTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Auction Types Info */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Auction Types</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">English Auction</h3>
                <p className="text-gray-600 text-sm mb-3">
                  Traditional ascending price auction. Bidders compete by placing increasingly higher bids.
                </p>
                <div className="text-xs text-gray-500">
                  {auctions.filter(a => a.auctionType === 'ENGLISH').length} active
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">Dutch Auction</h3>
                <p className="text-gray-600 text-sm mb-3">
                  Descending price auction. The price starts high and decreases until someone buys.
                </p>
                <div className="text-xs text-gray-500">
                  {auctions.filter(a => a.auctionType === 'DUTCH').length} active
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">Sealed Bid</h3>
                <p className="text-gray-600 text-sm mb-3">
                  Private bidding auction. Bidders submit sealed bids without seeing others' offers.
                </p>
                <div className="text-xs text-gray-500">
                  {auctions.filter(a => a.auctionType === 'SEALED_BID').length} active
                </div>
              </div>
            </div>
          </div>

          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {loading ? 'Loading...' : `${filteredAuctions.length} auctions found`}
              </h2>
              {activeTab !== 'all' && (
                <p className="text-gray-600 mt-1">
                  Showing {activeTab} auctions
                </p>
              )}
            </div>
          </div>

          {/* Auction Grid */}
          <AuctionGrid
            auctions={filteredAuctions}
            loading={loading}
            onBid={handleAuctionBid}
            onView={handleAuctionView}
          />

          {/* How Auctions Work */}
          <div className="mt-16 bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">How Auctions Work</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">1</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Connect Wallet</h3>
                <p className="text-gray-600 text-sm">
                  Connect your MetaMask wallet to participate in auctions
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">2</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Place Bid</h3>
                <p className="text-gray-600 text-sm">
                  Enter your bid amount and confirm the transaction
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">3</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Win Auction</h3>
                <p className="text-gray-600 text-sm">
                  If you have the highest bid when time runs out, you win!
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary-600 font-bold text-lg">4</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Claim NFT</h3>
                <p className="text-gray-600 text-sm">
                  Complete the purchase and receive your NFT
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AuctionsPage;
