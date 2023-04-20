// Advanced React hooks for NFT marketplace
import { useState, useEffect, useRef, useCallback } from 'react';

// Hook for managing favorites
export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('nft_favorites');
    if (stored) {
      setFavorites(JSON.parse(stored));
    }
  }, []);

  const addToFavorites = useCallback((nftId: string) => {
    setFavorites(prev => {
      const updated = [...prev, nftId];
      localStorage.setItem('nft_favorites', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFromFavorites = useCallback((nftId: string) => {
    setFavorites(prev => {
      const updated = prev.filter(id => id !== nftId);
      localStorage.setItem('nft_favorites', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isFavorite = useCallback((nftId: string) => {
    return favorites.includes(nftId);
  }, [favorites]);

  return { favorites, addToFavorites, removeFromFavorites, isFavorite };
};

// Hook for managing shopping cart
export const useCart = () => {
  const [cartItems, setCartItems] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('nft_cart');
    if (stored) {
      setCartItems(JSON.parse(stored));
    }
  }, []);

  const addToCart = useCallback((nftId: string) => {
    setCartItems(prev => {
      if (prev.includes(nftId)) return prev;
      const updated = [...prev, nftId];
      localStorage.setItem('nft_cart', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFromCart = useCallback((nftId: string) => {
    setCartItems(prev => {
      const updated = prev.filter(id => id !== nftId);
      localStorage.setItem('nft_cart', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    localStorage.removeItem('nft_cart');
  }, []);

  return { cartItems, addToCart, removeFromCart, clearCart };
};

// Hook for real-time price tracking
export const usePriceTracker = (nftId: string) => {
  const [priceHistory, setPriceHistory] = useState<Array<{price: number, timestamp: Date}>>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(0);

  useEffect(() => {
    const fetchPriceHistory = async () => {
      try {
        const response = await fetch(`/api/nfts/${nftId}/price-history`);
        const data = await response.json();
        setPriceHistory(data.history);
        setCurrentPrice(data.currentPrice);
      } catch (error) {
        console.error('Error fetching price history:', error);
      }
    };

    if (nftId) {
      fetchPriceHistory();
      const interval = setInterval(fetchPriceHistory, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [nftId]);

  return { priceHistory, currentPrice };
};

// Hook for managing notifications
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const addNotification = useCallback((notification: any) => {
    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
  }, []);

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  return { notifications, unreadCount, addNotification, markAsRead, markAllAsRead };
};
