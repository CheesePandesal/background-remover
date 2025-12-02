import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
  assetsInclude: ['**/*.wasm'], // ← important for .wasm files
  optimizeDeps: {
    exclude: ["@imgly/background-removal"], // ← prevents pre-bundling issues
  },
})
