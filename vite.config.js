import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [tailwindcss()],

    server: {
        host: '0.0.0.0',
        port: 5174,
        strictPort: true,
    },

    build: {
        outDir: 'dist',
        emptyOutDir: true,
    },
});
