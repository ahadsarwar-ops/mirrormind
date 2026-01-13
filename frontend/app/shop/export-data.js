/**
 * Export Scraped Skincare Products Data
 * 
 * This script exports scraped product data to JSON and CSV formats
 * 
 * Usage:
 *   node export-data.js
 * 
 * Or in browser console:
 *   fetch('/api/scrape-skincare').then(r => r.json()).then(data => {
 *     // Export to JSON
 *     const json = JSON.stringify(data, null, 2);
 *     const blob = new Blob([json], { type: 'application/json' });
 *     const url = URL.createObjectURL(blob);
 *     const a = document.createElement('a');
 *     a.href = url;
 *     a.download = 'skincare-products.json';
 *     a.click();
 *   });
 */

// For Node.js environment
if (typeof require !== 'undefined') {
  const fs = require('fs');
  const path = require('path');

  async function exportData() {
    try {
      console.log('🔍 Fetching skincare products...');
      
      // In Node.js, you'll need to provide the full URL
      const API_URL = process.env.API_URL || 'http://localhost:3000/api/scrape-skincare';
      
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch products');
      }

      console.log(`✅ Found ${data.products.length} products`);
      console.log(`📍 Location: ${data.location.country} (${data.location.currency})`);

      // Export to JSON
      const jsonData = {
        scrapedAt: new Date().toISOString(),
        location: data.location,
        products: data.products,
        total: data.products.length,
      };

      const jsonPath = path.join(__dirname, 'skincare-products.json');
      fs.writeFileSync(jsonPath, JSON.stringify(jsonData, null, 2));
      console.log(`✅ Exported to: ${jsonPath}`);

      // Export to CSV
      const csvRows = [
        ['Name', 'Description', 'Price', 'Currency', 'Original Price', 'Image URL', 'Product URL', 'Retailer'],
        ...data.products.map(p => [
          p.name,
          p.description,
          p.price,
          p.currency,
          p.originalPrice,
          p.imageUrl,
          p.productUrl,
          p.retailer,
        ]),
      ];

      const csv = csvRows.map(row => 
        row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ).join('\n');

      const csvPath = path.join(__dirname, 'skincare-products.csv');
      fs.writeFileSync(csvPath, csv);
      console.log(`✅ Exported to: ${csvPath}`);

      console.log('\n📊 Summary:');
      console.log(`   Products: ${data.products.length}`);
      console.log(`   Location: ${data.location.country}`);
      console.log(`   Currency: ${data.location.currency}`);
      console.log(`   Retailers: ${[...new Set(data.products.map(p => p.retailer))].join(', ')}`);

    } catch (error) {
      console.error('❌ Error:', error.message);
      process.exit(1);
    }
  }

  // Run if executed directly
  if (require.main === module) {
    exportData();
  }

  module.exports = { exportData };
}

// Browser-friendly export function
if (typeof window !== 'undefined') {
  window.exportSkincareData = async function(format = 'json') {
    try {
      const response = await fetch('/api/scrape-skincare');
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch products');
      }

      if (format === 'json') {
        const jsonData = {
          scrapedAt: new Date().toISOString(),
          location: data.location,
          products: data.products,
          total: data.products.length,
        };

        const json = JSON.stringify(jsonData, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skincare-products.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else if (format === 'csv') {
        const csvRows = [
          ['Name', 'Description', 'Price', 'Currency', 'Original Price', 'Image URL', 'Product URL', 'Retailer'],
          ...data.products.map(p => [
            p.name,
            p.description,
            p.price,
            p.currency,
            p.originalPrice,
            p.imageUrl,
            p.productUrl,
            p.retailer,
          ]),
        ];

        const csv = csvRows.map(row => 
          row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skincare-products.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      console.log(`✅ Exported ${data.products.length} products as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('❌ Export error:', error);
      alert('Failed to export data: ' + error.message);
    }
  };
}

