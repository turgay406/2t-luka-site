class ShippingService {
  static async calculateRates(provider, data) {
    switch (provider) {
      case 'yurtici':
        return this.calculateYurtici(data);
      case 'mng':
        return this.calculateMNG(data);
      case 'aras':
        return this.calculateAras(data);
      default:
        return { cost: 29.99, estimatedDays: 3 };
    }
  }

  static calculateYurtici(data) {
    // Gerçek API entegrasyonu için hazırlık
    const basePrice = 35;
    const weightPrice = (data.totalWeight || 1) * 5;
    return {
      provider: 'Yurtiçi Kargo',
      cost: basePrice + weightPrice,
      estimatedDays: '1-2 iş günü'
    };
  }

  static calculateMNG(data) {
    const basePrice = 32;
    const weightPrice = (data.totalWeight || 1) * 4.5;
    return {
      provider: 'MNG Kargo',
      cost: basePrice + weightPrice,
      estimatedDays: '2-3 iş günü'
    };
  }

  static calculateAras(data) {
    const basePrice = 30;
    const weightPrice = (data.totalWeight || 1) * 4.8;
    return {
      provider: 'Aras Kargo',
      cost: basePrice + weightPrice,
      estimatedDays: '2-3 iş günü'
    };
  }
}

module.exports = ShippingService;
