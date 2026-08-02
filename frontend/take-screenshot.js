const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({ 
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  // Set viewport to desktop 1440px
  await page.setViewport({ width: 1440, height: 900 });
  
  console.log("Navigating to http://localhost:3000 ...");
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 30000 });
  
  // Wait for 2 seconds to ensure everything is rendered
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const dest = 'C:\\\\Users\\\\Prathamesh\\\\.gemini\\\\antigravity\\\\brain\\\\414d7494-3d12-4c90-b1c3-7baa957a6328\\\\desktop_real.png';
  await page.screenshot({ path: dest });
  console.log(`Saved screenshot to ${dest}`);
  
  await browser.close();
})();
