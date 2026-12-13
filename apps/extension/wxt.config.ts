import { defineConfig } from 'wxt';

const apiBase = (process.env.WXT_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const supabaseUrl = (process.env.WXT_SUPABASE_URL ?? '').replace(/\/+$/, '');

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  dev: {
    server: { port: 3001 },
  },
  manifest: {
    name: 'Re:Learn',
    description: 'Add the page you are reading to your Re:Learn library',
    permissions: ['activeTab', 'scripting', 'storage'],
    // Derive host permissions from the same env vars the code fetches against,
    // so the manifest never drifts from WXT_API_URL / WXT_SUPABASE_URL.
    host_permissions: [
      `${apiBase}/*`,
      ...(supabaseUrl ? [`${supabaseUrl}/*`] : []),
    ],
  },
  hooks: {
    'build:manifestGenerated': (_wxt, manifest) => {
      manifest.host_permissions = (manifest.host_permissions ?? []).filter(
        (p: string) => p !== '<all_urls>',
      );
    },
  },
});