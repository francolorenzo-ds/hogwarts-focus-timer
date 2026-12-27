const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = require('@playwright/test');

const APP = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
const KEY = 'pomodoro-v1';

// Opens index.html straight from the folder, the way a visitor would, with a fixed date and optional saved data.
// Any uncaught error on the page fails the test.
exports.test = base.test.extend({
  open: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:/, (route) => route.abort());
    await page.clock.install({ time: new Date('2026-12-27T10:00:00Z') });
    await use(async (saved = {}) => {
      await page.addInitScript(
        ([key, data]) => localStorage.getItem(key) || localStorage.setItem(key, JSON.stringify(data)),
        [KEY, saved],
      );
      await page.goto(APP);
    });
    base.expect(errors).toEqual([]);
  },
});
exports.expect = base.expect;
exports.days = (list) => Object.fromEntries(Object.entries(list).map(([day, n]) => [day, { n, min: n * 25 }]));
exports.passMinutes = (page, minutes) => page.clock.fastForward(minutes * 60000);
