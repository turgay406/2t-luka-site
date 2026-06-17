// Copy this file to config.js and fill in your actual values

module.exports = {
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    siteUrl: process.env.SITE_URL || 'http://localhost:3000',
    siteName: process.env.SITE_NAME || 'E-Commerce Store'
  },

  // Database
  database: {
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce',
    dbName: process.env.DB_NAME || 'ecommerce'
  },

  // Authentication
  auth: {
    jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-here',
    jwtExpire: process.env.JWT_EXPIRE || '7d'
  },

  // Email Configuration
  email: {
    service: process.env.EMAIL_SERVICE || 'gmail',
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password',
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: process.env.SMTP_PORT || 587
  },

  // Payment Gateways
  payments: {
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_your_stripe_secret_key',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || 'whsec_your_webhook_secret'
    },
    iyzico: {
      apiKey: process.env.IYZICO_API_KEY || 'your_iyzico_api_key',
      secretKey: process.env.IYZICO_SECRET_KEY || 'your_iyzico_secret_key',
      baseUrl: process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com'
    },
    paytr: {
      merchantId: process.env.PAYTR_MERCHANT_ID || 'your_merchant_id',
      merchantKey: process.env.PAYTR_MERCHANT_KEY || 'your_merchant_key',
      merchantSalt: process.env.PAYTR_MERCHANT_SALT || 'your_merchant_salt'
    }
  },

  // Marketplace Integrations
  marketplaces: {
    trendyol: {
      apiUrl: process.env.TRENDYOL_API_URL || 'https://api.trendyol.com',
      apiKey: process.env.TRENDYOL_API_KEY || 'your_trendyol_api_key',
      secretKey: process.env.TRENDYOL_SECRET_KEY || 'your_trendyol_secret'
    },
    n11: {
      apiUrl: process.env.N11_API_URL || 'https://api.n11.com',
      apiKey: process.env.N11_API_KEY || 'your_n11_api_key',
      secretKey: process.env.N11_SECRET_KEY || 'your_n11_secret'
    },
    hepsiburada: {
      apiUrl: process.env.HEPSIBURADA_API_URL || 'https://api.hepsiburada.com',
      merchantId: process.env.HEPSIBURADA_MERCHANT_ID || 'your_merchant_id',
      username: process.env.HEPSIBURADA_USERNAME || 'your_username',
      password: process.env.HEPSIBURADA_PASSWORD || 'your_password'
    }
  },

  // Google Services
  google: {
    analyticsId: process.env.GOOGLE_ANALYTICS_ID || 'GA_MEASUREMENT_ID',
    searchConsoleSiteUrl: process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || 'https://your-site.com',
    merchantCenterId: process.env.GOOGLE_MERCHANT_CENTER_ID || 'your_merchant_center_id',
    siteVerification: process.env.GOOGLE_SITE_VERIFICATION || 'your_google_site_verification_code'
  },

  // Facebook/Meta
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || 'your_facebook_app_id',
    appSecret: process.env.FACEBOOK_APP_SECRET || 'your_facebook_app_secret',
    pageAccessToken: process.env.FACEBOOK_PAGE_ACCESS_TOKEN || 'your_page_access_token',
    domainVerification: process.env.FACEBOOK_DOMAIN_VERIFICATION || 'your_facebook_domain_verification'
  },

  // SMS Services
  sms: {
    provider: process.env.SMS_PROVIDER || 'netgsm',
    netgsm: {
      username: process.env.NETGSM_USERNAME || 'your_netgsm_username',
      password: process.env.NETGSM_PASSWORD || 'your_netgsm_password'
    }
  },

  // Cargo/Shipping
  cargo: {
    yurtici: {
      apiKey: process.env.YURTICI_API_KEY || 'your_yurtici_api_key'
    },
    mng: {
      apiKey: process.env.MNG_API_KEY || 'your_mng_api_key'
    },
    ups: {
      apiKey: process.env.UPS_API_KEY || 'your_ups_api_key'
    },
    aras: {
      apiKey: process.env.ARAS_API_KEY || 'your_aras_api_key'
    },
    jetizz: {
      apiKey: process.env.JETIZZ_API_KEY || 'your_jetizz_api_key'
    }
  },

  // WhatsApp Business API
  whatsapp: {
    token: process.env.WHATSAPP_TOKEN || 'your_whatsapp_business_token',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || 'your_phone_number_id',
    webhookVerifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'your_webhook_verify_token'
  },

  // File Storage
  storage: {
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || 'your_cloudinary_cloud_name',
      apiKey: process.env.CLOUDINARY_API_KEY || 'your_cloudinary_api_key',
      apiSecret: process.env.CLOUDINARY_API_SECRET || 'your_cloudinary_api_secret'
    }
  },

  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },

  // Security
  security: {
    rateLimitMax: process.env.RATE_LIMIT_MAX || 100,
    rateLimitWindowMs: process.env.RATE_LIMIT_WINDOW_MS || 900000
  },

  // Elasticsearch
  elasticsearch: {
    url: process.env.ELASTICSEARCH_URL || 'http://localhost:9200'
  },

  // SSL/HTTPS
  ssl: {
    certPath: process.env.SSL_CERT_PATH || '/path/to/ssl/cert.pem',
    keyPath: process.env.SSL_KEY_PATH || '/path/to/ssl/private.key'
  }
}; 