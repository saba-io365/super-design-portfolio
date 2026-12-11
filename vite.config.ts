import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'pages-content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [{
      tag: 'meta',
      injectTo: 'head-prepend',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: [
          "default-src 'self'",
          "base-uri 'none'",
          "object-src 'none'",
          "form-action 'none'",
          "script-src 'self'",
          "style-src 'self'",
          "style-src-attr 'unsafe-inline'",
          "img-src 'self' data:",
          'frame-src https://saba-io.github.io/flowstate/',
        ].join('; '),
      },
    }],
  }],
  server: { host: '127.0.0.1', port: 5173 },
  build: {
    target: 'es2020',
  },
});
