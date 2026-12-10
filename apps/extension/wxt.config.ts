import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  dev: {
    server: { port: 3001 },
  },
  manifest: {
    name: 'Re:Learn',
    description: 'Add the page you are reading to your Re:Learn library',
    permissions: ['activeTab', 'scripting', 'storage'],
  },
});