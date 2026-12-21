export default {
  testDir: './tests/browser',
  webServer: {
    command:
      'pnpm build && pnpm exec vite preview apps/web --host 127.0.0.1 --port 5173',
    url: 'http://127.0.0.1:5173',
  },
  use: { baseURL: 'http://127.0.0.1:5173' },
}
