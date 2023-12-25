// Queue service for background job processing - Part 5
const Queue = require('bull');
const redis = require('redis');

class QueueService5 {
  constructor() {
    this.redisClient = redis.createClient();
    this.emailQueue = new Queue('email processing', { redis: { port: 6379, host: '127.0.0.1' } });
    this.nftQueue = new Queue('nft processing', { redis: { port: 6379, host: '127.0.0.1' } });
  }

  async addEmailJob(emailData) {
    return await this.emailQueue.add('send email', emailData);
  }

  async addNFTProcessingJob(nftData) {
    return await this.nftQueue.add('process nft', nftData);
  }
}

module.exports = QueueService5;
