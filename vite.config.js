import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base './' keeps asset paths valid on GitHub Pages, Netlify and Vercel.
export default defineConfig({ plugins: [react()], base: './' });
