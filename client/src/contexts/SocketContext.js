import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const SocketContext = createContext();

// #region debug-point B:socket-helper
const __socketDbg = (hypothesisId, msg, data = {}) => {
  if (typeof window !== 'undefined' && window.__reportDebugEvent) {
    return window.__reportDebugEvent('client/src/contexts/SocketContext.js', hypothesisId, msg, data);
  }
  return fetch('/__debug/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: 'socket-polling-400',
      runId: 'pre-fix',
      hypothesisId,
      location: 'client/src/contexts/SocketContext.js',
      msg: `[DEBUG] ${msg}`,
      data,
      ts: Date.now()
    })
  }).catch(() => { });
};
// #endregion

const shouldEnableSockets = () => {
  const explicitFlag = String(process.env.REACT_APP_ENABLE_SOCKET || '').trim().toLowerCase();
  if (explicitFlag === '1' || explicitFlag === 'true') return true;
  if (explicitFlag === '0' || explicitFlag === 'false') return false;

  const hostname = window.location.hostname;
  if (hostname === '127.0.0.1' || hostname === 'localhost') {
    return false;
  }

  return true;
};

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
    const hostname = window.location.hostname;
    const explicitFlag = String(process.env.REACT_APP_ENABLE_SOCKET || '').trim().toLowerCase();
    const socketsEnabled = shouldEnableSockets();

    // #region debug-point B:socket-gate
    __socketDbg('B', 'socket gate evaluated', {
      href: window.location.href,
      hostname,
      explicitFlag,
      socketsEnabled,
      hasExistingWindowSocket: !!window.socket
    });
    // #endregion

    if (!socketsEnabled) {
      window.socket = null;
      setSocket(null);
      setConnected(false);
      return () => {
        window.socket = null;
      };
    }

    // Socket bağlantısını ilk boyamadan sonra kur
    const serverUrl = process.env.REACT_APP_SERVER_URL || window.location.origin;
    const connectSocket = async () => {
      try {
        // #region debug-point B:connect-start
        __socketDbg('B', 'connectSocket invoked', {
          serverUrl,
          userRole: user?.role || null,
          hasToken: !!token
        });
        // #endregion
        const { io } = await import('socket.io-client');
        if (!isActive) return;

        const newSocket = io(serverUrl, {
          auth: token ? { token } : undefined,
          transports: ['websocket'],
          reconnectionAttempts: 2,
          timeout: 3000
        });

        activeSocket = newSocket;

        newSocket.on('connect', () => {
          // #region debug-point B:socket-connect
          __socketDbg('B', 'socket connected', {
            id: newSocket.id || null,
            transport: newSocket.io?.engine?.transport?.name || null
          });
          // #endregion
          setConnected(true);

          if (user) {
            newSocket.emit('subscribe_notifications');
          }
        });

        newSocket.on('disconnect', (reason) => {
          // #region debug-point B:socket-disconnect
          __socketDbg('B', 'socket disconnected', {
            reason: reason || null,
            transport: newSocket.io?.engine?.transport?.name || null
          });
          // #endregion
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

        newSocket.on('connect_error', (error) => {
          // #region debug-point B:socket-connect-error
          __socketDbg('B', 'socket connect_error', {
            message: error?.message || null,
            description: error?.description || null,
            context: error?.context?.status || null,
            transport: newSocket.io?.engine?.transport?.name || null
          });
          // #endregion
          setConnected(false);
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
        // #region debug-point B:socket-init-catch
        __socketDbg('B', 'socket initialization threw', {
          error: String(error),
          stack: error?.stack || null
        });
        // #endregion
        setConnected(false);
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(connectSocket, { timeout: 3000 });
    } else {
      timeoutId = window.setTimeout(connectSocket, 1500);
    }

    return () => {
      // #region debug-point B:socket-cleanup
      __socketDbg('B', 'socket effect cleanup', {
        hadActiveSocket: !!activeSocket
      });
      // #endregion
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
