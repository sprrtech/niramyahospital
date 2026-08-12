import { defineConfig, transformWithEsbuild, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import commonjs from 'vite-plugin-commonjs';

export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return defineConfig({
    define: {
      'process.env': env,
    },

    base: './',

    esbuild: {
      loader: 'jsx',
    },

    plugins: [
      {
        name: 'treat-js-files-as-jsx',

        async transform(code, id) {
          if (!id.match(/src\/.*\.js$/)) return null;

          return transformWithEsbuild(code, id, {
            loader: 'jsx',
            jsx: 'automatic',
          });
        },
      },

      react(),
      commonjs(),
    ],

    envPrefix: 'REACT_APP_',

    server: {
      open: true,
      port: 3000,
    },

    build: {
      outDir: 'build',
    },

    optimizeDeps: {
      force: true,

      esbuildOptions: {
        loader: {
          '.js': 'jsx',
        },
      },
    },
  });
};