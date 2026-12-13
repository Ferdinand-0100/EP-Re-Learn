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
    host_permissions: ['http://localhost:3000/*', 'https://re-learn-chi.vercel.app/*'],
  },
  hooks: {
    'build:manifestGenerated': (_wxt, manifest) => {
      manifest.host_permissions = (manifest.host_permissions ?? []).filter(
        (p: string) => p !== '<all_urls>',
      );
    },
  },
});