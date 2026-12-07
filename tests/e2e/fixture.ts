import { test as base } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

// Local fallback for restricted Windows environments that block loopback sockets.
// Serve the actual production build via browser request interception, without a server.
export const test = base.extend({
  page: async ({ page }, use) => {
    if (process.env.B1_OFFLINE_TEST === '1') {
      const root = resolve('dist');
      await page.route('http://b1.test/**', async (route) => {
        const relative =
          decodeURIComponent(new URL(route.request().url()).pathname).replace(
            /^\/+/,
            '',
          ) || 'index.html';
        const file = resolve(root, relative);
        if (!file.startsWith(root + sep))
          return route.fulfill({ status: 403, body: '' });
        try {
          const body = await readFile(file);
          const contentType =
            (
              {
                '.html': 'text/html',
                '.css': 'text/css',
                '.js': 'text/javascript',
                '.svg': 'image/svg+xml',
              } as Record<string, string>
            )[extname(file)] || 'application/octet-stream';
          await route.fulfill({ status: 200, contentType, body });
        } catch {
          await route.fulfill({ status: 404, body: 'Not found' });
        }
      });
    }
    await use(page);
  },
});
