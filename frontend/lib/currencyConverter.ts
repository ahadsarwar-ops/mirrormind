/**
 * Currency Converter Utility
 * 
 * Converts prices between different currencies using exchange rate APIs
 */

export interface CurrencyConversion {
  converted: number
  rate: number
  fromCurrency: string
  toCurrency: string
}

/**
 * Convert currency using exchange rate API
 */
export async function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<CurrencyConversion> {
  if (fromCurrency === toCurrency) {
    return {
      converted: amount,
      rate: 1,
      fromCurrency,
      toCurrency,
    }
  }

  try {
    // Using exchangerate-api.com (free, no API key required)
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`)
    
    if (!response.ok) {
      throw new Error(`Exchange rate API error: ${response.status}`)
    }

    const data = await response.json()
    const rate = data.rates[toCurrency]

    if (!rate) {
      throw new Error(`Currency ${toCurrency} not found in exchange rates`)
    }

    return {
      converted: amount * rate,
      rate,
      fromCurrency,
      toCurrency,
    }
  } catch (error: any) {
    console.error('Currency conversion error:', error)
    // Fallback: return original amount with rate 1
    return {
      converted: amount,
      rate: 1,
      fromCurrency,
      toCurrency,
    }
  }
}

/**
 * Format price with currency symbol
 */
export function formatPrice(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch (error) {
    // Fallback formatting
    return `${currency} ${amount.toFixed(2)}`
  }
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    PKR: 'Rs',
    INR: '₹',
    JPY: '¥',
    CAD: 'C$',
    AUD: 'A$',
  }
  return symbols[currency] || currency
}

