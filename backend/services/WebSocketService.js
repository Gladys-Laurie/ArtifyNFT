// WebSocket service for real-time communication
const WebSocket = require('ws');
const jwt = require('jsonwebtoken');

class WebSocketService {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.clients = new Map();
    this.rooms = new Map();
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.wss.on('connection', (ws, req) => {
      console.log('New WebSocket connection');
      
      ws.on('message', async (message) => {
        try {
          const data = JSON.parse(message);
          await this.handleMessage(ws, data);
        } catch (error) {
          console.error('WebSocket message error:', error);
          this.sendError(ws, 'Invalid message format');
        }
      });

      ws.on('close', () => {
        this.handleDisconnection(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.handleDisconnection(ws);
      });
    });
  }

  async handleMessage(ws, data) {
    const { type, payload } = data;

    switch (type) {
      case 'authenticate':
        await this.handleAuthentication(ws, payload);
        break;
      case 'join_room':
        this.handleJoinRoom(ws, payload);
        break;
      case 'leave_room':
        this.handleLeaveRoom(ws, payload);
        break;
      case 'send_message':
        this.handleSendMessage(ws, payload);
        break;
      case 'subscribe_auction':
        this.handleSubscribeAuction(ws, payload);
        break;
      case 'unsubscribe_auction':
        this.handleUnsubscribeAuction(ws, payload);
        break;
      default:
        this.sendError(ws, 'Unknown message type');
    }
  }

  async handleAuthentication(ws, payload) {
    try {
      const { token } = payload;
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
      
      ws.userId = decoded.userId;
      ws.userEmail = decoded.email;
      
      this.clients.set(decoded.userId, ws);
      
      this.sendMessage(ws, {
        type: 'authenticated',
        payload: { userId: decoded.userId }
      });
      
      console.log(`User ${decoded.userId} authenticated via WebSocket`);
    } catch (error) {
      this.sendError(ws, 'Authentication failed');
    }
  }

  handleJoinRoom(ws, payload) {
    const { roomId } = payload;
    
    if (!ws.userId) {
      this.sendError(ws, 'Authentication required');
      return;
    }
    
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    
    this.rooms.get(roomId).add(ws);
    ws.currentRoom = roomId;
    
    this.sendMessage(ws, {
      type: 'joined_room',
      payload: { roomId }
    });
    
    // Notify others in the room
    this.broadcastToRoom(roomId, {
      type: 'user_joined',
      payload: { userId: ws.userId }
    }, ws);
  }

  handleLeaveRoom(ws, payload) {
    const { roomId } = payload;
    
    if (this.rooms.has(roomId)) {
      this.rooms.get(roomId).delete(ws);
      
      if (this.rooms.get(roomId).size === 0) {
        this.rooms.delete(roomId);
      }
    }
    
    ws.currentRoom = null;
    
    this.sendMessage(ws, {
      type: 'left_room',
      payload: { roomId }
    });
  }

  handleSendMessage(ws, payload) {
    const { roomId, message } = payload;
    
    if (!ws.userId) {
      this.sendError(ws, 'Authentication required');
      return;
    }
    
    this.broadcastToRoom(roomId, {
      type: 'new_message',
      payload: {
        userId: ws.userId,
        message,
        timestamp: new Date().toISOString()
      }
    });
  }

  handleSubscribeAuction(ws, payload) {
    const { auctionId } = payload;
    
    if (!ws.userId) {
      this.sendError(ws, 'Authentication required');
      return;
    }
    
    ws.subscribedAuctions = ws.subscribedAuctions || new Set();
    ws.subscribedAuctions.add(auctionId);
    
    this.sendMessage(ws, {
      type: 'subscribed_auction',
      payload: { auctionId }
    });
  }

  handleUnsubscribeAuction(ws, payload) {
    const { auctionId } = payload;
    
    if (ws.subscribedAuctions) {
      ws.subscribedAuctions.delete(auctionId);
    }
    
    this.sendMessage(ws, {
      type: 'unsubscribed_auction',
      payload: { auctionId }
    });
  }

  handleDisconnection(ws) {
    if (ws.userId) {
      this.clients.delete(ws.userId);
      
      // Remove from all rooms
      if (ws.currentRoom && this.rooms.has(ws.currentRoom)) {
        this.rooms.get(ws.currentRoom).delete(ws);
      }
      
      console.log(`User ${ws.userId} disconnected`);
    }
  }

  sendMessage(ws, message) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  sendError(ws, error) {
    this.sendMessage(ws, {
      type: 'error',
      payload: { error }
    });
  }

  broadcastToRoom(roomId, message, excludeWs = null) {
    if (this.rooms.has(roomId)) {
      this.rooms.get(roomId).forEach(ws => {
        if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
          this.sendMessage(ws, message);
        }
      });
    }
  }

  broadcastToUser(userId, message) {
    const ws = this.clients.get(userId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      this.sendMessage(ws, message);
    }
  }

  broadcastToAll(message) {
    this.clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        this.sendMessage(ws, message);
      }
    });
  }

  notifyAuctionUpdate(auctionId, update) {
    this.clients.forEach(ws => {
      if (ws.subscribedAuctions && ws.subscribedAuctions.has(auctionId)) {
        this.sendMessage(ws, {
          type: 'auction_update',
          payload: { auctionId, update }
        });
      }
    });
  }
}

module.exports = WebSocketService;
