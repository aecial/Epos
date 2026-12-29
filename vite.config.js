import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { networkInterfaces } from 'node:os';
import {
    defineConfig,
    loadEnv
} from 'vite';
import tailwindcss from "@tailwindcss/vite";

/**
 * The address other devices on the network use to reach this PC's dev server.
 * Set VITE_DEV_HOST in .env to pin it; otherwise the first LAN IPv4 is used
 * (skipping 169.254.x.x link-local addresses from unconnected adapters).
 */
function lanAddress() {
    for (const addresses of Object.values(networkInterfaces())) {
        for (const address of addresses ?? []) {
            if (address.family === 'IPv4' && !address.internal && !address.address.startsWith('169.254.')) {
                return address.address;
            }
        }
    }

    return 'localhost';
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const devHost = env.VITE_DEV_HOST || lanAddress();

    return {
        plugins: [
            laravel({
                input: ['resources/css/app.css', 'resources/js/app.tsx'],
                ssr: 'resources/js/ssr.jsx',
                refresh: true,
            }),
            react(),
            tailwindcss(),
        ],
        server: {
            host: '0.0.0.0',
            port: 5173,
            strictPort: true,
            cors: true,
            hmr: {
                host: devHost,
            },
        },
        esbuild: {
            jsx: 'automatic',
        },
    };
});
