/**
 * Quick test to see what parameters RapidAPI expects
 * Run this and check the RapidAPI dashboard to see what the 2 parameters are
 */

console.log('📋 Sephora API Parameter Helper\n')
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
console.log('To find the correct parameters:\n')
console.log('1. Go to your RapidAPI dashboard')
console.log('2. Find the Sephora API')
console.log('3. Click on "us/products/v2/detail" endpoint')
console.log('4. Look at the "Params" section - it should show 2 parameters')
console.log('\nCommon parameter combinations:\n')
console.log('Option 1:')
console.log('  - productId (required)')
console.log('  - country (optional, default: "us")\n')
console.log('Option 2:')
console.log('  - id (required)')
console.log('  - locale (optional, default: "en-US")\n')
console.log('Option 3:')
console.log('  - productId (required)')
console.log('  - region (optional, default: "us")\n')
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
console.log('💡 Once you know the parameter names from RapidAPI, update:')
console.log('   - app/api/sephora/detail/route.ts')
console.log('   - app/api/products/route.ts (searchSephoraProducts function)\n')
console.log('Current code uses: productId + country')
console.log('If the second parameter has a different name, let me know!\n')


