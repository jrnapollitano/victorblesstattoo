const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });

  await page.goto('http://localhost:3456/', { waitUntil: 'networkidle2', timeout: 60000 });

  // Reveal everything, finish preloader, settle logo to neutral pose
  await page.evaluate(() => {
    const p = document.getElementById('preloader'); if (p) { p.style.display = 'none'; }
    document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(e => e.classList.add('visible'));
    document.querySelectorAll('.style-fill').forEach(f => { f.style.transform = 'scaleX(1)'; });
    const l = document.getElementById('logo3d'); if (l) { l.style.animation = 'none'; l.style.transform = 'none'; }
    document.documentElement.style.scrollBehavior = 'auto';
  });

  // Scroll through to trigger lazy-loaded images
  await page.evaluate(async () => {
    const h = document.body.scrollHeight;
    for (let y = 0; y < h; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    window.scrollTo(0, 0);
  });
  await new Promise(r => setTimeout(r, 1500));

  await page.screenshot({ path: 'site-fullpage.png', fullPage: true });
  const dims = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  console.log('captured site-fullpage.png', dims.w + 'x' + dims.h);

  await browser.close();
})();
