import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react'; // If you need to test React components or JSX

export default defineConfig({
  plugins: [react()], // Add this if you're testing JSX or React components
  test: {
    globals: true, // Use Vitest global APIs without importing them
    environment: 'jsdom', // Simulate a browser environment for tests
    setupFiles: [], // Optional: ['./src/setupTests.js'], if you need setup files
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'], // Test file patterns
  },
});
