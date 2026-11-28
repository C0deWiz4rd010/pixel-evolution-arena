import { expect, test, type Locator, type Page } from '@playwright/test';
import { COUNTER_PUZZLES, SIGNAL_GLYPHS, SIGNAL_PUZZLES } from '../src/app/data/arcade.data';
import { MONSTERS } from '../src/app/data/monsters.data';
import { getTypeMatchupValue } from '../src/app/rules/type-matchup.rules';

const SAVE_KEY = 'pixel-evolution-arena.save';

async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  const skip = page.getByRole('button', { name: 'Skip', exact: true });
  if (await skip.isVisible()) await skip.click();
}

async function openArea(page: Page, area: string, view?: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Game sections' }).getByRole('button', { name: area, exact: true }).click();
  if (view) await page.getByRole('navigation', { name: `${area} views` }).getByRole('button', { name: view, exact: true }).click();
}

test('studio previews, saves and restores one design without changing the squad', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGame(page);
  await page.getByRole('button', { name: 'Customize', exact: true }).click();
  const studio = page.locator('app-creature-studio');
  const creature = studio.getByRole('button', { name: 'Aquabun', exact: true });
  await creature.click();
  const preview = studio.locator('.portrait-bay img');
  await expect(preview).toHaveAttribute('src', /^data:image\/png/);
  const original = (await preview.getAttribute('src'))!;

  await studio.getByRole('button', { name: 'Alternate', exact: true }).click();
  await expect(preview).not.toHaveAttribute('src', original);
  await studio.getByRole('button', { name: 'Cancel preview' }).click();
  await expect(preview).toHaveAttribute('src', original);
  await studio.getByRole('button', { name: 'Alternate', exact: true }).click();
  await studio.getByRole('button', { name: 'Pixel Pin', exact: true }).click();
  await studio.getByRole('button', { name: 'Apply design' }).click();
  await expect(studio.getByRole('status')).toHaveText('Design saved.');
  const custom = (await preview.getAttribute('src'))!;
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').player?.creatureDesigns?.M007?.accessory, SAVE_KEY)).toBe('pin');

  await page.reload();
  await openArea(page, 'Squad');
  await expect(page.getByRole('button', { name: 'Inspect Aquabun' }).locator('img')).toHaveAttribute('src', custom);
  await openArea(page, 'Archive', 'Collection');
  await expect(page.locator('.dex-card').filter({ hasText: 'Aquabun' }).locator('img')).toHaveAttribute('src', custom);
  await openArea(page, 'Squad', 'Creature Studio');
  await creature.click();
  await expect(preview).toHaveAttribute('src', custom);
  await studio.getByRole('button', { name: 'Restore default' }).click();
  await expect(preview).toHaveAttribute('src', original);
});

