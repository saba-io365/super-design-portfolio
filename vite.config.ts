import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

import { httpsUrl } from './src/config/httpsUrl';

export default defineConfig(({ mode }) => {
  const live = httpsUrl(loadEnv(mode, process.cwd()).VITE_FLOWSTATE_LIVE);
  const frameSource = live ? new URL(live).origin : "'none'";
  return {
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
            `frame-src ${frameSource}`,
          ].join('; '),
        },
      }],
    }],
    server: { host: '127.0.0.1', port: 5173 },
    build: {
      target: 'es2020',
    },
  };
});
