const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { test, expect, passMinutes } = require('./app');

test('works when index.html is opened straight from its folder', async ({ page, open }) => {
  await open({}, pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
  await page.click('#go');
  await passMinutes(page, 10);
  await expect(page.locator('#time')).toHaveText(/^(15:00|14:5\d)$/);
});

test('counts down, pauses and keeps its place after a reload', async ({ page, open }) => {
  await open();
  await expect(page.locator('#time')).toHaveText('25:00');
  await page.click('#go');
  await passMinutes(page, 10);
  await expect(page.locator('#time')).toHaveText(/^(15:00|14:5\d)$/);

  await page.click('#go');
  await expect(page.locator('#go')).toHaveText('Resume');
  const paused = await page.locator('#time').textContent();
  await passMinutes(page, 5);
  await expect(page.locator('#time')).toHaveText(paused);
  await page.reload();
  await expect(page.locator('#time')).toHaveText(paused);
});

test('a finished session earns ten points and leads to a short break', async ({ page, open }) => {
  await open();
  await page.click('#go');
  await passMinutes(page, 26);
  await expect(page.locator('body')).toHaveAttribute('data-mode', 'short');
  await expect(page.locator('#time')).toHaveText('05:00');
  await expect(page.locator('#points')).toHaveText('10 points');
});

test('skipping a session earns nothing', async ({ page, open }) => {
  await open();
  await page.click('#skip');
  await expect(page.locator('body')).toHaveAttribute('data-mode', 'short');
  await expect(page.locator('#points')).toHaveText('0 points');
});

test('the fourth session leads to a long break', async ({ page, open }) => {
  await open({ cycle: 3 });
  await page.click('#go');
  await passMinutes(page, 26);
  await expect(page.locator('body')).toHaveAttribute('data-mode', 'long');
  await expect(page.locator('#time')).toHaveText('15:00');
});
