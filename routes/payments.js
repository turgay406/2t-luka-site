const express = require('express');
const crypto = require('crypto');
const Order = require('../models/Order');
const User = require('../models/User');
const auth = require('../middleware/auth');
const PaymentService = require('../services/paymentService');
const router = express.Router();

const readEnvValue = (key) => String(process.env[key] || '').trim();
const hasRequiredEnv = (keys) => keys.every((key) => readEnvValue(key));

const requireProviderConfig = (res, providerName, envKeys) => {
  if (hasRequiredEnv(envKeys)) return true;
  return res.status(503).json({
    message: `${providerName} yapılandırılmamış.`,
    missing: envKeys.filter((key) => !readEnvValue(key))
  });
};

const getStripeClient = () => {
  const secretKey = readEnvValue('STRIPE_SECRET_KEY');
  if (!secretKey) {
    return null;
  }
  try {
    return require('stripe')(secretKey);
  } catch (error) {
    console.warn('Stripe başlatılamadı, ödeme route\'ları sınırlı çalışacak:', error.message);
    return null;
  }
};

const stripe = getStripeClient();

// STRIPE ÖDEME YÖNTEMLERİ

// Payment Intent oluştur (Stripe)
router.post('/stripe/create-payment-intent', auth, async (req, res, next) => {
  try {
    if (requireProviderConfig(res, 'Stripe', ['STRIPE_SECRET_KEY']) !== true) {
      return undefined;
    }
    const { amount, currency = 'try', orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });

    const paymentIntent = await PaymentService.processPayment('stripe', {
      amount,
      currency,
      metadata: { orderId, userId: req.user.id }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });

  } catch (error) {
    next(error);
  }
});

// Stripe webhook handler (raw body ile server.js üzerinden mount edilir)
const stripeWebhook = async (req, res) => {
  const stripeWebhookSecret = readEnvValue('STRIPE_WEBHOOK_SECRET');
  if (!stripe || !stripeWebhookSecret) {
    return res.status(503).json({ message: 'Stripe yapılandırılmamış.' });
  }
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    const payload = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body, 'utf8');
    event = stripe.webhooks.constructEvent(payload, sig, stripeWebhookSecret);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Ödeme durumuna göre işlem yap
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      
      // Siparişi güncelle
      await Order.findByIdAndUpdate(paymentIntent.metadata.orderId, {
        paymentStatus: 'paid',
        status: 'confirmed',
        paymentDetails: {
          transactionId: paymentIntent.id,
          provider: 'stripe',
          amount: paymentIntent.amount / 100
        }
      });
      
      console.log('Payment succeeded:', paymentIntent.id);
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      
      await Order.findByIdAndUpdate(failedPayment.metadata.orderId, {
        paymentStatus: 'failed'
      });
      
      console.log('Payment failed:', failedPayment.id);
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
};

// IYZICO ÖDEME ENTEGRASYONU (Türkiye)
router.post('/iyzico/create-payment', auth, async (req, res) => {
  try {
    if (requireProviderConfig(res, 'Iyzico', ['IYZICO_API_KEY', 'IYZICO_SECRET_KEY']) !== true) {
      return undefined;
    }
    const { orderId, paymentCard, billingAddress } = req.body;

    const order = await Order.findById(orderId).populate('user').populate('items.product');
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // Iyzico ödeme request'i (simulated)
    const iyzicoRequest = {
      locale: 'tr',
      conversationId: orderId,
      price: order.total.toString(),
      paidPrice: order.total.toString(),
      currency: 'TRY',
      installment: '1',
      basketId: orderId,
      paymentChannel: 'WEB',
      paymentGroup: 'PRODUCT',
      paymentCard: {
        cardHolderName: paymentCard.cardHolderName,
        cardNumber: paymentCard.cardNumber,
        expireMonth: paymentCard.expireMonth,
        expireYear: paymentCard.expireYear,
        cvc: paymentCard.cvc,
        registerCard: '0'
      },
      buyer: {
        id: order.user._id.toString(),
        name: order.user.firstName,
        surname: order.user.lastName,
        gsmNumber: order.user.phone,
        email: order.user.email,
        identityNumber: '74300864791', // Test identity
        lastLoginDate: new Date().toISOString(),
        registrationDate: order.user.createdAt.toISOString(),
        registrationAddress: billingAddress.address,
        ip: req.ip,
        city: billingAddress.city,
        country: 'Turkey',
        zipCode: billingAddress.postalCode
      },
      shippingAddress: {
        contactName: `${order.shippingAddress.firstName} ${order.shippingAddress.lastName}`,
        city: order.shippingAddress.city,
        country: 'Turkey',
        address: order.shippingAddress.address,
        zipCode: order.shippingAddress.postalCode
      },
      billingAddress: {
        contactName: `${billingAddress.firstName} ${billingAddress.lastName}`,
        city: billingAddress.city,
        country: 'Turkey',
        address: billingAddress.address,
        zipCode: billingAddress.postalCode
      },
      basketItems: order.items.map((item, index) => ({
        id: item.product._id.toString(),
        name: item.product.name,
        category1: item.product.category?.name || 'General',
        itemType: 'PHYSICAL',
        price: (item.price * item.quantity).toString()
      }))
    };

    // Simulated Iyzico response
    const iyzicoResponse = {
      status: 'success',
      paymentId: `IYZ_${Date.now()}`,
      paymentStatus: 'SUCCESS',
      fraudStatus: 1,
      merchantCommissionRate: 2.9,
      merchantCommissionRateAmount: order.total * 0.029,
      iyziCommissionRateAmount: order.total * 0.025,
      iyziCommissionFee: 0.25,
      cardType: 'CREDIT_CARD',
      cardAssociation: 'MASTER_CARD',
      cardFamily: 'Bonus',
      cardToken: 'card_token_123',
      cardUserKey: 'card_user_key_123',
      binNumber: '554960',
      lastFourDigits: '0015',
      basketId: orderId,
      currency: 'TRY',
      price: order.total,
      paidPrice: order.total
    };

    if (iyzicoResponse.status === 'success') {
      // Siparişi güncelle
      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: 'paid',
        status: 'confirmed',
        paymentDetails: {
          transactionId: iyzicoResponse.paymentId,
          provider: 'iyzico',
          cardType: iyzicoResponse.cardType,
          lastFourDigits: iyzicoResponse.lastFourDigits
        }
      });
    }

    res.json({
      success: true,
      paymentId: iyzicoResponse.paymentId,
      status: iyzicoResponse.paymentStatus
    });

  } catch (error) {
    res.status(500).json({ message: 'Iyzico ödeme işleminde hata', error: error.message });
  }
});

