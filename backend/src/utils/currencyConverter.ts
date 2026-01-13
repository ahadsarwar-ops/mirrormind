/**
 * Currency Converter Utility
 * Converts prices based on user location
 */

// Currency codes by country
const COUNTRY_CURRENCIES: Record<string, string> = {
  'pakistan': 'PKR',
  'united states': 'USD',
  'usa': 'USD',
  'united kingdom': 'GBP',
  'uk': 'GBP',
  'canada': 'CAD',
  'australia': 'AUD',
  'india': 'INR',
  'uae': 'AED',
  'saudi arabia': 'SAR',
  'bangladesh': 'BDT',
  'sri lanka': 'LKR',
  'nepal': 'NPR',
  'afghanistan': 'AFN',
  'iran': 'IRR',
  'turkey': 'TRY',
  'china': 'CNY',
  'japan': 'JPY',
  'south korea': 'KRW',
  'singapore': 'SGD',
  'malaysia': 'MYR',
  'thailand': 'THB',
  'philippines': 'PHP',
  'indonesia': 'IDR',
  'vietnam': 'VND',
  'france': 'EUR',
  'germany': 'EUR',
  'italy': 'EUR',
  'spain': 'EUR',
  'netherlands': 'EUR',
  'belgium': 'EUR',
  'portugal': 'EUR',
  'greece': 'EUR',
  'poland': 'PLN',
  'russia': 'RUB',
  'brazil': 'BRL',
  'mexico': 'MXN',
  'argentina': 'ARS',
  'south africa': 'ZAR',
  'egypt': 'EGP',
  'nigeria': 'NGN',
  'kenya': 'KES',
}

// Base prices in USD (approximate)
const BASE_PRICES_USD: Record<string, number> = {
  'prod-1': 6.80,  // The Ordinary Hyaluronic Acid
  'prod-2': 5.90,  // The Ordinary Niacinamide
  'prod-3': 18.99, // CeraVe Vitamin C Serum
  'prod-4': 9.80,  // The Ordinary Retinol
  'prod-5': 5.50,  // The Ordinary Salicylic Acid
  'prod-6': 13.99, // CeraVe Daily Lotion
  'prod-7': 15.99, // CeraVe Moisturizing Cream
  'prod-8': 12.99, // Neutrogena Oil-Free
  'prod-9': 11.99, // CeraVe Foaming Cleanser
  'prod-10': 11.99, // CeraVe Hydrating Cleanser
  'prod-11': 10.99, // Neutrogena SPF 50
  'prod-12': 14.99, // CeraVe SPF 30
  'prod-13': 7.20,  // The Ordinary AHA/BHA
  'prod-14': 7.90,  // The Ordinary Azelaic Acid
}

// Exchange rates (approximate, should be updated from API)
const EXCHANGE_RATES: Record<string, number> = {
  'USD': 1.0,
  'PKR': 278.50,  // Pakistani Rupee
  'GBP': 0.79,    // British Pound
  'CAD': 1.35,    // Canadian Dollar
  'AUD': 1.52,    // Australian Dollar
  'INR': 83.20,   // Indian Rupee
  'AED': 3.67,    // UAE Dirham
  'SAR': 3.75,    // Saudi Riyal
  'BDT': 109.50,  // Bangladeshi Taka
  'LKR': 325.00,  // Sri Lankan Rupee
  'NPR': 133.00,  // Nepalese Rupee
  'AFN': 70.00,   // Afghan Afghani
  'IRR': 42000,   // Iranian Rial
  'TRY': 32.50,   // Turkish Lira
  'CNY': 7.25,    // Chinese Yuan
  'JPY': 150.00,  // Japanese Yen
  'KRW': 1330.00, // South Korean Won
  'SGD': 1.34,    // Singapore Dollar
  'MYR': 4.70,    // Malaysian Ringgit
  'THB': 35.50,   // Thai Baht
  'PHP': 56.00,   // Philippine Peso
  'IDR': 15700,   // Indonesian Rupiah
  'VND': 24500,   // Vietnamese Dong
  'EUR': 0.92,    // Euro
  'PLN': 4.00,    // Polish Zloty
  'RUB': 92.00,   // Russian Ruble
  'BRL': 4.95,    // Brazilian Real
  'MXN': 17.00,   // Mexican Peso
  'ARS': 850.00,  // Argentine Peso
  'ZAR': 18.50,   // South African Rand
  'EGP': 30.90,   // Egyptian Pound
  'NGN': 1450.00, // Nigerian Naira
  'KES': 130.00,  // Kenyan Shilling
}

/**
 * Get currency code for a country
 */
export function getCurrencyForCountry(country: string): string {
  if (!country) return 'USD'
  
  const countryLower = country.toLowerCase()
  
  // Direct match
  if (COUNTRY_CURRENCIES[countryLower]) {
    return COUNTRY_CURRENCIES[countryLower]
  }
  
  // Partial match
  for (const [key, currency] of Object.entries(COUNTRY_CURRENCIES)) {
    if (countryLower.includes(key) || key.includes(countryLower)) {
      return currency
    }
  }
  
  // Default to USD
  return 'USD'
}

/**
 * Convert price from USD to target currency
 */
export function convertPrice(priceUSD: number, targetCurrency: string): number {
  const rate = EXCHANGE_RATES[targetCurrency] || 1.0
  const converted = priceUSD * rate
  
  // Round to 2 decimal places for most currencies, or whole number for some
  if (['PKR', 'INR', 'BDT', 'LKR', 'NPR', 'AFN', 'IRR', 'IDR', 'VND', 'NGN', 'KES'].includes(targetCurrency)) {
    return Math.round(converted)
  }
  
  return Math.round(converted * 100) / 100
}

/**
 * Format price with currency symbol
 */
export function formatPrice(price: number, currency: string): string {
  const symbols: Record<string, string> = {
    'USD': '$',
    'PKR': 'Rs.',
    'GBP': '£',
    'CAD': 'C$',
    'AUD': 'A$',
    'INR': '₹',
    'AED': 'AED',
    'SAR': 'SAR',
    'BDT': '৳',
    'LKR': 'Rs.',
    'NPR': 'Rs.',
    'AFN': '؋',
    'IRR': '﷼',
    'TRY': '₺',
    'CNY': '¥',
    'JPY': '¥',
    'KRW': '₩',
    'SGD': 'S$',
    'MYR': 'RM',
    'THB': '฿',
    'PHP': '₱',
    'IDR': 'Rp',
    'VND': '₫',
    'EUR': '€',
    'PLN': 'zł',
    'RUB': '₽',
    'BRL': 'R$',
    'MXN': '$',
    'ARS': '$',
    'ZAR': 'R',
    'EGP': 'E£',
    'NGN': '₦',
    'KES': 'KSh',
  }
  
  const symbol = symbols[currency] || currency
  const formatted = price.toLocaleString('en-US', {
    minimumFractionDigits: currency === 'PKR' || currency === 'INR' ? 0 : 2,
    maximumFractionDigits: currency === 'PKR' || currency === 'INR' ? 0 : 2,
  })
  
  return `${symbol}${formatted}`
}

/**
 * Get base price in USD for a product
 */
export function getBasePriceUSD(productId: string): number {
  return BASE_PRICES_USD[productId] || 10.00
}

