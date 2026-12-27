const { test, expect, days, passMinutes } = require('./app');

test('tasks can be added, finished and removed', async ({ page, open }) => {
  await open();
  await page.fill('#newTask', 'Read <b>chapter 3</b>');
  await page.press('#newTask', 'Enter');
  await page.reload();
  const task = page.locator('#tasks li');
  await expect(task).toHaveCount(1);
  await expect(task.locator('.pick')).toContainText('Read <b>chapter 3</b>');
  await task.locator('input[type=checkbox]').check();
  await expect(task).toHaveClass(/done/);
  await task.locator('.x').click();
  await expect(page.locator('#tasks')).toContainText('No tasks yet');

  await page.click('#undo');
  await expect(task.locator('.pick')).toContainText('chapter 3');
});

test('points are shown by day, week, month and year', async ({ page, open }) => {
  await open({ days: days({ '2026-12-27': 3, '2026-12-22': 1, '2026-12-01': 2, '2026-03-31': 4 }) });
  for (const [view, points] of [
    ['day', '30 points'],
    ['week', '40 points'],
    ['month', '60 points'],
    ['year', '100 points'],
  ]) {
    await page.click(`#views [data-v=${view}]`);
    await expect(page.locator('#points')).toHaveText(points);
  }
});

test('the daily goal keeps a streak and changes only from today on', async ({ page, open }) => {
  await open({ days: days({ '2026-12-25': 4, '2026-12-26': 4, '2026-12-27': 3 }) });
  await expect(page.locator('#goalText')).toHaveText('30 of 40 points today. 1 session to go.');
  await expect(page.locator('#streak')).toHaveText('2 days');
  await page.click('#less');
  await expect(page.locator('#streak')).toHaveText('3 days');
});

test('a new rank unlocks a new colour, and all houses share the points', async ({ page, open }) => {
  await open({ house: 'gryffindor', days: days({ '2026-12-01': 29 }) });
  await expect(page.locator('#rank')).toHaveText('Third Year');
  await expect(page.locator('#skins button').nth(1)).toBeDisabled();
  await page.click('#go');
  await passMinutes(page, 26);
  await expect(page.locator('#rank')).toHaveText('Prefect');
  await expect(page.locator('#skins button').nth(1)).toBeEnabled();
  await page.click('[data-h=ravenclaw]');
  await expect(page.locator('#rank')).toHaveText('Prefect');
});