// PAYTR ÖDEME ENTEGRASYONU (Türkiye)
router.post('/paytr/create-payment', auth, async (req, res) => {
  try {
    if (requireProviderConfig(res, 'PayTR', ['PAYTR_MERCHANT_ID', 'PAYTR_MERCHANT_KEY', 'PAYTR_MERCHANT_SALT', 'SITE_URL']) !== true) {
      return undefined;
    }
    const { orderId } = req.body;

    const order = await Order.findById(orderId).populate('user');
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // PayTR iframe için gerekli parametreler
    const paytrParams = {
      merchant_id: process.env.PAYTR_MERCHANT_ID,
      user_ip: req.ip,
      merchant_oid: orderId,
      email: order.user.email,
      payment_amount: Math.round(order.total * 100), // Kuruş cinsinden
      paytr_token: generatePayTRToken(orderId, order.total),
      user_basket: JSON.stringify(order.items.map(item => [
        item.product.name,
        item.price.toString(),
        item.quantity.toString()
      ])),
      debug_on: process.env.NODE_ENV === 'development' ? 1 : 0,
      no_installment: 0,
      max_installment: 12,
      user_name: order.user.firstName,
      user_address: order.shippingAddress.address,
      user_phone: order.user.phone,
      merchant_ok_url: `${process.env.SITE_URL}/payment/success`,
      merchant_fail_url: `${process.env.SITE_URL}/payment/failed`,
      timeout_limit: 30,
      currency: 'TL'
    };

    res.json({
      success: true,
      paymentUrl: `https://www.paytr.com/odeme/guvenli/${paytrParams.paytr_token}`,
      paytrParams
    });

  } catch (error) {
    res.status(500).json({ message: 'PayTR ödeme işleminde hata', error: error.message });
  }
});

// PayTR callback
router.post('/paytr/callback', async (req, res) => {
  try {
    if (requireProviderConfig(res, 'PayTR', ['PAYTR_MERCHANT_ID', 'PAYTR_MERCHANT_KEY', 'PAYTR_MERCHANT_SALT']) !== true) {
      return undefined;
    }
    const { merchant_oid, status, total_amount, hash, merchant_id } = req.body || {};

    if (!merchant_oid || !status || !total_amount || !hash) {
      return res.status(400).send('ERROR');
    }

    if (merchant_id && merchant_id !== readEnvValue('PAYTR_MERCHANT_ID')) {
      return res.status(400).send('ERROR');
    }

    const expectedHash = generatePayTRCallbackHash({ merchantOid: merchant_oid, status, totalAmount: total_amount });
    const receivedHash = String(hash);
    const isHashValid = receivedHash.length === expectedHash.length
      && crypto.timingSafeEqual(Buffer.from(receivedHash), Buffer.from(expectedHash));

    if (!isHashValid) {
      return res.status(400).send('ERROR');
    }

    const existingOrder = await Order.findById(merchant_oid).select('paymentStatus');
    if (!existingOrder) {
      return res.status(404).send('ERROR');
    }

    if (existingOrder.paymentStatus === 'paid') {
      return res.status(200).send('OK');
    }

    if (status === 'success') {
      await Order.findByIdAndUpdate(merchant_oid, {
        paymentStatus: 'paid',
        status: 'confirmed',
        paymentDetails: {
          transactionId: `PAYTR_${Date.now()}`,
          provider: 'paytr',
          amount: total_amount / 100
        }
      });
    } else {
      await Order.findByIdAndUpdate(merchant_oid, {
        paymentStatus: 'failed'
      });
    }

    res.status(200).send('OK');

  } catch (error) {
    res.status(500).send('ERROR');
  }
});

