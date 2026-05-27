const logger = require('../utils/logger');

class CurrencyService {
  constructor() {
    this.rates = null;
    this.lastUpdated = null;
  }

  getSupportedCurrencies() {
    return ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CNY', 'BRL', 'KRW', 'MXN', 'SGD'];
  }

  async fetchExchangeRates() {
    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      if (!response.ok) throw new Error('Failed to fetch rates');
      this.rates = await response.json();
      this.lastUpdated = new Date();
      logger.info('Exchange rates updated');
      return this.rates;
    } catch (error) {
      logger.error('Exchange rate fetch error:', error.message);
      return this.getFallbackRates();
    }
  }

  getFallbackRates() {
    return {
      base: 'USD',
      rates: {
        USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.12,
        JPY: 149.45, CAD: 1.36, AUD: 1.53, CNY: 7.24,
      },
    };
  }

  async convert(amount, from, to) {
    if (from === to) return amount;
    if (!this.rates || this.isStale()) await this.fetchExchangeRates();

    const rates = this.rates?.rates || this.getFallbackRates().rates;
    const fromRate = rates[from];
    const toRate = rates[to];

    if (!fromRate || !toRate) {
      logger.warn(`Exchange rate not found for ${from} or ${to}`);
      return amount;
    }

    const inUSD = amount / fromRate;
    return inUSD * toRate;
  }

  isStale() {
    if (!this.lastUpdated) return true;
    const hoursSinceUpdate = (Date.now() - this.lastUpdated.getTime()) / (1000 * 60 * 60);
    return hoursSinceUpdate > 24;
  }

  formatAmount(amount, currency, locale = 'en-US') {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  getCurrencySymbol(currency) {
    const symbols = {
      USD: '$', EUR: '€', GBP: '£', INR: '₹',
      JPY: '¥', CAD: 'C$', AUD: 'A$', CNY: '¥',
    };
    return symbols[currency] || '$';
  }
}

module.exports = new CurrencyService();
