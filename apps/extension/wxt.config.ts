import { defineConfig } from 'wxt';

// WXT belum memuat file .env saat membaca config ini, jadi kita muat sendiri
// supaya host_permissions ikut nilai WXT_API_URL / WXT_SUPABASE_URL.
const proc = (globalThis as any).process;
const isProductionBuild = proc.argv.some((arg: string) => arg === 'build' || arg === 'zip');
for (const file of isProductionBuild
  ? ['.env.production', '.env']
  : ['.env.local', '.env']) {
  try {
    proc.loadEnvFile(file);
  } catch {
    /* file tidak ada, lewati */
  }
}

const apiBase = (proc.env.WXT_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const supabaseUrl = (proc.env.WXT_SUPABASE_URL ?? '').replace(/\/+$/, '');

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  dev: {
    server: { port: 3001 },
  },
  manifest: {
    name: 'Re:Learn',
    description: 'Add the page you are reading to your Re:Learn library',
    permissions: ['activeTab', 'scripting', 'storage', 'alarms'],
    host_permissions: [`${apiBase}/*`, ...(supabaseUrl ? [`${supabaseUrl}/*`] : [])],
  },
  hooks: {
    // WXT otomatis menambah <all_urls> dari "matches" content script; kita hapus.
    'build:manifestGenerated': (_wxt, manifest) => {
      manifest.host_permissions = (manifest.host_permissions ?? []).filter(
        (p: string) => p !== '<all_urls>',
      );
    },
  },
});