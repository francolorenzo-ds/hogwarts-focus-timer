const base = require('@playwright/test');

const KEY = 'pomodoro-v1';

// Opens the app with a fixed date and optional saved data. Outside requests, such as fonts, are blocked.
// Any uncaught error on the page fails the test.
exports.test = base.test.extend({
  open: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https:/, (route) => route.abort());
    await page.clock.install({ time: new Date('2026-12-27T10:00:00Z') });
    await use(async (saved = {}, url = '/') => {
      await page.addInitScript(
        ([key, data]) => localStorage.getItem(key) || localStorage.setItem(key, JSON.stringify(data)),
        [KEY, saved],
      );
      await page.goto(url);
    });
    base.expect(errors).toEqual([]);
  },
});
exports.expect = base.expect;
exports.days = (list) => Object.fromEntries(Object.entries(list).map(([day, n]) => [day, { n, min: n * 25 }]));
exports.passMinutes = (page, minutes) => page.clock.fastForward(minutes * 60000);
