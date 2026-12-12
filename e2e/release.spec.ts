import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title.includes('winter decorations')) return;
  await page.addInitScript(() => localStorage.setItem('beyond-birth-winter-decorations-disabled', 'true'));
});

test('English-first start, birth flow, save, and reload', async ({ page }) => {
  await page.goto('/billionlifes/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'A whole life ahead' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open game' })).toBeVisible();
  await expect(page.locator('details.site-notes:not(.how-to-play)')).toContainText('United Nations DESA');
  await expect(page.locator('details.site-notes:not(.how-to-play)')).toContainText('medical advice');

  const visibleCopy = (await page.locator('body').innerText()).replaceAll('Русский', '');
  expect(visibleCopy).not.toMatch(/[А-Яа-яЁё]/);

  const feedback = page.getByRole('button', { name: 'Feedback' });
  await feedback.click();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'beyondbirth001@gmail.com' }))
    .toHaveAttribute('href', 'mailto:beyondbirth001@gmail.com');
  await page.getByRole('button', { name: 'Cancel' }).click();

  await page.getByRole('button', { name: 'Open game' }).click();
  await expect(feedback).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'New life' })).toBeVisible();
  await page.getByRole('button', { name: 'New life' }).click();
  await page.getByLabel('Hero name').fill('Release test');
  await page.getByRole('button', { name: 'Show starting conditions' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const birthCopy = await page.getByRole('dialog').innerText();
  expect(birthCopy).not.toMatch(/[А-Яа-яЁё]/);
  await page.getByRole('button', { name: 'Start life' }).click();

  await expect(page.getByRole('button', { name: 'Advance one month' })).toBeVisible();
  await expect(page.locator('body')).toContainText('Release test');
  const playCopy = await page.locator('body').innerText();
  expect(playCopy.replaceAll('Русский', '')).not.toMatch(/[А-Яа-яЁё]/);

  await page.reload();
  await page.getByRole('button', { name: 'Open game' }).click();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  await expect(page.locator('body')).toContainText('Release test');
});

test('a replaced life stays in the archive and its album exports as an image', async ({ page }) => {
  await page.goto('/billionlifes/');
  await page.getByRole('button', { name: 'Open game' }).click();
  await page.getByRole('button', { name: 'New life' }).click();
  await page.getByLabel('Hero name').fill('Archive test');
  await page.getByRole('button', { name: 'Show starting conditions' }).click();
  await page.getByRole('button', { name: 'Start life' }).click();

  await page.locator('#menu').click();
  await page.getByRole('button', { name: 'New life' }).click();
  await page.locator('#replace-confirmation').check();
  await page.getByLabel('Hero name').fill('Replacement');
  await page.getByRole('button', { name: 'Show starting conditions' }).click();
  await page.getByRole('button', { name: 'Start life' }).click();

  await page.locator('#menu').click();
  await page.getByRole('button', { name: 'My lives' }).click();
  await expect(page.getByRole('button', { name: /Replacement/ })).toContainText('In progress');
  const archivedLife = page.getByRole('button', { name: /Archive test/ });
  await expect(archivedLife).toContainText('Interrupted by a new life');
  await archivedLife.click();
  await page.getByText('Choose a moment from the chronicle').click();
  await page.getByRole('button', { name: 'Add moment' }).click();
  await expect(page.locator('.album-moment')).toHaveCount(1);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download album as image' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('Archive test-album.png');
});

