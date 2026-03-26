import path from 'node:path';
import process from 'node:process';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import Components from 'unplugin-vue-components/vite';
import { defineConfig, loadEnv } from 'vite';
import { checker } from 'vite-plugin-checker';
import vueDevTools from 'vite-plugin-vue-devtools';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const {
    VITE_APP_API_HOST,
    VITE_APP_PORT,
  } = loadEnv(mode, process.cwd());

  const defaultServerConfig = {
    host: true,
    proxy: {
      '/app_api/v1': {
        target: VITE_APP_API_HOST,
        changeOrigin: true,
      },
    },
  };

  return {
    plugins: [
      tailwindcss(),
      vue(),
      vueDevTools(),
      checker({
        vueTsc: true,
        eslint: {
          useFlatConfig: true, // https://github.com/fi3ework/vite-plugin-checker/issues/320#issuecomment-2115446921
          // for example, lint .ts and .tsx
          lintCommand: 'eslint "./src/**/*.{js,ts,vue}"',
        },
      }),
      Components({
        directoryAsNamespace: true,
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve('src'),
      },
    },
    server: {
      port: Number(VITE_APP_PORT),
      ...defaultServerConfig,
    },
    preview: {
      ...defaultServerConfig,
    },
    css: {
      devSourcemap: true,
      preprocessorOptions: {
        scss: {
          additionalData: `
            @use "@/styles/mixins.scss" as *;
          `,
        },
      },
    },
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          },
        },
      },
    },
  };
});
