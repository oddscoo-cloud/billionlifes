import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

test('English-first start, birth flow, save, and reload', async ({ page }) => {
  await page.goto('/billionlifes/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'A whole life ahead' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open game' })).toBeVisible();
  await expect(page.locator('.site-notes')).toContainText('United Nations DESA');
  await expect(page.locator('.site-notes')).toContainText('medical advice');

  const visibleCopy = await page.locator('body').innerText();
  expect(visibleCopy).not.toMatch(/[А-Яа-яЁё]/);

  await page.getByRole('button', { name: 'Open game' }).click();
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

test('family cards have space between them', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('http://127.0.0.1:4174/billionlifes/');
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

test('laptop game screen scrolls as a page without clipping its columns', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('http://127.0.0.1:4174/billionlifes/');
  await page.getByRole('button', { name: 'Open game' }).click();
  await page.getByRole('button', { name: 'New life' }).click();
  await page.getByLabel('Hero name').fill('Laptop test');
  await page.getByRole('button', { name: 'Show starting conditions' }).click();
  await page.getByRole('button', { name: 'Start life' }).click();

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
