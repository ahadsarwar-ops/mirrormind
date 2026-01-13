const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🔧 Installing Puppeteer for web scraping...\n')

try {
  // Try standard installation
  console.log('Attempting standard npm install...')
  execSync('npm install puppeteer', { stdio: 'inherit', cwd: __dirname })
  console.log('✅ Puppeteer installed successfully!')
} catch (error) {
  console.log('⚠️  Standard installation failed, trying alternatives...\n')
  
  try {
    // Try with Chinese mirror
    console.log('Attempting installation with npm mirror...')
    execSync('npm install puppeteer --registry=https://registry.npmmirror.com', { 
      stdio: 'inherit', 
      cwd: __dirname 
    })
    console.log('✅ Puppeteer installed successfully via mirror!')
  } catch (error2) {
    console.log('⚠️  Mirror installation failed, trying puppeteer-core...\n')
    
    try {
      // Try puppeteer-core (lighter alternative)
      console.log('Attempting puppeteer-core installation...')
      execSync('npm install puppeteer-core', { stdio: 'inherit', cwd: __dirname })
      console.log('✅ puppeteer-core installed successfully!')
      console.log('⚠️  Note: You need Chrome/Chromium installed on your system')
    } catch (error3) {
      console.error('❌ All installation methods failed!')
      console.error('Please install manually: npm install puppeteer')
      process.exit(1)
    }
  }
}

console.log('\n✅ Installation complete!')
console.log('Restart your backend server to use web scraping.')

