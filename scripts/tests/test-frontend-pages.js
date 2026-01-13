/**
 * Frontend Pages Test Suite
 * Tests that all frontend pages are accessible
 */

const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function logSection(title) {
  console.log('\n' + '='.repeat(80))
  log(title, 'cyan')
  console.log('='.repeat(80))
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green')
}

function logError(message) {
  log(`❌ ${message}`, 'red')
}

let totalTests = 0
let passedTests = 0
let failedTests = 0

async function testPage(name, path) {
  totalTests++
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: 'GET',
      headers: {
        'Accept': 'text/html'
      }
    })
    
    if (response.ok) {
      const contentType = response.headers.get('content-type') || ''
      if (contentType.includes('text/html')) {
        logSuccess(`${name} - Status: ${response.status}`)
        passedTests++
        return { success: true, status: response.status }
      } else {
        logError(`${name} - Wrong content type: ${contentType}`)
        failedTests++
        return { success: false, status: response.status }
      }
    } else {
      logError(`${name} - Status: ${response.status}`)
      failedTests++
      return { success: false, status: response.status }
    }
  } catch (error) {
    logError(`${name} - Error: ${error.message}`)
    failedTests++
    return { success: false, error: error.message }
  }
}

async function runPageTests() {
  logSection('🌐 Frontend Pages Test Suite')
  log(`Testing: ${BASE_URL}\n`)

  const pages = [
    { name: 'Home Page', path: '/' },
    { name: 'Nearby Stores Page', path: '/nearby-stores' },
    { name: 'Results Page', path: '/results' },
    { name: 'Upload Page', path: '/upload' },
    { name: 'Dashboard Page', path: '/dashboard' },
    { name: 'Challenge Page', path: '/challenge' },
  ]

  for (const page of pages) {
    await testPage(page.name, page.path)
    await new Promise(resolve => setTimeout(resolve, 200))
  }

  // Summary
  logSection('📊 Test Summary')
  log(`Total Pages Tested: ${totalTests}`, 'cyan')
  log(`Passed: ${passedTests}`, 'green')
  log(`Failed: ${failedTests}`, failedTests > 0 ? 'red' : 'green')
  log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(2)}%`, 
      passedTests === totalTests ? 'green' : 'yellow')
  
  if (failedTests === 0) {
    log('\n✅✅✅ ALL PAGES ACCESSIBLE! Frontend is working perfectly! ✅✅✅', 'green')
  } else {
    log('\n⚠️  Some pages failed. Please review the errors above.', 'yellow')
  }
}

runPageTests()
  .then(() => {
    setTimeout(() => {
      process.exit(failedTests > 0 ? 1 : 0)
    }, 100)
  })
  .catch(error => {
    logError(`\nTest suite crashed: ${error.message}`)
    console.error(error)
    setTimeout(() => {
      process.exit(1)
    }, 100)
  })

