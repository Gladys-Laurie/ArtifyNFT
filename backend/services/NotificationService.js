// Notification service for real-time updates
const WebSocket = require('ws');

class NotificationService {
  constructor() {
    this.clients = new Map();
    this.wss = null;
  }

  initialize(server) {
    this.wss = new WebSocket.Server({ server });
    
    this.wss.on('connection', (ws, req) => {
      const userId = this.extractUserIdFromRequest(req);
      if (userId) {
        this.clients.set(userId, ws);
        ws.userId = userId;
      }

      ws.on('close', () => {
        if (ws.userId) {
          this.clients.delete(ws.userId);
        }
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });
  }

  extractUserIdFromRequest(req) {
    // Extract user ID from JWT token or session
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
        return decoded.userId;
      } catch (error) {
        return null;
      }
    }
    return null;
  }

  sendToUser(userId, message) {
    const client = this.clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  }

  broadcastToAll(message) {
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  }

  notifyAuctionUpdate(auctionId, update) {
    this.broadcastToAll({
      type: 'auction_update',
      auctionId,
      data: update
    });
  }

  notifyNewBid(auctionId, bid) {
    this.broadcastToAll({
      type: 'new_bid',
      auctionId,
      data: bid
    });
  }
}

module.exports = new NotificationService();