test('winter decorations follow the season and persist the opt-out setting', async ({ page }) => {
  await page.clock.install({ time: new Date(2025, 11, 1, 12) });
  await page.goto('/billionlifes/');
  const language = page.locator('.language-select');
  await expect(language).toBeVisible();
  await expect(page.locator('.how-to-play summary')).toBeVisible();
  await expect(page.locator('.how-to-play summary')).toHaveText('How to play');
  await expect(page.locator('.how-to-play ol')).not.toBeVisible();
  await language.selectOption('ru');
  await expect(page.locator('.how-to-play summary')).toBeVisible();
  await expect(page.locator('.how-to-play summary')).toHaveText('Как играть');
  await language.selectOption('en');

  await expect(page.locator('body')).toHaveClass(/winter-theme/);
  const toggle = page.getByRole('button', { name: 'Turn winter decorations off' });
  await expect(toggle).toBeEnabled();

  await toggle.click();
  await expect(page.locator('body')).not.toHaveClass(/winter-theme/);
  await expect(page.getByRole('button', { name: 'Turn winter decorations on' })).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem('beyond-birth-winter-decorations-disabled'))).toBe('true');

  await page.reload();
  await expect(page.locator('body')).not.toHaveClass(/winter-theme/);
  await page.getByRole('button', { name: 'Turn winter decorations on' }).click();
  await expect(page.locator('body')).toHaveClass(/winter-theme/);

  // Decoration must be static even when reduced motion is not requested.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const animation = await page.locator('.masthead').evaluate((element) =>
    getComputedStyle(element, '::before').animationName);
  expect(animation).toBe('none');
  const snowAnimation = await page.locator('body').evaluate((element) =>
    ({
      symbol: getComputedStyle(element, '::before').content,
      animation: getComputedStyle(element, '::before').animationName,
    }));
  expect(snowAnimation.symbol).toContain('❄');
  expect(snowAnimation.animation).toBe('none');
  await page.getByRole('button', { name: 'Open game' }).click();
  const tree = await page.locator('.home-dashboard').evaluate((element) =>
    getComputedStyle(element, '::before').clipPath);
  expect(tree).toContain('polygon');
  const candy = await page.locator('.home-action-card').evaluate((element) =>
    getComputedStyle(element, '::after').backgroundImage);
  expect(candy).toContain('repeating-linear-gradient');
});

test('mobile header keeps winter decorations controls organised and usable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install({ time: new Date(2026, 11, 12, 12) });
  await page.addInitScript(() => {
    if (!localStorage.getItem('beyond-birth-language')) localStorage.setItem('beyond-birth-language', 'ru');
  });
  await page.goto('http://127.0.0.1:4174/billionlifes/');
  await expect(page.locator('body')).toHaveClass(/winter-theme/);

  const checkHeader = async () => {
    const layout = await page.locator('.masthead').evaluate((header) => {
      const bounds = header.getBoundingClientRect();
      const controls = [...header.querySelectorAll<HTMLElement>(
        '.brand, .language-select, .winter-theme-toggle, .feedback-entry, .game-help-trigger:not([hidden])',
      )].map((element) => {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      });
      return {
        height: bounds.height,
        fits: controls.every((rect) =>
          rect.left >= bounds.left && rect.right <= bounds.right &&
          rect.top >= bounds.top && rect.bottom <= bounds.bottom),
        overlaps: controls.some((rect, index) => controls.slice(index + 1).some((other) =>
          rect.left < other.right && rect.right > other.left &&
          rect.top < other.bottom && rect.bottom > other.top)),
        pageFits: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    expect(layout.height).toBeLessThan(170);
    expect(layout.fits).toBe(true);
    expect(layout.overlaps).toBe(false);
    expect(layout.pageFits).toBe(true);
  };

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await checkHeader();
  }
  await page.locator('#open-feedback').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('#winter-theme-toggle').click();
  await expect(page.locator('body')).not.toHaveClass(/winter-theme/);
  await page.locator('#winter-theme-toggle').click();
  await expect(page.locator('body')).toHaveClass(/winter-theme/);

  await page.locator('.language-select').selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await checkHeader();
  await page.locator('.language-select').selectOption('ru');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.getByRole('button', { name: 'Открыть игру' }).click();
  await page.getByRole('button', { name: 'Новая жизнь' }).click();
  await page.getByLabel('Имя героя').fill('Тест');
  await page.getByRole('button', { name: 'Показать стартовые условия' }).click();
  await page.getByRole('button', { name: 'Начать жизнь' }).click();
  await expect(page.locator('#game-help-trigger')).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  await checkHeader();
  await page.locator('#game-help-trigger').click();
  await expect(page.locator('#game-help-popup')).toBeVisible();
});

test('achievement and archive labels are translated in English', async ({ page }) => {
  await page.goto('/billionlifes/');
  await page.getByRole('button', { name: 'Open game' }).click();

  await page.getByRole('button', { name: 'Achievement collection' }).click();
  await expect(page.getByRole('heading', { name: 'Achievement collection' })).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: true }).click();

  await page.getByRole('button', { name: 'My lives' }).click();
  await expect(page.getByRole('heading', { name: 'Archived lives' })).toBeVisible();
});

