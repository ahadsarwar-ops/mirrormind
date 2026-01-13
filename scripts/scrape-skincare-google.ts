#!/usr/bin/env tsx
/**
 * Standalone Script: Google Search-Based Skincare Scraper
 * 
 * Usage:
 *   tsx scripts/scrape-skincare-google.ts
 * 
 * This script:
 * 1. Searches Google for legitimate skincare websites
 * 2. Scrapes real products from discovered sites
 * 3. Detects location and converts prices
 * 4. Saves results to JSON file
 */

import * as fs from 'fs'
import * as path from 'path'
import {
  scrapeSkincareProductsFromGoogle,
  ScrapedProduct,
} from '../backend/src/utils/google-skincare-scraper'

async function main() {
  console.log('\n🚀 Starting Google Search-Based Skincare Scraper\n')
  
  try {
    // Scrape products
    const { products, location } = await scrapeSkincareProductsFromGoogle()
    
    // Format products for JSON export
    const exportData = {
      scrapedAt: new Date().toISOString(),
      location,
      products: products.map((product) => ({
        name: product.name,
        description: product.description,
        price: {
          original: {
            amount: product.originalPrice,
            currency: product.originalCurrency,
            formatted: formatPrice(product.originalPrice, product.originalCurrency),
          },
          converted: {
            amount: product.convertedPrice,
            currency: product.convertedCurrency,
            formatted: formatPrice(product.convertedPrice, product.convertedCurrency),
          },
        },
        imageUrl: product.imageUrl,
        productUrl: product.productUrl,
        retailer: product.retailer,
        scrapedAt: product.scrapedAt,
      })),
      total: products.length,
    }
    
    // Save to JSON file
    const outputDir = path.join(__dirname, '../data/scraped')
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `skincare-products-google-${timestamp}.json`
    const filepath = path.join(outputDir, filename)
    
    fs.writeFileSync(filepath, JSON.stringify(exportData, null, 2), 'utf-8')
    
    console.log('\n' + '='.repeat(70))
    console.log('✅ SCRAPING COMPLETE!')
    console.log('='.repeat(70))
    console.log(`📊 Total products: ${products.length}`)
    console.log(`📍 Location: ${location.country} (${location.currency})`)
    console.log(`💾 Saved to: ${filepath}`)
    console.log('='.repeat(70) + '\n')
    
    // Print summary
    console.log('\n📋 Product Summary:')
    products.forEach((product, index) => {
      console.log(`\n${index + 1}. ${product.name}`)
      console.log(`   Retailer: ${product.retailer}`)
      console.log(`   Price: ${formatPrice(product.originalPrice, product.originalCurrency)} → ${formatPrice(product.convertedPrice, product.convertedCurrency)}`)
      console.log(`   URL: ${product.productUrl}`)
    })
    
  } catch (error: any) {
    console.error('\n❌ Error:', error.message)
    console.error(error.stack)
    process.exit(1)
  }
}

/**
 * Format price with currency symbol
 */
function formatPrice(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error)
}

