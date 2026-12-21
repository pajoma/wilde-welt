export default {
  testDir: './tests/browser',
  webServer: { command: 'pnpm dev --host 127.0.0.1', url: 'http://127.0.0.1:5173' },
  use: { baseURL: 'http://127.0.0.1:5173' },
}
