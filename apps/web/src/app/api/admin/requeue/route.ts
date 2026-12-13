import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requeueStrandedPages } from '@/lib/pipeline/run';

const ADMIN_SECRET = process.env.ADMIN_SECRET;

/**
 * GET /api/admin/requeue
 * Manually triggers stranded-page requeue. Protected by ADMIN_SECRET header.
 * Use when Vercel function timeouts leave pages stuck in generating/extracting.
 */
export async function GET(req: Request) {
  if (ADMIN_SECRET) {
    const auth = req.headers.get('x-admin-secret');
    if (auth !== ADMIN_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  // Also manually reset rows > 5 min old stuck in generating/extracting
  // regardless of STALE_AFTER_MS (10 min), so we can kick it sooner.
  const admin = createAdminClient();
  const cutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  await admin
    .from('pages')
    .update({ status: 'pending', error: null })
    .in('status', ['generating', 'extracting'])
    .lt('created_at', cutoff);

  const count = await requeueStrandedPages();
  return NextResponse.json({ requeued: count });
}