test('slot preview holds changes until confirmed and agrees with the arena forecast', async ({ page }) => {
  page.setDefaultTimeout(8_000);
  await openGame(page);
  await openArea(page, 'Squad');
  await page.getByRole('searchbox', { name: 'Search reserves' }).fill('ember');
  await page.getByLabel('Type', { exact: true }).selectOption('Fire');
  await page.getByLabel('Stage', { exact: true }).selectOption('Baby');
  await expect(page.locator('.reserve-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Slot 1 · Aquabun' }).click();
  await page.getByRole('button', { name: 'Compare · Emberling' }).click();
  const heading = page.getByRole('heading', { name: 'Lineup preview' });
  await expect(heading).toBeFocused();
  await expect(page.getByLabel('Active squad slots')).toContainText('Aquabun');
  await expect(page.getByLabel('Active squad slots').getByRole('button', { name: 'Inspect Emberling' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Cancel comparison' }).click();
  await expect(heading).toHaveCount(0);

  await page.getByRole('button', { name: 'Compare · Emberling' }).click();
  const preview = page.getByRole('region', { name: 'Lineup preview' });
  const chance = await preview.getByRole('row', { name: /Estimated win chance/ }).getByRole('cell').last().innerText();
  await page.getByRole('button', { name: 'Apply lineup' }).click();
  await expect(page.getByLabel('Active squad slots').getByRole('button', { name: 'Inspect Emberling' })).toBeVisible();
  await openArea(page, 'Battle');
  await expect(page.getByText(`${chance} predicted success`)).toBeVisible();
  await openArea(page, 'Squad');
  await page.getByRole('button', { name: 'Move down · Emberling' }).click();
  await expect(page.locator('.squad-slot').nth(1)).toContainText('Emberling');
});

test('a newly evolved form can save its own family parts and use them in combat', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGame(page);
  await page.getByRole('button', { name: 'Evolve Splashfang' }).first().click();
  const detail = page.locator('aside.detail-panel');
  await expect(detail.getByRole('heading', { name: 'Splashfang' })).toBeVisible();
  await detail.getByRole('button', { name: 'Add to Squad', exact: true }).click();
  await detail.getByRole('button', { name: 'Customize', exact: true }).click();

  const studio = page.locator('app-creature-studio');
  const portrait = studio.locator('.portrait-bay img');
  await expect(portrait).toHaveAttribute('src', /^data:image\/png/);
  await expect(studio.locator('.studio-family')).toHaveText('Tideglass');
  await studio.getByRole('combobox', { name: 'Filter by family' }).selectOption('tideglass');
  await studio.getByRole('searchbox', { name: 'Find a creature' }).fill('splash');
  await expect(studio.locator('.studio-roster button')).toHaveCount(1);

  const oldSprite = (await portrait.getAttribute('src'))!;
  await studio.getByRole('button', { name: 'Tide ripple', exact: true }).click();
  await studio.getByRole('button', { name: 'Coral fin', exact: true }).click();
  await studio.getByRole('button', { name: 'Apply design' }).click();
  await expect(portrait).not.toHaveAttribute('src', oldSprite);
  const customSprite = (await portrait.getAttribute('src'))!;
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').player?.creatureDesigns?.M014, SAVE_KEY))
    .toEqual({ palette: 'original', marking: 'tide-ripple', accessory: 'tide-fin' });

  await page.reload();
  await openArea(page, 'Battle');
  await expect(page.getByRole('region', { name: 'Your squad formation' }).getByAltText('Splashfang')).toHaveAttribute('src', customSprite);
  await openArea(page, 'Squad', 'Creature Studio');
  await studio.getByRole('button', { name: 'Emberling', exact: true }).click();
  await expect(studio.getByRole('button', { name: 'Flame plume', exact: true })).toBeVisible();
  await expect(studio.getByRole('button', { name: 'Coral fin', exact: true })).toHaveCount(0);
});

for (const interaction of ['keyboard', 'touch'] as const) {
  const touch = interaction === 'touch';
  test.describe(interaction, () => {
    test.use({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 960 }, hasTouch: touch });
    test('both minigames reward distinct solves', async ({ page }) => {
      test.setTimeout(90_000);
      page.setDefaultTimeout(8_000);
      const press = (locator: Locator) => touch ? locator.tap() : locator.press('Enter');
      await openGame(page);
      await openArea(page, 'Explore', 'Training Room');
      const room = page.locator('app-training-room');
      const check = room.getByRole('button', { name: 'Check answer' });
      const status = room.getByRole('status');
      const solveSignal = async (index: number) => {
        await press(room.getByRole('button', { name: new RegExp(`^Puzzle ${index + 1}(?: · solved)?$`) }));
        await press(room.getByRole('button', { name: 'Hide sequence and start' }));
        for (const glyph of SIGNAL_PUZZLES[index].sequence) {
          await press(room.getByRole('button', { name: new RegExp(`^${SIGNAL_GLYPHS[glyph].name}$`, 'i') }));
        }
        await expect(check).toBeEnabled();
        await press(check);
        await expect(status).toContainText('Puzzle solved.');
      };

      await solveSignal(0);
      await solveSignal(0);
      await expect(room.getByText('1/6 solved')).toBeVisible();
      for (let i = 1; i < SIGNAL_PUZZLES.length; i++) await solveSignal(i);
      await expect(status).toContainText('Signal Glyph');

      await press(room.getByRole('button', { name: 'Counter Lab', exact: true }));
      for (const [index, puzzle] of COUNTER_PUZZLES.entries()) {
        await press(room.getByRole('button', { name: `Puzzle ${index + 1}`, exact: true }));
        const monsters = puzzle.loanIds.map((id) => MONSTERS.find((monster) => monster.id === id)!);
        const solution = monsters.flatMap((first) => monsters.flatMap((second) => monsters.map((third) => [first, second, third])))
          .find((lineup) => new Set(lineup).size === 3 && lineup.every((loan, lane) => getTypeMatchupValue(loan.type, puzzle.foes[lane]) === 1));
        expect(solution, puzzle.id).toBeDefined();
        for (const [lane, monster] of solution!.entries()) {
          await room.getByRole('combobox').nth(lane).selectOption(monster.id);
        }
        await expect(check).toBeEnabled();
        await press(check);
        await expect(status).toContainText('Puzzle solved.');
        await expect(room.getByText('Type advantage', { exact: true })).toHaveCount(3);
      }

      await expect(status).toContainText('Counter Crown');
      await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').player?.completedTraining?.length, SAVE_KEY)).toBe(12);
      await page.reload();
      await openArea(page, 'Squad', 'Creature Studio');
      const studio = page.locator('app-creature-studio');
      await expect(studio.getByRole('button', { name: 'Signal Star', exact: true })).toBeVisible();
      await expect(studio.getByRole('button', { name: 'Counter Crown', exact: true })).toBeVisible();
    });
  });
}