for (const viewport of [{ width: 1366, height: 688 }, { width: 390, height: 844 }, { width: 800, height: 450 }]) {
  test(`gameplay help stays out of the layout at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/billionlifes/');
    const guide = page.locator('.how-to-play');
    await expect(guide).not.toHaveAttribute('open');
    await expect(guide.locator('ol')).not.toBeVisible();
    await page.getByRole('button', { name: 'Open game' }).click();
    await page.getByRole('button', { name: 'New life' }).click();
    await page.getByLabel('Hero name').fill('Guide test');
    await page.getByRole('button', { name: 'Show starting conditions' }).click();
    await page.getByRole('button', { name: 'Start life' }).click();

    const workspace = page.locator('.workspace');
    const closedHeight = await workspace.evaluate(element => element.getBoundingClientRect().height);
    expect(closedHeight).toBeGreaterThan(200);
    await expect(page.locator('body > .site-notes')).toHaveCount(0);
    await expect(guide.locator('summary')).not.toBeVisible();
    const help = page.getByRole('button', { name: 'Help', exact: true });
    await help.click();
    await expect(help).toHaveAttribute('aria-expanded', 'true');
    await guide.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(guide.locator('li')).toHaveCount(5);
    await expect(guide.locator('ol')).toBeVisible();
    expect(await workspace.evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(closedHeight);
    await page.keyboard.press('Escape');
    await expect(help).toHaveAttribute('aria-expanded', 'false');
    await expect(guide.locator('ol')).not.toBeVisible();
    await help.click();
    await page.getByRole('heading', { name: 'Guide test', exact: true }).click();
    await expect(help).toHaveAttribute('aria-expanded', 'false');
    await page.getByRole('button', { name: 'Select goals' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole('button', { name: 'Main menu', exact: true }).click();
    await expect(help).not.toBeVisible();
    await expect(page.locator('body > .site-notes')).toHaveCount(2);
    await expect(guide.locator('summary')).toBeVisible();
    await expect(guide).not.toHaveAttribute('open');
  });
}

test('main menu stops autoplay and preserves the exact saved life across reload', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    Object.defineProperty(crypto, 'getRandomValues', {
      value: (array: Uint32Array) => { array.fill(1); return array; },
    });
  });
  const readSave = () => page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open('billionlifes');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction('lives');
      const record = transaction.objectStore('lives').get('current');
      record.onsuccess = () => resolve(record.result);
      record.onerror = () => reject(record.error);
      transaction.oncomplete = () => db.close();
    };
  }));
  await page.goto('/billionlifes/');
  await page.getByRole('button', { name: 'Open game', exact: true }).click();
  await page.getByRole('button', { name: 'New life', exact: true }).click();
  await page.getByLabel('Hero name').fill('Saved hero');
  await page.getByRole('button', { name: 'Show starting conditions' }).click();
  await page.getByRole('button', { name: 'Start life', exact: true }).click();
  await page.getByRole('button', { name: 'Advance one month', exact: true }).click();
  await expect(page.locator('.location')).toContainText('1 mth');
  const saved = await readSave();
  await page.locator('#autoplay').click();
  await page.getByRole('button', { name: 'Main menu', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
  await page.clock.runFor(10_000);
  expect(await readSave()).toEqual(saved);
  await page.reload();
  await page.getByRole('button', { name: 'Open game', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Saved hero', exact: true })).toBeVisible();
  await expect(page.locator('.location')).toContainText('1 mth');
  expect(await readSave()).toEqual(saved);
});

test('all dialogs display English copy', async ({ page }) => {
  await page.goto('/billionlifes/');
  await page.getByRole('button', { name: 'Open game' }).click();
  await expect(page.getByRole('button', { name: 'New life' })).toBeVisible();

  await page.getByRole('button', { name: 'How chances work' }).click();
  let dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.innerText()).not.toMatch(/[А-Яа-яЁё]/);
  await dialog.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Feedback' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('beyondbirth001@gmail.com');
  expect(await dialog.innerText()).not.toMatch(/[А-Яа-яЁё]/);
  await dialog.getByRole('button', { name: 'Cancel' }).click();

  await page.getByRole('button', { name: 'New life' }).click();
  await page.getByLabel('Hero name').fill('Dialog test');
  await page.getByRole('button', { name: 'Show starting conditions' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.innerText()).not.toMatch(/[А-Яа-яЁё]/);
  await dialog.getByRole('button', { name: 'Start life' }).click();

  await page.getByRole('button', { name: 'Select goals' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.innerText()).not.toMatch(/[А-Яа-яЁё]/);
  await dialog.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Achievements' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.innerText()).not.toMatch(/[А-Яа-яЁё]/);
  await dialog.getByRole('button', { name: 'Close' }).click();

  await page.goto('http://127.0.0.1:4174/billionlifes/');
  // Wait for startup before replacing the app with the summary fixture.
  await expect(page.getByRole('button', { name: 'Open game', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const [{ createLife }, { startLife }, { summary }] = await Promise.all([
      import('/billionlifes/src/sim/birth.ts'),
      import('/billionlifes/src/sim/life.ts'),
      import('/billionlifes/src/ui/summary.ts'),
    ]);
    const life = startLife(createLife({ name: 'Dialog test', sex: 'female', seed: 1 }));
    const finalLife = {
      ...life,
      ageInMonths: 65 * 12,
      status: { type: 'dead' as const },
      chronicle: [...life.chronicle, {
        type: 'death' as const,
        ageInMonths: 65 * 12,
        cause: 'age-related-decline' as const,
      }],
    };
    document.querySelector<HTMLElement>('#app')?.replaceChildren(
      summary(finalLife, 50, { home: () => {}, more: () => {}, openDiary: () => {} }),
    );
  });
  await page.getByRole('button', { name: 'Life lesson' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.innerText()).not.toMatch(/[А-Яа-яЁё]/);
});

test('winter decorations leave space between family cards', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.clock.install({ time: new Date(2026, 11, 12, 12) });
  await page.goto('http://127.0.0.1:4174/billionlifes/');
  await expect(page.locator('body')).toHaveClass(/winter-theme/);
  await page.evaluate(async () => {
    const [{ createLife }, { startLife }, { socialCircle }] = await Promise.all([
      import('/billionlifes/src/sim/birth.ts'),
      import('/billionlifes/src/sim/life.ts'),
      import('/billionlifes/src/ui/journal.ts'),
    ]);
    const life = startLife(createLife({ name: 'Spacing test', sex: 'female', seed: 1 }));
    document.querySelector<HTMLElement>('#app')?.replaceChildren(socialCircle({
      ...life,
      relationships: [...life.relationships, { id: 'friend', trust: 50, memories: [] }],
    }));
    document.querySelector<HTMLDetailsElement>('.social-details')!.open = true;
  });
  for (const width of [320, 375, 1366]) {
    await page.setViewportSize({ width, height: 768 });
    const gaps = await page.locator('.social-details > .panel').evaluateAll((cards) =>
      cards.slice(1).map((card, index) =>
        card.getBoundingClientRect().top - cards[index]!.getBoundingClientRect().bottom));
    expect(gaps).toHaveLength(2);
    expect(gaps.every((gap) => gap >= 12)).toBe(true);
    const factsFit = await page.locator('.social-details .facts dt, .social-details .facts dd')
      .evaluateAll((cells) => cells.every((cell) => cell.scrollWidth <= cell.clientWidth + 1));
    expect(factsFit).toBe(true);
  }
});

test('winter decorations keep laptop game screen scrollable without clipping its columns', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.clock.install({ time: new Date(2026, 11, 12, 12) });
  await page.goto('http://127.0.0.1:4174/billionlifes/');
  await expect(page.locator('body')).toHaveClass(/winter-theme/);
  await page.getByRole('button', { name: 'Open game' }).click();
  await page.getByRole('button', { name: 'New life' }).click();
  await page.getByLabel('Hero name').fill('Laptop test');
  await page.getByRole('button', { name: 'Show starting conditions' }).click();
  await page.getByRole('button', { name: 'Start life' }).click();
  await expect(page.locator('.dashboard-grid > *')).toHaveCount(3);

  const layout = await page.evaluate(() => ({
    pageScrolls: document.documentElement.scrollHeight > window.innerHeight,
    columns: [...document.querySelectorAll<HTMLElement>('.dashboard-grid > *')].map((column) => ({
      overflow: getComputedStyle(column).overflowY,
      clientHeight: column.clientHeight,
      scrollHeight: column.scrollHeight,
    })),
  }));
  expect(layout.pageScrolls).toBe(true);
  expect(layout.columns).toHaveLength(3);
  for (const column of layout.columns) {
    expect(column.overflow).toBe('visible');
    expect(column.scrollHeight).toBeLessThanOrEqual(column.clientHeight + 1);
  }
  await page.locator('.dashboard-grid').scrollIntoViewIfNeeded();
  await page.locator('.indicators > :last-child').scrollIntoViewIfNeeded();
  await expect(page.locator('.indicators > :last-child')).toBeInViewport();

  await page.setViewportSize({ width: 1440, height: 1080 });
  const tallScreenOverflow = await page.locator('.workspace').evaluate((column) =>
    getComputedStyle(column).overflowY);
  expect(tallScreenOverflow).toBe('auto');
});

test('chronicle renders world-event details only when expanded', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/billionlifes/');
  await expect(page.getByRole('button', { name: 'Open game', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const [{ createLife }, { startLife }, { chronicle }] = await Promise.all([
      import('/billionlifes/src/sim/birth.ts'),
      import('/billionlifes/src/sim/life.ts'),
      import('/billionlifes/src/ui/play.ts'),
    ]);
    const life = startLife(createLife({ name: 'Chronicle test', sex: 'female', seed: 1 }));
    const events = Array.from({ length: 50 }, (_, index) => ({
      type: 'world' as const,
      id: 'market' as const,
      ageInMonths: index + 1,
      effects: {},
    }));
    document.querySelector<HTMLElement>('#app')?.replaceChildren(
      chronicle({ ...life, ageInMonths: 50, chronicle: [...life.chronicle, ...events] }, 50, () => {}),
    );
  });

  const entries = page.locator('.world-entry');
  await expect(entries).toHaveCount(50);
  await expect(entries.locator('.world-details')).toHaveCount(0);
  await entries.first().locator('summary').click();
  await expect(entries.first().locator('.world-details')).toBeVisible();
  await expect(entries.locator('.world-details')).toHaveCount(1);
});

test('the first screen stays within the 75 KiB gzip budget', async ({ page }) => {
  const assetBodies: Promise<Buffer>[] = [];
  const firstScreenBodies: Promise<Buffer>[] = [];
  page.on('response', (response) => {
    const url = new URL(response.url());
    const body = response.body();
    if (response.request().resourceType() === 'document') firstScreenBodies.push(body);
    if (/\/assets\/[^/]+\.(?:js|css)$/.test(url.pathname)) {
      assetBodies.push(body);
      firstScreenBodies.push(body);
    }
  });

  await page.goto('/billionlifes/');
  await expect(page.getByRole('button', { name: 'Open game' })).toBeVisible();
  const compressedBytes = (await Promise.all(assetBodies))
    .reduce((total, body) => total + gzipSync(body).byteLength, 0);
  const firstScreenBytes = (await Promise.all(firstScreenBodies))
    .reduce((total, body) => total + gzipSync(body).byteLength, 0);

  console.log(`Initial JS/CSS: ${compressedBytes} bytes gzip; full screen: ${firstScreenBytes} bytes gzip`);
  expect(compressedBytes, `first screen JS and CSS: ${compressedBytes} bytes gzip`).toBeLessThanOrEqual(75 * 1024);
  expect(firstScreenBytes, `complete first screen: ${firstScreenBytes} bytes gzip`)
    .toBeLessThanOrEqual(150 * 1024);
});

test('production JavaScript chunks stay below Vite\'s 500 KiB warning threshold', async () => {
  const assets = join(process.cwd(), 'dist', 'assets');
  const files = (await readdir(assets)).filter((file) => file.endsWith('.js'));
  const chunks = await Promise.all(files.map(async (file) => ({
    file,
    bytes: (await stat(join(assets, file))).size,
  })));
  const largest = chunks.reduce((max, chunk) => chunk.bytes > max.bytes ? chunk : max, { file: '', bytes: 0 });

  console.log(`Largest production JS chunk: ${largest.file} (${largest.bytes} bytes)`);
  expect(chunks.length).toBeGreaterThan(0);
  expect(largest.bytes, `${largest.file}: ${largest.bytes} bytes`).toBeLessThanOrEqual(500 * 1024);
});

test('a century-long save remains below 1 MiB', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/billionlifes/');
  const saveBytes = await page.evaluate(async () => {
    const [{ createLife }, { startLife }, { decodeSave, schemaVersion }] = await Promise.all([
      import('/billionlifes/src/sim/birth.ts'),
      import('/billionlifes/src/sim/life.ts'),
      import('/billionlifes/src/storage/schema.ts'),
    ]);
    const life = startLife(createLife({ name: 'Release test', sex: 'female', seed: 1 }));
    const longLife = {
      ...life,
      ageInMonths: 1200,
      chronicle: [life.chronicle[0]!, ...Array.from({ length: 1200 }, (_, index) => ({
        type: 'world' as const,
        id: 'market' as const,
        ageInMonths: index + 1,
        effects: {},
      }))],
    };
    const record = { schemaVersion, revision: 1, life: longLife };
    decodeSave(record);
    return new TextEncoder().encode(JSON.stringify(record)).byteLength;
  });

  console.log(`100-year serialized save: ${saveBytes} bytes`);
  expect(saveBytes, `100-year save: ${saveBytes} bytes`).toBeLessThanOrEqual(1024 * 1024);
});

test('the p95 annual step stays within 50 ms on a 4x throttled desktop Chromium', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/billionlifes/');
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  try {
    const samples = await page.evaluate(async () => {
      const [{ createLife }, { startLife, advanceYear }, { turningPoints }] = await Promise.all([
        import('/billionlifes/src/sim/birth.ts'),
        import('/billionlifes/src/sim/life.ts'),
        import('/billionlifes/src/sim/turning-points.ts'),
      ]);
      const base = startLife(createLife({ name: 'Release test', sex: 'female', seed: 1 }));
      const earlierMonths = Array.from({ length: 479 }, (_, index) => ({
        type: 'world' as const,
        id: 'market' as const,
        ageInMonths: index + 1,
        effects: {},
      }));
      const priorTurningPoints = Object.keys(turningPoints).map((id) => ({
        type: 'turning-point' as const,
        id: id as keyof typeof turningPoints,
        ageInMonths: 479,
      }));
      const life = {
        ...base,
        ageInMonths: 480,
        wellbeing: { ...base.wellbeing, support: true },
        birth: { ...base.birth, family: { ...base.birth.family, olderSiblings: 0 } },
        parents: [],
        chronicle: [base.chronicle[0]!, ...earlierMonths, ...priorTurningPoints, {
          type: 'world' as const,
          id: 'market' as const,
          ageInMonths: 480,
          effects: {},
        }],
      };
      for (let index = 0; index < 10; index += 1) {
        const warmup = advanceYear(life);
        if (warmup.ageInMonths !== life.ageInMonths + 12 || warmup.status.type !== 'active') {
          throw new Error(`Benchmark warmup stopped at month ${warmup.ageInMonths}: ${JSON.stringify(warmup.status)}.`);
        }
      }

      return Array.from({ length: 30 }, () => {
        const start = performance.now();
        const next = advanceYear(life);
        if (next.ageInMonths !== life.ageInMonths + 12 || next.status.type !== 'active') {
          throw new Error(`Benchmark sample stopped at month ${next.ageInMonths}: ${JSON.stringify(next.status)}.`);
        }
        return performance.now() - start;
      });
    });
    const p95 = [...samples].sort((a, b) => a - b)[Math.ceil(samples.length * 0.95) - 1]!;

    console.log(`Annual-step p95: ${p95.toFixed(2)} ms across 30 samples after 10 warmups at 4x CPU throttling`);
    expect(p95, `p95 annual step: ${p95.toFixed(2)} ms across 30 samples after 10 warmups`)
      .toBeLessThanOrEqual(50);
  } finally {
    await session.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await session.detach();
  }
});
