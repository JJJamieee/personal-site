import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // TODO: 正式部署時替換為實際自訂網域
  site: 'https://example.com',
  vite: {
    plugins: [tailwindcss()],
  },
});
