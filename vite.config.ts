import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8787' } },
  // Inlined data: URIs would be blocked by the server's content security policy.
  build: { assetsInlineLimit: 0 },
});
