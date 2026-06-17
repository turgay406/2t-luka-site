const logger = require('../utils/logger');

class NotificationService {
  /**
   * SMS Gönder (Simülasyon)
   * @param {string} phone - Alıcı telefon numarası
   * @param {string} message - Mesaj içeriği
   */
  static async sendSMS(phone, message) {
    try {
      // Gerçek SMS API (Netgsm, Mutlusms vb.) entegrasyonu buraya gelecek
      logger.info(`[SMS SIMULATOR] To: ${phone} | Message: ${message}`);
      
      // Simüle edilen başarılı yanıt
      return { success: true, messageId: `SMS_${Date.now()}` };
    } catch (error) {
      logger.error('SMS gönderimi sırasında hata:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Sipariş Onay SMS'i
   */
  static async sendOrderConfirmationSMS(order) {
    const phone = order.shippingAddress.phone;
    const msg = `Merhaba ${order.shippingAddress.firstName}, ${order.orderNumber} nolu siparisiniz alinmistir. Bizi tercih ettiginiz icin tesekkur ederiz.`;
    return this.sendSMS(phone, msg);
  }

  /**
   * Kargo Takip SMS'i
   */
  static async sendShippingSMS(order) {
    const phone = order.shippingAddress.phone;
    const msg = `Siparisiniz kargoya verildi! ${order.shipping.company} Takip No: ${order.shipping.trackingNumber}. Iyi gunlerde kullanin.`;
    return this.sendSMS(phone, msg);
  }
}

module.exports = NotificationService;
