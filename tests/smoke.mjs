import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const consoleErrors = [];
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});
page.on('pageerror', (error) => consoleErrors.push(error.message));

await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
if (!(await page.getByText('RIDE THE').isVisible())) throw new Error('Landing hero is not visible');
await page.screenshot({ path: 'test-results-command.png', fullPage: true });

await page.getByText('LAUNCH MISSION').first().click();
await page.waitForTimeout(300);
if (!(await page.getByText('MISSION BRIEFING').isVisible())) throw new Error('Mission briefing is not visible');
await page.screenshot({ path: 'test-results-briefing.png', fullPage: true });

await page.getByText('LAUNCH MISSION').last().click();
await page.waitForTimeout(2600);
if (!(await page.locator('#gameCanvas').isVisible())) throw new Error('Game canvas is not visible');
await page.keyboard.press('KeyE');
await page.keyboard.down('KeyW');
await page.waitForTimeout(500);
await page.keyboard.up('KeyW');
await page.keyboard.press('KeyR');
await page.waitForTimeout(100);
if (!(await page.locator('#reloadIndicator').isVisible())) throw new Error('Reload indicator did not appear');
await page.locator('#grenadeButton').click();
if ((await page.locator('#grenadeCount').textContent()) !== '1') throw new Error('Grenade count did not decrease');
await page.mouse.move(720, 450);
await page.mouse.down({ button: 'right' });
await page.waitForTimeout(150);
await page.mouse.up({ button: 'right'});
await page.locator('#pauseButton').click();
await page.waitForTimeout(200);
if (!(await page.getByText('PAUSED').isVisible())) throw new Error('Pause overlay is not visible');
await page.screenshot({ path: 'test-results-game.png', fullPage: true });

await page.getByText('RETURN TO BASE').click();
await page.waitForTimeout(300);
if (!(await page.getByText('RIDE THE').isVisible())) throw new Error('Return to base failed');

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
await mobile.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await mobile.waitForTimeout(300);
await mobile.screenshot({ path: 'test-results-mobile.png', fullPage: true });
if (!(await mobile.getByText('RIDE THE').isVisible())) throw new Error('Mobile landing is not visible');

await browser.close();
if (consoleErrors.length) {
  throw new Error(`Browser console errors:\n${consoleErrors.join('\n')}`);
}
console.log('Nimbus smoke tests passed');
