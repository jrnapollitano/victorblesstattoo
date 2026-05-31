const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  const url = 'file:///' + path.resolve('brand.html').replace(/\\/g, '/');
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 90000 });
  // ensure web fonts are ready
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 800));

  await page.pdf({
    path: 'Victor-Bless-Brand-Guidelines.pdf',
    format: 'A4',
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    preferCSSPageSize: false
  });
  console.log('PDF written: Victor-Bless-Brand-Guidelines.pdf');
  await browser.close();
})();