// KAPIDA ÖDEME
router.post('/cash-on-delivery', auth, async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bu siparişe erişim yetkiniz yok' });
    }

    // Kapıda ödeme için siparişi onayla
    await Order.findByIdAndUpdate(orderId, {
      paymentMethod: 'cash_on_delivery',
      status: 'confirmed',
      paymentStatus: 'pending'
    });

    res.json({
      success: true,
      message: 'Kapıda ödeme seçildi. Siparişiniz onaylandı.'
    });

  } catch (error) {
    res.status(500).json({ message: 'Kapıda ödeme işleminde hata', error: error.message });
  }
});

// HAVALE/EFT
router.post('/bank-transfer', auth, async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // Banka bilgileri
    const bankInfo = {
      banks: [
        {
          name: 'Ziraat Bankası',
          accountName: 'Şirket Adı',
          iban: 'TR33 0001 0000 0000 0000 0000 01',
          accountNumber: '12345678'
        },
        {
          name: 'İş Bankası',
          accountName: 'Şirket Adı',
          iban: 'TR33 0006 4000 0000 0000 0000 01',
          accountNumber: '87654321'
        }
      ],
      referenceCode: `REF-${orderId}`,
      amount: order.total,
      instructions: 'Havale açıklamasına sipariş numaranızı yazmayı unutmayın.'
    };

    await Order.findByIdAndUpdate(orderId, {
      paymentMethod: 'bank_transfer',
      status: 'pending',
      paymentStatus: 'pending'
    });

    res.json({
      success: true,
      bankInfo,
      message: 'Havale/EFT bilgileri oluşturuldu'
    });

  } catch (error) {
    res.status(500).json({ message: 'Havale/EFT işleminde hata', error: error.message });
  }
});

// TAKSİT SEÇENEKLERİNİ GETIR
router.get('/installment-options/:amount', async (req, res) => {
  try {
    const { amount } = req.params;
    const totalAmount = parseFloat(amount);

    const installmentOptions = [
      { installment: 1, rate: 0, totalAmount: totalAmount, monthlyAmount: totalAmount },
      { installment: 2, rate: 2.5, totalAmount: totalAmount * 1.025, monthlyAmount: (totalAmount * 1.025) / 2 },
      { installment: 3, rate: 4, totalAmount: totalAmount * 1.04, monthlyAmount: (totalAmount * 1.04) / 3 },
      { installment: 6, rate: 8, totalAmount: totalAmount * 1.08, monthlyAmount: (totalAmount * 1.08) / 6 },
      { installment: 9, rate: 12, totalAmount: totalAmount * 1.12, monthlyAmount: (totalAmount * 1.12) / 9 },
      { installment: 12, rate: 16, totalAmount: totalAmount * 1.16, monthlyAmount: (totalAmount * 1.16) / 12 }
    ];

    res.json(installmentOptions);

  } catch (error) {
    res.status(500).json({ message: 'Taksit seçenekleri alınırken hata', error: error.message });
  }
});

// ÖDEME DURUMUNU KONTROL ET
router.get('/status/:orderId', auth, async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bu siparişe erişim yetkiniz yok' });
    }

    res.json({
      orderId: order._id,
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      paymentDetails: order.paymentDetails,
      total: order.total
    });

  } catch (error) {
    res.status(500).json({ message: 'Ödeme durumu alınırken hata', error: error.message });
  }
});

// Helper function for PayTR token generation
function generatePayTRToken(orderId, amount) {
  const data = `${readEnvValue('PAYTR_MERCHANT_ID')}${orderId}${Math.round(amount * 100)}${readEnvValue('PAYTR_MERCHANT_SALT')}`;
  return crypto.createHmac('sha256', readEnvValue('PAYTR_MERCHANT_KEY')).update(data).digest('base64');
}

function generatePayTRCallbackHash({ merchantOid, status, totalAmount }) {
  const hashString = `${merchantOid}${readEnvValue('PAYTR_MERCHANT_SALT')}${status}${totalAmount}`;
  return crypto.createHmac('sha256', readEnvValue('PAYTR_MERCHANT_KEY')).update(hashString).digest('base64');
}

module.exports = { router, stripeWebhook }; 
