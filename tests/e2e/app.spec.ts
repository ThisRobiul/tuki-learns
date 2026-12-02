/**
 * End-to-end acceptance tests for the production build.
 * Authored for the external Playwright runner; NOT executed in the managed Sites session.
 * No curriculum answers, score helpers, or tracing validators are imported from the app.
 * Controls are used through visible labels; canvas pixels/downloads and persisted records
 * are inspected only to verify observable results. No mocked success or storage seeding.
 */
import { readFile } from 'node:fs/promises';
import { expect, test as base, type Locator, type Page } from '@playwright/test';

interface SavedCompletion {
  id: string;
  subject: string;
  title: string;
  correct: number;
  total: number;
  attempts: number;
}
interface SavedProgress {
  activeProfile: string;
  profiles: { id: string; level: number; completed: Record<string, SavedCompletion> }[];
  settings: { dailyLimit: number; language: string };
}

const test = base.extend<{ runtimeErrors: string[] }>({
  runtimeErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      expect(errors, 'The user journey must not throw an uncaught page error').toEqual([]);
    },
    { auto: true },
  ],
});

async function savedProgress(page: Page): Promise<SavedProgress | null> {
  return page.evaluate(() => {
    const raw = localStorage.getItem('tuki-learning-v1');
    return raw ? JSON.parse(raw) : null;
  });
}
async function records(page: Page): Promise<SavedCompletion[]> {
  const state = await savedProgress(page);
  return Object.values(
    state?.profiles.find((profile) => profile.id === state.activeProfile)?.completed ?? {},
  );
}
async function record(page: Page, id: string) {
  return (await records(page)).find((item) => item.id === id);
}

async function englishHome(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /হ্যালো, ছোট্ট বন্ধু/ })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to English', exact: true }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: /Hello, little explorer/ }),
  ).toBeVisible();
  // The assertions concern learning interactions, not audio hardware availability.
  await page.getByRole('button', { name: 'Turn voice off', exact: true }).click();
}
async function navigate(page: Page, name: string | RegExp) {
  const mobileMenu = page.getByRole('button', { name: 'Open menu', exact: true });
  if (await mobileMenu.isVisible()) await mobileMenu.click();
  await page
    .getByRole('navigation', { name: 'Main navigation', exact: true })
    .getByRole('button', { name, exact: typeof name === 'string' })
    .click();
}
function dialogWithHeading(page: Page, heading: string) {
  return page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: heading, exact: true }) });
}
async function enterParentArea(page: Page) {
  const mobileMenu = page.getByRole('button', { name: 'Open menu', exact: true });
  if (await mobileMenu.isVisible()) await mobileMenu.click();
  await page.getByRole('button', { name: 'For grown-ups', exact: true }).click();
  return dialogWithHeading(page, 'A moment for grown-ups');
}
function digits(text: string) {
  return text.replace(/[০-৯]/g, (digit) => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)));
}
async function solveParentGate(page: Page) {
  const dialog = dialogWithHeading(page, 'A moment for grown-ups');
  await expect(dialog).toBeVisible();
  const input = dialog.getByLabel(/\d+\s*\+\s*\d+\s*=\s*\?/);
  const label = await dialog.locator('label').textContent();
  const operands = digits(label ?? '').match(/(\d+)\s*\+\s*(\d+)/);
  expect(operands, 'The gate must display a readable addition question').not.toBeNull();
  const answer = Number(operands![1]) + Number(operands![2]);
  await input.fill(String(answer));
  await dialog.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(dialog).not.toBeVisible();
}
async function drawPath(
  page: Page,
  board: Locator,
  points: [number, number][],
  coordinateSize = 320,
) {
  await board.scrollIntoViewIfNeeded();
  const bounds = await board.boundingBox();
  expect(bounds, 'The writing or drawing board must have a displayed area').not.toBeNull();
  const project = ([x, y]: [number, number]) => ({
    x: bounds!.x + (x / coordinateSize) * bounds!.width,
    y: bounds!.y + (y / coordinateSize) * bounds!.height,
  });
  const start = project(points[0]);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (const point of points.slice(1)) {
    const next = project(point);
    await page.mouse.move(next.x, next.y, { steps: 20 });
  }
  await page.mouse.up();
}
async function clickCanvas(page: Page, canvas: Locator, x: number, y: number) {
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + (x / 800) * box!.width, box!.y + (y / 600) * box!.height);
}
async function pixel(canvas: Locator, x: number, y: number): Promise<number[]> {
  return canvas.evaluate(
    (element, point) =>
      Array.from(
        (element as HTMLCanvasElement).getContext('2d')!.getImageData(point.x, point.y, 1, 1).data,
      ),
    { x, y },
  );
}
function solveVisibleMath(text: string): number {
  const dotCount = (text.match(/●/g) ?? []).length;
  if (dotCount) return dotCount;
  const match = digits(text).match(/(\d+)\s*([+−×÷])\s*(\d+)/);
  expect(match, 'The game must provide a visible, solvable mathematical clue').not.toBeNull();
  const a = Number(match![1]);
  const b = Number(match![3]);
  switch (match![2]) {
    case '+':
      return a + b;
    case '−':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return a / b;
    default:
      throw new Error(`Unexpected operator in ${text}`);
  }
}

