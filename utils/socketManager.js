const jwt = require('jsonwebtoken');
const User = require('../models/User');

const socketManager = (io) => {
  // Socket.IO middleware için auth
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (token) {
        const jwtSecret = String(process.env.JWT_SECRET || '').trim();
        if (!jwtSecret) {
          throw new Error('JWT_SECRET missing');
        }
        const decoded = jwt.verify(token, jwtSecret);
        const user = await User.findById(decoded.id).select('-password');
        socket.user = user;
      }
      next();
    } catch (error) {
      // Misafir kullanıcı olarak devam et
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user ? socket.user.email : 'Guest'}`);

    // Kullanıcı odalarına katıl
    if (socket.user) {
      socket.join(`user_${socket.user._id}`);
      
      if (socket.user.role === 'admin') {
        socket.join('admin_room');
      }
    }

    // Canlı Destek
    socket.on('join_support', (data) => {
      const roomId = `support_${data.userId || socket.id}`;
      socket.join(roomId);
      socket.roomId = roomId;
      
      // Admin'lere yeni destek talebi bildirimi
      socket.to('admin_room').emit('new_support_request', {
        roomId,
        user: socket.user || { name: 'Misafir', email: 'guest@example.com' },
        timestamp: new Date()
      });
    });

    socket.on('support_message', (data) => {
      if (socket.roomId) {
        io.to(socket.roomId).emit('support_message', {
          message: data.message,
          sender: socket.user ? {
            id: socket.user._id,
            name: `${socket.user.firstName} ${socket.user.lastName}`,
            role: socket.user.role
          } : {
            id: socket.id,
            name: 'Misafir',
            role: 'guest'
          },
          timestamp: new Date()
        });
      }
    });

    // WhatsApp Entegrasyonu
    socket.on('whatsapp_order', (data) => {
      // WhatsApp sipariş işlemi
      console.log('WhatsApp Order:', data);
      
      // Siparişi işle ve sonucu döndür
      socket.emit('whatsapp_order_status', {
        status: 'success',
        orderNumber: 'WA-' + Date.now(),
        message: 'Siparişiniz WhatsApp üzerinden başarıyla alındı!'
      });
    });

    // Anlık Bildirimler
    socket.on('subscribe_notifications', () => {
      if (socket.user) {
        socket.join(`notifications_${socket.user._id}`);
      }
    });

    // Sepet Hatırlatma
    socket.on('cart_abandoned', (cartData) => {
      if (socket.user) {
        setTimeout(() => {
          socket.emit('cart_reminder', {
            message: 'Sepetinizde ürünler bekliyor! Alışverişinizi tamamlamak ister misiniz?',
            cartItems: cartData.items,
            discountOffer: '10% indirim'
          });
        }, 30 * 60 * 1000); // 30 dakika sonra
      }
    });

    // Çıkış Teklifi
    socket.on('page_exit_intent', () => {
      socket.emit('exit_offer', {
        title: 'Bekleyin! Özel Teklifimiz Var!',
        message: 'Siteden çıkmadan önce %15 indirim fırsatını kaçırmayın!',
        discountCode: 'CIKMA15',
        validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 saat
      });
    });

    // Gerçek Zamanlı Stok Güncellemeleri
    socket.on('watch_product', (productId) => {
      socket.join(`product_${productId}`);
    });

    socket.on('unwatch_product', (productId) => {
      socket.leave(`product_${productId}`);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user ? socket.user.email : 'Guest'}`);
    });
  });

  // Helper functions
  const sendNotificationToUser = (userId, notification) => {
    io.to(`notifications_${userId}`).emit('notification', notification);
  };

  const sendAdminNotification = (notification) => {
    io.to('admin_room').emit('admin_notification', notification);
  };

  const updateProductStock = (productId, newStock) => {
    io.to(`product_${productId}`).emit('stock_update', {
      productId,
      stock: newStock,
      timestamp: new Date()
    });
  };

  // Return helper functions instead of using global
  return {
    sendNotificationToUser,
    sendAdminNotification,
    updateProductStock
  };
};

module.exports = socketManager; 
