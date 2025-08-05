// vite.config.ts

import { resolve } from 'path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    // Tell Vite to build a library
    lib: {
      // The entry point for your SDK. This is the file that exports your public API.
      entry: resolve(__dirname, 'src/index.ts'),

      // The name for the UMD build. This is the global variable name your
      // users will use in a <script> tag.
      name: 'KorreroJS',

      // The file names for the different formats.
      fileName: (format) => `korrero-js.${format}.js`,
    },
    rollupOptions: {
      // You can specify external dependencies here if you don't want to
      // bundle them with your library (e.g., if you expect the user
      // to have them already).
      // external: ['some-dependency'],
    }
  },
  plugins: [
    // This plugin automatically generates TypeScript declaration files (.d.ts)
    // during the build, which is crucial for a good developer experience.
    dts()
  ],
})