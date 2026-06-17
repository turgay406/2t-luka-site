const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

class EmailService {
  constructor() {
    this.transporter = this.createTransporter();
    this.templates = new Map();
  }

  isConfigured() {
    return !!(process.env.EMAIL_USER && process.env.EMAIL_PASS);
  }

  createTransporter() {
    if (!this.isConfigured()) {
      console.warn('WARN: Email servisi yapılandırılmamış. EMAIL_USER ve EMAIL_PASS gerekli.');
      return null;
    }

    // Gmail/Google Workspace konfigürasyonu
    if (process.env.EMAIL_SERVICE === 'gmail') {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS // App password kullanın
        }
      });
    }

    // SMTP konfigürasyonu
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendMail(mailOptions) {
    if (!this.transporter) {
      throw new Error('Email servisi yapılandırılmamış.');
    }
    return this.transporter.sendMail(mailOptions);
  }

  async loadTemplate(templateName) {
    if (this.templates.has(templateName)) {
      return this.templates.get(templateName);
    }

    try {
      const templatePath = path.join(__dirname, '../templates/email', `${templateName}.html`);
      const template = await fs.readFile(templatePath, 'utf-8');
      this.templates.set(templateName, template);
      return template;
    } catch (error) {
      console.error(`Email template ${templateName} bulunamadı:`, error);
      return this.getDefaultTemplate(templateName);
    }
  }

  getDefaultTemplate(templateName) {
    const templates = {
      welcome: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Hoş Geldiniz!</h2>
          <p>{{firstName}} {{lastName}},</p>
          <p>Sitemize hoş geldiniz. Hesabınız başarıyla oluşturuldu.</p>
          <p>İyi alışverişler dileriz!</p>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">Bu e-posta otomatik olarak gönderilmiştir.</p>
          </div>
        </div>
      `,
      orderConfirmed: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #28a745;">Siparişiniz Onaylandı!</h2>
          <p>{{firstName}} {{lastName}},</p>
          <p>Sipariş numaranız: <strong>{{orderNumber}}</strong></p>
          <p>Toplam tutar: <strong>{{total}} TL</strong></p>
          <p>Siparişiniz hazırlanıyor ve en kısa sürede kargoya verilecektir.</p>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">Siparişinizi takip etmek için hesabınıza giriş yapabilirsiniz.</p>
          </div>
        </div>
      `,
      orderShipped: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #007bff;">Siparişiniz Kargoya Verildi!</h2>
          <p>{{firstName}} {{lastName}},</p>
          <p>Sipariş numaranız: <strong>{{orderNumber}}</strong></p>
          <p>Kargo takip numarası: <strong>{{trackingNumber}}</strong></p>
          <p>Kargo firması: <strong>{{cargoCompany}}</strong></p>
          <p>Tahmini teslimat: <strong>{{estimatedDelivery}}</strong></p>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">Kargonuzu takip edebilirsiniz.</p>
          </div>
        </div>
      `,
      passwordReset: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc3545;">Şifre Sıfırlama</h2>
          <p>{{firstName}} {{lastName}},</p>
          <p>Şifre sıfırlama talebinde bulundunuz.</p>
          <p>Aşağıdaki bağlantıya tıklayarak yeni şifrenizi belirleyebilirsiniz:</p>
          <a href="{{resetLink}}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Şifre Sıfırla</a>
          <p style="margin-top: 20px; color: #666;">Bu bağlantı 1 saat geçerlidir.</p>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">Eğer bu talebi siz yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.</p>
          </div>
        </div>
      `,
      cartAbandonment: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #ff6b35;">Sepetinizi Unutmayın!</h2>
          <p>{{firstName}} {{lastName}},</p>
          <p>Sepetinizde {{itemCount}} ürün bekliyor!</p>
          <p>Toplam tutar: <strong>{{cartTotal}} TL</strong></p>
          <p>Alışverişinizi tamamlamak için aşağıdaki bağlantıya tıklayın:</p>
          <a href="{{cartLink}}" style="background-color: #ff6b35; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Sepete Dön</a>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">Bu fırsatı kaçırmayın!</p>
          </div>
        </div>
      `,
      newsletter: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">{{subject}}</h2>
          <div style="margin: 20px 0;">
            {{content}}
          </div>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">
              <a href="{{unsubscribeLink}}">Listeden çıkmak için tıklayın</a>
            </p>
          </div>
        </div>
      `
    };

    return templates[templateName] || `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>{{subject}}</h2>
        <p>{{content}}</p>
      </div>
    `;
  }

  replaceTemplateVariables(template, variables) {
    let result = template;
    Object.keys(variables).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, variables[key] || '');
    });
    return result;
  }

  // HOŞ GELDİN EMAİLİ
  async sendWelcomeEmail(user) {
    try {
      const template = await this.loadTemplate('welcome');
      const html = this.replaceTemplateVariables(template, {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      });

      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: `${process.env.SITE_NAME} - Hoş Geldiniz!`,
        html
      };

      const result = await this.sendMail(mailOptions);
      console.log('Hoş geldin emaili gönderildi:', user.email);
      return result;

    } catch (error) {
      console.error('Hoş geldin emaili gönderilirken hata:', error);
      throw error;
    }
  }

  // SİPARİŞ ONAY EMAİLİ
  async sendOrderConfirmationEmail(order, user) {
    try {
      const template = await this.loadTemplate('orderConfirmed');
      const html = this.replaceTemplateVariables(template, {
        firstName: user.firstName,
        lastName: user.lastName,
        orderNumber: order.orderNumber,
        total: order.total.toFixed(2),
        orderDate: new Date(order.createdAt).toLocaleDateString('tr-TR')
      });

      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: `Sipariş Onayı - ${order.orderNumber}`,
        html
      };

      const result = await this.sendMail(mailOptions);
      console.log('Sipariş onay emaili gönderildi:', user.email);
      return result;

    } catch (error) {
      console.error('Sipariş onay emaili gönderilirken hata:', error);
      throw error;
    }
  }

  // KARGO EMAİLİ
  async sendShippingEmail(order, user) {
    try {
      const template = await this.loadTemplate('orderShipped');
      const html = this.replaceTemplateVariables(template, {
        firstName: user.firstName,
        lastName: user.lastName,
        orderNumber: order.orderNumber,
        trackingNumber: order.shipping?.trackingNumber || 'Yakında',
        cargoCompany: order.shipping?.company || 'Kargo Firması',
        estimatedDelivery: order.shipping?.estimatedDelivery ? 
          new Date(order.shipping.estimatedDelivery).toLocaleDateString('tr-TR') : 
          '2-3 gün içinde'
      });

      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: `Kargoya Verildi - ${order.orderNumber}`,
        html
      };

      const result = await this.sendMail(mailOptions);
      console.log('Kargo emaili gönderildi:', user.email);
      return result;

    } catch (error) {
      console.error('Kargo emaili gönderilirken hata:', error);
      throw error;
    }
  }

  // ŞİFRE SIFIRLAMA EMAİLİ
  async sendPasswordResetEmail(user, resetToken) {
    try {
      const template = await this.loadTemplate('passwordReset');
      const resetLink = `${process.env.SITE_URL}/reset-password?token=${resetToken}`;
      
      const html = this.replaceTemplateVariables(template, {
        firstName: user.firstName,
        lastName: user.lastName,
        resetLink
      });

      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: 'Şifre Sıfırlama Talebi',
        html
      };

      const result = await this.sendMail(mailOptions);
      console.log('Şifre sıfırlama emaili gönderildi:', user.email);
      return result;

    } catch (error) {
      console.error('Şifre sıfırlama emaili gönderilirken hata:', error);
      throw error;
    }
  }

  // SEPET TERKETME EMAİLİ
  async sendCartAbandonmentEmail(user, cartData) {
    try {
      const template = await this.loadTemplate('cartAbandonment');
      const cartLink = `${process.env.SITE_URL}/cart`;
      
      const html = this.replaceTemplateVariables(template, {
        firstName: user.firstName,
        lastName: user.lastName,
        itemCount: cartData.items.length,
        cartTotal: cartData.total.toFixed(2),
        cartLink
      });

      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: 'Sepetinizi Unutmayın!',
        html
      };

      const result = await this.sendMail(mailOptions);
      console.log('Sepet terketme emaili gönderildi:', user.email);
      return result;

    } catch (error) {
      console.error('Sepet terketme emaili gönderilirken hata:', error);
      throw error;
    }
  }

  // TOPLU EMAİL GÖNDERİMİ (Newsletter)
  async sendBulkEmail(recipients, subject, content, unsubscribeLink) {
    const results = [];
    const template = await this.loadTemplate('newsletter');

    for (const recipient of recipients) {
      try {
        const html = this.replaceTemplateVariables(template, {
          firstName: recipient.firstName || '',
          lastName: recipient.lastName || '',
          subject,
          content,
          unsubscribeLink: unsubscribeLink || `${process.env.SITE_URL}/unsubscribe?email=${recipient.email}`
        });

        const mailOptions = {
          from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
          to: recipient.email,
          subject,
          html
        };

        const result = await this.sendMail(mailOptions);
        results.push({
          email: recipient.email,
          success: true,
          messageId: result.messageId
        });

        // Rate limiting - emailler arası kısa bekleme
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error(`Bulk email gönderim hatası (${recipient.email}):`, error);
        results.push({
          email: recipient.email,
          success: false,
          error: error.message
        });
      }
    }

    return {
      total: recipients.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      details: results
    };
  }

  // KAMPANYA EMAİLİ
  async sendCampaignEmail(user, campaign) {
    try {
      const template = await this.loadTemplate('newsletter');
      const campaignLink = `${process.env.SITE_URL}/campaign/${campaign._id}`;
      
      let content = `
        <div style="margin: 20px 0;">
          <img src="${campaign.image}" alt="${campaign.title}" style="max-width: 100%; height: auto;">
        </div>
        <h3>${campaign.title}</h3>
        <p>${campaign.description}</p>
        <div style="margin: 30px 0;">
          <a href="${campaignLink}" style="background-color: #ff6b35; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Kampanyayı Gör</a>
        </div>
      `;
      
      const html = this.replaceTemplateVariables(template, {
        firstName: user.firstName,
        lastName: user.lastName,
        subject: campaign.title,
        content,
        unsubscribeLink: `${process.env.SITE_URL}/unsubscribe?email=${user.email}`
      });

      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: `🔥 ${campaign.title}`,
        html
      };

      const result = await this.sendMail(mailOptions);
      console.log('Kampanya emaili gönderildi:', user.email);
      return result;

    } catch (error) {
      console.error('Kampanya emaili gönderilirken hata:', error);
      throw error;
    }
  }

  // DEALER BİLGİ EMAİLİ
  async sendDealerCredentials(dealer, tempPassword) {
    try {
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #28a745;">Dealer Hesabınız Oluşturuldu!</h2>
          <p>${dealer.firstName} ${dealer.lastName},</p>
          <p>Dealer hesabınız başarıyla oluşturuldu.</p>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3>Giriş Bilgileriniz:</h3>
            <p><strong>Email:</strong> ${dealer.email}</p>
            <p><strong>Geçici Şifre:</strong> ${tempPassword}</p>
            <p><strong>İndirim Oranı:</strong> %${dealer.dealerInfo.discountRate}</p>
          </div>
          <p style="color: #dc3545;">Güvenliğiniz için ilk girişinizde şifrenizi değiştirmenizi öneririz.</p>
          <a href="${process.env.SITE_URL}/login" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Giriş Yap</a>
        </div>
      `;

      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to: dealer.email,
        subject: 'Dealer Hesabı Oluşturuldu',
        html
      };

      const result = await this.sendMail(mailOptions);
      console.log('Dealer bilgi emaili gönderildi:', dealer.email);
      return result;

    } catch (error) {
      console.error('Dealer bilgi emaili gönderilirken hata:', error);
      throw error;
    }
  }

  // TEST EMAİLİ
  async sendTestEmail(to) {
    try {
      const mailOptions = {
        from: `"${process.env.SITE_NAME}" <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Test Email - Email Servisi Çalışıyor',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Email Servisi Test</h2>
            <p>Bu bir test emailidir. Email servisiniz düzgün çalışıyor.</p>
            <p>Tarih: ${new Date().toLocaleString('tr-TR')}</p>
          </div>
        `
      };

      const result = await this.sendMail(mailOptions);
      console.log('Test emaili gönderildi:', to);
      return result;

    } catch (error) {
      console.error('Test emaili gönderilirken hata:', error);
      throw error;
    }
  }
}

module.exports = new EmailService(); 
