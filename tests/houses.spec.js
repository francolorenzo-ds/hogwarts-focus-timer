const { test, expect } = require('./app');

const HOUSES = [
  ['gryffindor', 'Gryffindor', '.lion', '.tower'],
  ['hufflepuff', 'Hufflepuff', '.badger', '.garden'],
  ['ravenclaw', 'Ravenclaw', '.eagle', '.stars'],
  ['slytherin', 'Slytherin', '#snake', '.lake'],
];

for (const [id, name, animal, scene] of HOUSES) {
  test(`${name} has its own animal and scene, and is remembered`, async ({ page, open }) => {
    await open({ house: id === 'slytherin' ? 'ravenclaw' : 'slytherin' });
    await page.click(`[data-h=${id}]`);
    await page.reload();
    await expect(page.locator('#title')).toHaveText(`${name} focus timer`);
    await expect(page.locator(`[data-h=${id}]`)).toHaveAttribute('aria-pressed', 'true');
    for (const [, , otherAnimal, otherScene] of HOUSES) {
      await expect(page.locator(otherAnimal)).toBeVisible({ visible: otherAnimal === animal });
      await expect(page.locator(otherScene)).toBeVisible({ visible: otherScene === scene });
    }
  });

  test(`${name} fits the screen without scrolling sideways`, async ({ page, open }) => {
    await open({ house: id });
    const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    expect(content).toBeLessThanOrEqual(screen);
  });
}

test('an unknown saved house falls back to Slytherin', async ({ page, open }) => {
  await open({ house: 'durmstrang' });
  await expect(page.locator('#title')).toHaveText('Slytherin focus timer');
});
