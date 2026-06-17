import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [supportMessages, setSupportMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const { user, token } = useAuth();

  useEffect(() => {
    let isActive = true;
    let activeSocket = null;
    let idleId = null;
    let timeoutId = null;

    // Socket bağlantısını ilk boyamadan sonra kur
    const serverUrl = process.env.REACT_APP_SERVER_URL || window.location.origin;
    const connectSocket = async () => {
      try {
        const { io } = await import('socket.io-client');
        if (!isActive) return;

        const newSocket = io(serverUrl, {
          auth: token ? { token } : undefined
        });

        activeSocket = newSocket;

        newSocket.on('connect', () => {
          console.log('Socket connected');
          setConnected(true);

          if (user) {
            newSocket.emit('subscribe_notifications');
          }
        });

        newSocket.on('disconnect', () => {
          console.log('Socket disconnected');
          setConnected(false);
        });

        newSocket.on('notification', (notification) => {
          setNotifications(prev => [notification, ...prev]);
          toast.info(notification.message);
        });

        newSocket.on('support_message', (message) => {
          setSupportMessages(prev => [...prev, message]);
        });

        newSocket.on('whatsapp_order_status', (status) => {
          if (status.status === 'success') {
            toast.success(status.message);
          } else {
            toast.error(status.message);
          }
        });

        newSocket.on('cart_reminder', (reminder) => {
          toast.info(reminder.message, {
            autoClose: 10000,
            onClick: () => {
              window.location.href = '/cart';
            }
          });
        });

        newSocket.on('exit_offer', (offer) => {
          window.exitOffer = offer;
          window.dispatchEvent(new CustomEvent('showExitOffer', { detail: offer }));
        });

        newSocket.on('stock_update', (update) => {
          window.dispatchEvent(new CustomEvent('stockUpdate', { detail: update }));
        });

        newSocket.on('online_users', (count) => {
          setOnlineUsers(count);
        });

        if (user?.role === 'admin') {
          newSocket.on('admin_notification', (notification) => {
            toast.info(notification.message);
          });

          newSocket.on('new_support_request', (request) => {
            toast.info(`Yeni destek talebi: ${request.user.name}`);
          });
        }

        setSocket(newSocket);
        window.socket = newSocket;
      } catch (error) {
        console.error('Socket initialization error:', error);
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(connectSocket, { timeout: 3000 });
    } else {
      timeoutId = window.setTimeout(connectSocket, 1500);
    }

    return () => {
      isActive = false;
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      if (activeSocket) {
        activeSocket.close();
      }
      window.socket = null;
      setSocket(null);
      setConnected(false);
    };
  }, [token, user]);

  // Canlı desteğe katıl
  const joinSupport = (userId = null) => {
    if (socket) {
      socket.emit('join_support', { userId: userId || user?._id });
    }
  };

  // Destek mesajı gönder
  const sendSupportMessage = (message) => {
    if (socket) {
      socket.emit('support_message', { message });
    }
  };

  // WhatsApp siparişi
  const sendWhatsAppOrder = (orderData) => {
    if (socket) {
      socket.emit('whatsapp_order', orderData);
    }
  };

  // Ürün takibine başla
  const watchProduct = (productId) => {
    if (socket) {
      socket.emit('watch_product', productId);
    }
  };

  // Ürün takibini durdur
  const unwatchProduct = (productId) => {
    if (socket) {
      socket.emit('unwatch_product', productId);
    }
  };

  // Sayfa çıkış niyeti
  const triggerExitIntent = () => {
    if (socket) {
      socket.emit('page_exit_intent');
    }
  };

  // Terkedilmiş sepet bildirimi
  const notifyCartAbandoned = (cartData) => {
    if (socket) {
      socket.emit('cart_abandoned', cartData);
    }
  };

  // Bildirimi okundu olarak işaretle
  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    );
  };

  // Tüm bildirimleri temizle
  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = {
    socket,
    connected,
    notifications,
    supportMessages,
    onlineUsers,
    joinSupport,
    sendSupportMessage,
    sendWhatsAppOrder,
    watchProduct,
    unwatchProduct,
    triggerExitIntent,
    notifyCartAbandoned,
    markNotificationAsRead,
    clearNotifications
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}; 
