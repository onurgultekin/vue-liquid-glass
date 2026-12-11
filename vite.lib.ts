import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: false,
  plugins: [tailwindcss()],
  build: {
    target: 'es2022',
    outDir: 'lib',
    lib: {
      entry: 'src/library.ts',
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'style',
    },
    rollupOptions: {
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src/components/liquid-glass',
        entryFileNames: chunk => chunk.name === 'library' ? 'index.js' : '[name].js',
      },
      external: [/^vue($|\/)/, /^@ui-sdk\//],
    },
  },
})
