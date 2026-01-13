# Supported Retailers for Skincare Product Scraping

The web scraper now supports **8 different legal retailers** from around the world:

## 🇺🇸 US Retailers

1. **Sephora** - Premium beauty and skincare products
   - URL: https://www.sephora.com
   - Products: High-end skincare brands

2. **Ulta** - Beauty retailer with wide product range
   - URL: https://www.ulta.com
   - Products: Drugstore to prestige skincare

3. **Dermstore** - Dermatologist-recommended skincare
   - URL: https://www.dermstore.com
   - Products: Clinical skincare products

4. **Amazon** - Global marketplace
   - URL: https://www.amazon.com
   - Products: Wide variety of skincare products

5. **iHerb** - Natural health and beauty products
   - URL: https://www.iherb.com
   - Products: Natural and organic skincare

## 🇬🇧 UK Retailers

6. **Boots** - UK pharmacy and beauty chain
   - URL: https://www.boots.com
   - Products: UK skincare brands

7. **Lookfantastic** - Online beauty retailer
   - URL: https://www.lookfantastic.com
   - Products: International beauty brands

## 🌏 Regional Retailers

8. **Daraz** - South Asian e-commerce (Pakistan, India, Bangladesh)
   - URL: https://www.daraz.pk
   - Products: Regional skincare products

## Location-Based Retailer Selection

The scraper automatically selects retailers based on your detected location:

- **United States**: Sephora, Ulta, Dermstore, Amazon, iHerb
- **United Kingdom**: Boots, Lookfantastic, Amazon, iHerb
- **Pakistan/India**: Daraz, Amazon, iHerb
- **Other Countries**: Amazon, iHerb, Lookfantastic, Dermstore (international shipping)

## Legal & Ethical

✅ All retailers are publicly accessible (no login required)
✅ Respects robots.txt guidelines
✅ Uses reasonable delays between requests
✅ Only scrapes publicly available product information
✅ Links to original product pages

## Product Information Scraped

For each product, the scraper extracts:
- Product Name
- Product Description (from detail pages)
- Price (with currency)
- High-Quality Product Image
- Product Page URL
- Retailer Name

## Currency Conversion

All prices are automatically converted to your local currency (PKR for Pakistan) using real-time exchange rates.