// This complete first-use journey intentionally keeps the Bengali interface.
test('home → age selection → a corrected quiz records first-try accuracy and survives reload', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'কথা বন্ধ করি', exact: true }).click();
  await page.getByRole('button', { name: 'শেখা শুরু করি', exact: true }).click();
  const ageDialog = dialogWithHeading(page, 'তোমার অভিযান শুরু হোক');
  await expect(ageDialog).toBeVisible();
  await ageDialog.getByRole('button', { name: /৩–৪ বছর/ }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'স্বরবর্ণের বাগান', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'নিজে চেষ্টা করি', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'আম শব্দের প্রথম বর্ণ কোনটি?', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: /^A\s*অ$/ }).click();
  await expect(page.getByText('ভালো চেষ্টা! আরেকটি উত্তর বেছে দেখো।', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'দেখি ও শিখি', exact: true }).click();
  await page.getByRole('button', { name: 'নিজে চেষ্টা করি', exact: true }).click();
  await expect(page.getByRole('button', { name: /^A\s*অ$/ })).toBeDisabled();
  await expect(page.getByText('ভালো চেষ্টা! আরেকটি উত্তর বেছে দেখো।', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^B\s*আ$/ }).click();
  await page.getByRole('button', { name: 'পরের প্রশ্ন', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'ইলিশ শব্দের প্রথম বর্ণ কোনটি?', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: /^A\s*ই$/ }).click();
  await page.getByRole('button', { name: 'পরের প্রশ্ন', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'অ-এর পরে কোন স্বরবর্ণ?', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: /^B\s*আ$/ }).click();
  await page.getByRole('button', { name: 'শেখা শেষ করি', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'দারুণ, আরেকটু শিখে গেলে!', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => record(page, 'bn-vowels'))
    .toMatchObject({ correct: 2, total: 3, attempts: 1 });
  await page.reload();
  await expect(
    page.getByRole('heading', { level: 1, name: 'স্বরবর্ণের বাগান', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => record(page, 'bn-vowels'))
    .toMatchObject({ correct: 2, total: 3, attempts: 1 });
  await page.getByRole('main').getByRole('button', { name: 'বাংলা শিখি', exact: true }).click();
  const completedLesson = page.getByRole('button', { name: /স্বরবর্ণের বাগান/ });
  await expect(completedLesson.getByText('শিখেছি', { exact: true })).toBeVisible();
});

test('a playable math game corrects a mistake without inventing a perfect first-attempt score', async ({
  page,
}) => {
  await englishHome(page);
  await navigate(page, /Play & learn/);
  await page.getByRole('button', { name: /Number adventure/ }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Number adventure', exact: true }),
  ).toBeVisible();
  for (let round = 0; round < 6; round++) {
    const answer = solveVisibleMath(await page.locator('.game-clue-display').innerText());
    const choices = page.locator('.game-choices').getByRole('button');
    if (round === 0) {
      const labels = await choices.allTextContents();
      const wrongIndex = labels.findIndex((label) => Number(digits(label.trim())) !== answer);
      expect(wrongIndex).toBeGreaterThanOrEqual(0);
      await choices.nth(wrongIndex).click();
      await expect(page.getByText('Let’s have another try.', { exact: true })).toBeVisible();
    }
    await page
      .locator('.game-choices')
      .getByRole('button', { name: String(answer), exact: true })
      .click();
    await expect(page.getByText('Wonderful, that’s it!', { exact: true })).toBeVisible();
    await page
      .getByRole('button', { name: round === 5 ? 'Finish' : 'Next one', exact: true })
      .click();
  }
  await expect(
    page.getByRole('heading', { name: 'Look what you discovered.', exact: true }),
  ).toBeVisible();
  await expect
    .poll(async () => (await records(page)).find((item) => item.subject === 'games'))
    .toMatchObject({ correct: 5, total: 6 });
  await page.reload();
  await expect
    .poll(async () => (await records(page)).find((item) => item.subject === 'games'))
    .toMatchObject({ correct: 5, total: 6 });
});

test('A tracing rejects a reversed first stroke and accepts the three correctly ordered strokes', async ({
  page,
}) => {
  await englishHome(page);
  await navigate(page, 'Writing practice');
  const board = page.getByRole('img', { name: 'Writing board', exact: true });
  await expect(board).toBeVisible();
  // Independent fixture: the displayed uppercase A uses two legs and a crossbar.
  await drawPath(page, board, [
    [83, 254],
    [160, 66],
  ]);
  await expect(page.getByText('Start at the green dot.', { exact: true })).toBeVisible();
  expect(await record(page, 'writing-A')).toBeUndefined();
  await expect(page.getByText('Stroke 1 / 3', { exact: true })).toBeVisible();
  await drawPath(page, board, [
    [160, 66],
    [83, 254],
  ]);
  await expect(page.getByText('Stroke 2 / 3', { exact: true })).toBeVisible();
  await drawPath(page, board, [
    [160, 66],
    [237, 254],
  ]);
  await expect(page.getByText('Stroke 3 / 3', { exact: true })).toBeVisible();
  await drawPath(page, board, [
    [115, 177],
    [205, 177],
  ]);
  await expect(page.getByText('Beautifully done!', { exact: true })).toBeVisible();
  await expect
    .poll(() => record(page, 'writing-A'))
    .toMatchObject({ correct: 3, total: 3, attempts: 1 });
});

test('Bengali glyph practice stays unscored and persists after reloading', async ({ page }) => {
  await englishHome(page);
  await navigate(page, 'Writing practice');
  await page.getByRole('tab', { name: 'Bangla letters', exact: true }).click();
  await expect(
    page.getByText(/This mode does not automatically score handwriting accuracy/),
  ).toBeVisible();
  const board = page.getByRole('img', { name: 'Writing board', exact: true });
  await drawPath(page, board, [
    [115, 100],
    [105, 165],
    [160, 220],
  ]);
  await page.getByRole('button', { name: 'I finished practising', exact: true }).click();
  await expect
    .poll(() => record(page, 'practice-bangla-985'))
    .toMatchObject({ correct: 0, total: 0 });
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Let’s learn to write', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => record(page, 'practice-bangla-985'))
    .toMatchObject({ correct: 0, total: 0, attempts: 1 });
});

test('colour fill changes canvas pixels, saves a gallery item, exports a real PNG, and reopens it', async ({
  page,
}, testInfo) => {
  await englishHome(page);
  await navigate(page, 'Art studio');
  await page.getByRole('tab', { name: 'Colouring book', exact: true }).click();
  const canvas = page.getByLabel('Drawing canvas. Use your finger, mouse or stylus.', {
    exact: true,
  });
  await expect(canvas).toBeVisible();
  expect(await pixel(canvas, 400, 225)).toEqual([255, 255, 255, 255]);
  await page.getByRole('button', { name: 'Colour: Coral', exact: true }).click();
  await page.getByRole('button', { name: 'Fill', exact: true }).click();
  await clickCanvas(page, canvas, 400, 225);
  await expect.poll(() => pixel(canvas, 400, 225)).toEqual([242, 114, 87, 255]);
  await page.getByRole('button', { name: 'Save picture', exact: true }).click();
  await expect(page.getByText('Saved to this device’s gallery.', { exact: true })).toBeVisible();
  await expect
    .poll(async () =>
      page.evaluate(() => JSON.parse(localStorage.getItem('tuki-artwork-v1') || '[]').length),
    )
    .toBe(1);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download', exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^tuki-art-\d{4}-\d{2}-\d{2}\.png$/);
  const filename = testInfo.outputPath('actual-artwork.png');
  await download.saveAs(filename);
  const png = await readFile(filename);
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(png.readUInt32BE(16)).toBe(800);
  expect(png.readUInt32BE(20)).toBe(600);
  expect(png.length).toBeGreaterThan(500);
  await page.reload();
  await page.getByRole('button', { name: /My pictures/ }).click();
  const gallery = page.getByRole('dialog', { name: 'My pictures', exact: true });
  await expect(gallery.getByRole('img', { name: 'A happy flower', exact: true })).toBeVisible();
  await gallery.locator('.studio-art-open').filter({ hasText: 'A happy flower' }).click();
  await expect(gallery).not.toBeVisible();
  await expect.poll(() => pixel(canvas, 400, 225)).toEqual([242, 114, 87, 255]);
  await expect
    .poll(async () => (await records(page)).find((item) => item.subject === 'drawing'))
    .toMatchObject({ correct: 0, total: 0 });
});

test('parent gate rejects a wrong answer and a changed daily limit survives a fresh gated visit', async ({
  page,
}) => {
  await englishHome(page);
  const gate = await enterParentArea(page);
  await expect(gate).toBeVisible();
  await gate.getByLabel(/\d+\s*\+\s*\d+\s*=\s*\?/).fill('0');
  await gate.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(
    gate.getByText('Please check the sum and try again.', { exact: true }),
  ).toBeVisible();
  await solveParentGate(page);
  await expect(
    page.getByRole('heading', { level: 1, name: 'The grown-ups’ corner', exact: true }),
  ).toBeVisible();
  const limit = page.getByRole('slider', { name: /Daily learning limit/ });
  await limit.focus();
  await limit.press('Home');
  await limit.press('ArrowRight');
  await expect(limit).toHaveValue('10');
  await expect.poll(async () => (await savedProgress(page))?.settings.dailyLimit).toBe(10);
  await page.reload();
  await expect(dialogWithHeading(page, 'A moment for grown-ups')).toBeVisible();
  await solveParentGate(page);
  await expect(page.getByRole('slider', { name: /Daily learning limit/ })).toHaveValue('10');
});

test.describe('390px mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test('home, writing, drawing and games fit the viewport and mobile menu navigation works', async ({
    page,
  }) => {
    await englishHome(page);
    const assertFits = async () =>
      expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
        .toBe(true);
    await assertFits();
    await navigate(page, 'Writing practice');
    await expect(
      page.getByRole('heading', { name: 'Let’s learn to write', exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'Bangla letters', exact: true }).click();
    await assertFits();
    await navigate(page, 'Art studio');
    await expect(
      page.getByRole('heading', { name: 'My little art studio', exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'Colouring book', exact: true }).click();
    await assertFits();
    await navigate(page, /Play & learn/);
    await expect(
      page.getByRole('heading', { name: 'A little play. A lot to discover.', exact: true }),
    ).toBeVisible();
    await assertFits();
    await page.getByRole('button', { name: /Number adventure/ }).click();
    await expect(
      page.getByRole('heading', { name: 'Number adventure', exact: true }),
    ).toBeVisible();
    await assertFits();
  });
});

