export const currencies = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  GBP: { symbol: '£', name: 'British Pound' },
  JPY: { symbol: '¥', name: 'Japanese Yen' },
  SEK: { symbol: 'kr', name: 'Swedish Krown' }
};

export const exchangeRates = {
  USD: 1,
  EUR: 0.85,
  GBP: 0.73,
  JPY: 110.5,
  SEK: 9.42
};

export const convertCurrency = (amount, fromCurrency, toCurrency) => {
  const amountInUSD = amount / exchangeRates[fromCurrency];
  return amountInUSD * exchangeRates[toCurrency];
};

export const formatCurrency = (amount, currency) => {
  return `${currencies[currency].symbol}${amount.toFixed(2)}`;
};