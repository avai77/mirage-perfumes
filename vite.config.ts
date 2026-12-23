import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // The preview copy uses relative paths, so it opens from any folder.
  base: mode === 'preview' ? './' : '/',
  // Which build variables the site code may read. Never add secrets here.
  envPrefix: ['VITE_', 'SITE_URL'],
}));
