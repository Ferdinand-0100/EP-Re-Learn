import { NextResponse } from 'next/server';
import { canonicalizeUrl, isHttpUrl } from '@relearn/shared';
import { getApiUser } from '@/lib/api/auth';
import { unauthorized, invalidUrl } from '@/lib/api/respond';
import { createAdminClient } from '@/lib/supabase/admin';
import { hashUrl } from '@/lib/pipeline/run';

export async function GET(req: Request) {
  const user = await getApiUser(req);
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const url = searchParams.get('url');
  if (!url || !isHttpUrl(url)) return invalidUrl();

  const admin = createAdminClient();
  const { data } = await admin
    .from('pages')
    .select('id, status')
    .eq('user_id', user.id)
    .eq('url_hash', hashUrl(canonicalizeUrl(url)))
    .maybeSingle();

  if (!data) return NextResponse.json({ saved: false });

  return NextResponse.json({ saved: true, id: data.id, status: data.status });
}
