/**
 * Data Saving Utilities
 * 
 * This module provides functions to save scraped product data
 * in JSON and CSV formats.
 */

import * as fs from 'fs/promises'
import * as path from 'path'
import { ScrapedProduct } from './scraper'

/**
 * Save products to JSON file
 */
export async function saveToJSON(
  products: ScrapedProduct[],
  filename: string = `products-${Date.now()}.json`
): Promise<string> {
  const dataDir = path.join(path.resolve(process.cwd(), '..'), 'data', 'scraped')
  
  // Create directory if it doesn't exist
  await fs.mkdir(dataDir, { recursive: true })
  
  const filePath = path.join(dataDir, filename)
  const jsonData = JSON.stringify(products, null, 2)
  
  await fs.writeFile(filePath, jsonData, 'utf-8')
  
  console.log(`✅ Saved ${products.length} products to JSON: ${filePath}`)
  return filePath
}

/**
 * Convert products to CSV format
 */
function productsToCSV(products: ScrapedProduct[]): string {
  if (products.length === 0) return ''
  
  // CSV headers
  const headers = ['Title', 'Price', 'Link', 'Image URL', 'Retailer', 'Scraped At']
  
  // CSV rows
  const rows = products.map(product => [
    escapeCSV(product.title),
    escapeCSV(product.price),
    escapeCSV(product.link),
    escapeCSV(product.imageUrl),
    escapeCSV(product.retailer),
    escapeCSV(product.scrapedAt),
  ])
  
  // Combine headers and rows
  const csvLines = [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ]
  
  return csvLines.join('\n')
}

/**
 * Escape CSV field (handle commas and quotes)
 */
function escapeCSV(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`
  }
  return field
}

/**
 * Save products to CSV file
 */
export async function saveToCSV(
  products: ScrapedProduct[],
  filename: string = `products-${Date.now()}.csv`
): Promise<string> {
  const dataDir = path.join(path.resolve(process.cwd(), '..'), 'data', 'scraped')
  
  // Create directory if it doesn't exist
  await fs.mkdir(dataDir, { recursive: true })
  
  const filePath = path.join(dataDir, filename)
  const csvData = productsToCSV(products)
  
  await fs.writeFile(filePath, csvData, 'utf-8')
  
  console.log(`✅ Saved ${products.length} products to CSV: ${filePath}`)
  return filePath
}

/**
 * Save products to both JSON and CSV
 */
export async function saveProducts(
  products: ScrapedProduct[],
  baseFilename?: string
): Promise<{ jsonPath: string; csvPath: string }> {
  const timestamp = Date.now()
  const jsonFilename = baseFilename ? `${baseFilename}.json` : `products-${timestamp}.json`
  const csvFilename = baseFilename ? `${baseFilename}.csv` : `products-${timestamp}.csv`
  
  const jsonPath = await saveToJSON(products, jsonFilename)
  const csvPath = await saveToCSV(products, csvFilename)
  
  return { jsonPath, csvPath }
}

/**
 * Load products from JSON file
 */
export async function loadFromJSON(filePath: string): Promise<ScrapedProduct[]> {
  try {
    const fileContent = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(fileContent) as ScrapedProduct[]
  } catch (error) {
    console.error(`Error loading JSON file: ${error}`)
    return []
  }
}


