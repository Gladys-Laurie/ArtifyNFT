// Analytics service for tracking user behavior
class AnalyticsService {
  constructor() {
    this.events = [];
  }

  trackEvent(eventName, properties, userId) {
    const event = {
      name: eventName,
      properties,
      userId,
      timestamp: new Date(),
      sessionId: this.generateSessionId()
    };
    
    this.events.push(event);
    this.sendToAnalytics(event);
  }

  trackNFTView(nftId, userId) {
    this.trackEvent('nft_viewed', { nftId }, userId);
  }

  trackNFTCreated(nftId, userId) {
    this.trackEvent('nft_created', { nftId }, userId);
  }

  trackBidPlaced(auctionId, bidAmount, userId) {
    this.trackEvent('bid_placed', { auctionId, bidAmount }, userId);
  }

  generateSessionId() {
    return Math.random().toString(36).substring(2, 15);
  }

  async sendToAnalytics(event) {
    // Send to analytics service like Google Analytics, Mixpanel, etc.
    console.log('Analytics event:', event);
  }

  getTopNFTs(timeRange = '7d') {
    const cutoffDate = new Date(Date.now() - this.getTimeRangeMs(timeRange));
    return this.events
      .filter(e => e.name === 'nft_viewed' && e.timestamp > cutoffDate)
      .reduce((acc, event) => {
        const nftId = event.properties.nftId;
        acc[nftId] = (acc[nftId] || 0) + 1;
        return acc;
      }, {});
  }

  getTimeRangeMs(range) {
    const ranges = {
      '1d': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };
    return ranges[range] || ranges['7d'];
  }
}

module.exports = new AnalyticsService();
