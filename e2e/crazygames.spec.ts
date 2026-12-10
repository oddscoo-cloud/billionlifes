import { createServer, type Server } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { expect, test } from '@playwright/test';

const nestedPath = '/some/arbitrary/nested/game/';
const buildDir = join(process.cwd(), 'dist-crazygames');
let server: Server;
let origin: string;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('beyond-birth-winter-decorations-disabled', 'true'));
});

test.beforeAll(async () => {
  server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (path === '/harness') {
      response.writeHead(200, { 'Content-Type': 'text/html' });
      response.end(`<iframe title="game" sandbox="allow-scripts allow-same-origin" src="${nestedPath}"></iframe>`);
      return;
    }
    const asset = path.startsWith(nestedPath) ? path.slice(nestedPath.length) : '';
    if (path !== nestedPath && !/^assets\/[^/]+$/.test(asset)) {
      response.writeHead(404).end();
      return;
    }
    const file = asset || 'index.html';
    const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
    void readFile(join(buildDir, file)).then((body) => {
      response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
      response.end(body);
    }, () => response.writeHead(404).end());
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Static test server did not start');
  origin = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

for (const size of [{ width: 800, height: 450 }, { width: 390, height: 844 }]) {
  test(`nested CrazyGames build in sandboxed ${size.width}x${size.height} iframe`, async ({ page }) => {
    await page.setViewportSize(size);
    const failures: string[] = [];
    const assets: string[] = [];
    page.on('response', (response) => {
      if (response.url().startsWith(`${origin}${nestedPath}`)) {
        if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
        if (response.url().includes('/assets/')) assets.push(response.url());
      }
    });
    page.on('requestfailed', (request) => failures.push(`${request.failure()?.errorText} ${request.url()}`));
    await page.goto(`${origin}/harness`);
    await page.locator('iframe').evaluate((frame, dimensions) => {
      frame.style.width = `${dimensions.width}px`;
      frame.style.height = `${dimensions.height}px`;
      frame.style.border = '0';
    }, size);
    const game = page.frameLocator('iframe');
    await expect(game.getByRole('button', { name: 'Open game' })).toBeVisible();
    await expect(game.locator('details.site-notes:not(.how-to-play)')).not.toContainText('Feedback');
    await game.getByRole('button', { name: 'Open game' }).click();
    await expect(game.getByRole('button', { name: 'New life' })).toBeVisible();
    await expect(game.locator('#open-feedback, .feedback-dialog')).toHaveCount(0);
    await game.getByRole('button', { name: 'New life' }).click();

    const name = game.getByLabel('Hero name');
    await name.fill('   ');
    await game.getByRole('button', { name: 'Show starting conditions' }).click();
    expect(await name.evaluate((input: HTMLInputElement) => input.validity.customError)).toBe(true);
    await expect(game.locator('.birth-preview')).not.toHaveAttribute('open');
    await name.fill('CrazyGames test');
    await name.press('Enter');
    await expect(game.locator('.birth-preview')).toHaveAttribute('open');
    await game.getByRole('button', { name: 'Back to form' }).click();
    await game.getByRole('button', { name: 'Show starting conditions' }).click();
    await expect(game.locator('.birth-preview')).toHaveAttribute('open');
    await game.getByRole('button', { name: 'Start life' }).click();
    await expect(game.locator('#month')).toBeVisible();
    const initialAge = await game.locator('.profile .location').innerText();
    await game.locator('#month').click();
    await expect(game.locator('.profile .location')).not.toHaveText(initialAge);
    const savedAge = await game.locator('.profile .location').innerText();

    await page.reload();
    await game.getByRole('button', { name: 'Open game' }).click();
    await expect(game.getByRole('button', { name: 'Continue' })).toBeVisible();
    await game.getByRole('button', { name: 'Continue' }).click();
    await expect(game.locator('.profile .location')).toHaveText(savedAge);
    await game.getByRole('button', { name: 'Diary' }).click();
    await game.getByLabel("Record from the hero's point of view").fill('A saved memory');
    await game.getByRole('button', { name: 'Save entry' }).click();
    await expect(game.locator('.diary-entry')).toContainText('A saved memory');
    await game.getByRole('button', { name: 'Back to game' }).click();
    await game.locator('#menu').click();
    await game.getByRole('button', { name: 'New life' }).click();
    await name.fill('Replacement');
    await name.press('Enter');
    await expect(game.locator('.birth-preview')).not.toHaveAttribute('open');
    const confirmation = game.locator('#replace-confirmation');
    expect(await confirmation.evaluate((input: HTMLInputElement) => input.validity.customError)).toBe(true);
    await confirmation.check();
    await game.getByRole('button', { name: 'Show starting conditions' }).click();
    await expect(game.locator('.birth-preview')).toHaveAttribute('open');

    expect(assets.some((url) => url.endsWith('.css'))).toBe(true);
    expect(assets.filter((url) => url.endsWith('.js')).length).toBeGreaterThanOrEqual(3);
    expect(failures).toEqual([]);
  });
}

test('CrazyGames assets do not contain the Web3Forms endpoint', async () => {
  const files = await readdir(join(buildDir, 'assets'));
  const scripts = await Promise.all(files.filter((file) => file.endsWith('.js'))
    .map((file) => readFile(join(buildDir, 'assets', file), 'utf8')));
  expect(scripts.join('\n')).not.toContain('api.web3forms.com');
});
