import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { T } from './src/i18n.js';

// The fonts the first screen needs at once: the title font, and the Arabic font (Cairo) for text (500) and
// buttons (700). The others load when used.
const PRELOAD = [/^assets\/permanent-marker-latin-400-.*\.woff2$/, /^assets\/cairo-arabic-500-.*\.woff2$/, /^assets\/cairo-arabic-700-.*\.woff2$/];

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, import.meta.dirname, ''), ...process.env };
  // The site's full address, for the share preview. Netlify sets URL during its builds.
  // Elsewhere, set VITE_SITE_URL, e.g. https://selfies.example.com
  const site = (env.VITE_SITE_URL || env.URL || '').trim().replace(/\/+$/, '');
  const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

  return {
    plugins: [
      react(),
      {
        name: 'fill-index-html',
        transformIndexHtml: (html) => {
          // Without an address the preview tags would be incomplete, and WhatsApp ignores them: leave them out.
          const out = site ? html.replaceAll('%SITE_URL%', attr(site)) : html.replace(/^.*%SITE_URL%.*\n/gm, '');
          return out.replaceAll('%DESCRIPTION%', attr(`${T.ar.lead} ${T.en.lead}`));
        },
      },
      {
        name: 'check-site-url',
        apply: 'build',
        buildStart() {
          if (!site) this.warn('VITE_SITE_URL is not set: the share preview will have no image or link.');
          else if (!/^https:\/\/[^/\s]+\.[^/\s]+(\/\S*)?$/.test(site)) this.error(`VITE_SITE_URL must be a full https address, like https://selfies.example.com (got "${site}").`);
        },
      },
      {
        name: 'preload-fonts',
        apply: 'build',
        transformIndexHtml: {
          order: 'post',
          handler: (html, { bundle }) => {
            const files = Object.keys(bundle ?? {}).filter((f) => PRELOAD.some((p) => p.test(f)));
            if (files.length !== PRELOAD.length) throw new Error(`preload-fonts: expected ${PRELOAD.length} fonts, found ${files.join(', ') || 'none'}`);
            return files.map((f) => ({ tag: 'link', attrs: { rel: 'preload', href: '/' + f, as: 'font', type: 'font/woff2', crossorigin: '' }, injectTo: 'head' }));
          },
        },
      },
    ],
  };
});
