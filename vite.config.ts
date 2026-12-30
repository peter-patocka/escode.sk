import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { company } from './src/content.ts';

const apiOrigin = new URL(company.formEndpoint).origin;

/**
 * GitHub Pages cannot send security headers, so the policy ships as a <meta> tag.
 * Build only: the dev server relies on inline scripts and styles for hot reload.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "manifest-src 'self'",
  `connect-src ${apiOrigin}`,
  `form-action ${apiOrigin}`,
  "base-uri 'none'",
].join('; ');

const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
  ],
});

/** GitHub Pages serves 404.html for unknown paths; reuse the app shell. */
const spaFallback = (): Plugin => ({
  name: 'spa-fallback',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type === 'asset') this.emitFile({ type: 'asset', fileName: '404.html', source: index.source });
    },
  },
});

export default defineConfig({
  plugins: [react(), contentSecurityPolicy(), spaFallback()],
  server: { port: 3000 },
  // No data: URIs, so the policy above can stay at 'self'.
  build: { outDir: 'build', assetsInlineLimit: 0 },
  test: { environment: 'jsdom', setupFiles: './src/setupTests.ts' },
});
