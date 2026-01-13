/**
 * Standalone Web Scraper Script
 * 
 * Run this script to scrape products from e-commerce websites.
 * 
 * Usage:
 *   npm run scrape -- --retailer sephora --query "skincare" --pages 2
 *   npm run scrape -- --retailer amazon --query "moisturizer" --pages 1
 *   npm run scrape -- --retailer all --query "serum" --pages 1
 * 
 * Options:
 *   --retailer: Retailer to scrape (sephora, amazon, or all)
 *   --query: Search query
 *   --pages: Number of pages to scrape (default: 1)
 *   --save: Save results to files (default: true)
 */

import { scrapeProducts, scrapeMultipleRetailers, getConfig, allConfigs } from './lib/scraper'
import { saveProducts } from './lib/scraper/save-data'

async function main() {
  // Parse command line arguments
  const args = process.argv.slice(2)
  const retailerArg = args.find(arg => arg.startsWith('--retailer='))?.split('=')[1] || 'all'
  const queryArg = args.find(arg => arg.startsWith('--query='))?.split('=')[1] || 'skincare'
  const pagesArg = args.find(arg => arg.startsWith('--pages='))?.split('=')[1] || '1'
  const saveArg = args.find(arg => arg.startsWith('--save='))?.split('=')[1] !== 'false'
  
  const maxPages = parseInt(pagesArg, 10) || 1
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('🕷️  Web Scraper - E-commerce Product Scraper')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  console.log(`Retailer: ${retailerArg}`)
  console.log(`Query: "${queryArg}"`)
  console.log(`Max Pages: ${maxPages}`)
  console.log(`Save Files: ${saveArg}\n`)
  
  try {
    let products
    
    if (retailerArg === 'all') {
      // Scrape all configured retailers
      console.log('Scraping all retailers...\n')
      products = await scrapeMultipleRetailers(allConfigs, queryArg, maxPages)
    } else {
      // Scrape specific retailer
      const config = getConfig(retailerArg)
      if (!config) {
        console.error(`❌ Unknown retailer: ${retailerArg}`)
        console.log(`Available retailers: sephora, amazon, all`)
        process.exit(1)
      }
      
      products = await scrapeProducts(config, queryArg, maxPages)
    }
    
    // Display results
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('📊 Scraping Results')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
    console.log(`Total products scraped: ${products.length}\n`)
    
    if (products.length > 0) {
      console.log('Sample products:')
      products.slice(0, 5).forEach((product, index) => {
        console.log(`\n${index + 1}. ${product.title}`)
        console.log(`   Price: ${product.price}`)
        console.log(`   Retailer: ${product.retailer}`)
        console.log(`   Link: ${product.link}`)
      })
      
      // Save to files if requested
      if (saveArg) {
        const sanitizedQuery = queryArg.replace(/[^a-z0-9]/gi, '-').toLowerCase()
        const filename = `${retailerArg}-${sanitizedQuery}-${Date.now()}`
        const { jsonPath, csvPath } = await saveProducts(products, filename)
        
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log('💾 Files Saved')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
        console.log(`JSON: ${jsonPath}`)
        console.log(`CSV: ${csvPath}`)
      }
    } else {
      console.log('⚠️  No products found. This could be due to:')
      console.log('   - Invalid search query')
      console.log('   - Website structure changed (selectors need updating)')
      console.log('   - Anti-bot detection blocking the scraper')
      console.log('   - Network issues')
    }
    
    console.log('\n✅ Scraping completed!\n')
    
  } catch (error: any) {
    console.error('\n❌ Scraping failed:', error.message)
    console.error('\nTroubleshooting:')
    console.error('   - Make sure Puppeteer dependencies are installed')
    console.error('   - Check your internet connection')
    console.error('   - Verify the website is accessible')
    console.error('   - Some websites may block automated scraping')
    process.exit(1)
  }
}

// Run the scraper
main().catch(console.error)