test('production service worker supports an offline reload and working lazy-loaded activities', async ({
  page,
  context,
}) => {
  await englishHome(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, {
    timeout: 30_000,
  });
  // Core cache verification only. The optional complete offline audio pack has a separate user action.
  await context.setOffline(true);
  try {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('heading', { level: 1, name: /Hello, little explorer/ }),
    ).toBeVisible();
    await expect(
      page.getByText('You are offline. Enjoy your saved lessons and activities.', { exact: true }),
    ).toBeVisible();
    await navigate(page, 'Writing practice');
    const board = page.getByRole('img', { name: 'Writing board', exact: true });
    await drawPath(page, board, [
      [160, 66],
      [83, 254],
    ]);
    await drawPath(page, board, [
      [160, 66],
      [237, 254],
    ]);
    await drawPath(page, board, [
      [115, 177],
      [205, 177],
    ]);
    await expect(page.getByText('Beautifully done!', { exact: true })).toBeVisible();
    await expect.poll(() => record(page, 'writing-A')).toMatchObject({ correct: 3, total: 3 });
    await navigate(page, /Play & learn/);
    await page.getByRole('button', { name: /Number adventure/ }).click();
    const answer = solveVisibleMath(await page.locator('.game-clue-display').innerText());
    await page
      .locator('.game-choices')
      .getByRole('button', { name: String(answer), exact: true })
      .click();
    await expect(page.getByRole('button', { name: 'Next one', exact: true })).toBeEnabled();
  } finally {
    await context.setOffline(false);
  }
});
