import { createClient } from '@supabase/supabase-js';
import { createClient as createCookieClient } from '@/lib/supabase/server';

export type ApiUser = { id: string };

/**
 * Resolve the caller for an API route from either:
 * - the web app's Supabase cookie session, or
 * - an `Authorization: Bearer <supabase access token>` header (extension).
 */
export async function getApiUser(
  req: Request,
): Promise<ApiUser | null> {
  const header = req.headers.get('authorization');

  if (header?.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    if (!token) return null;

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false } },
    );

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return null;
    return { id: data.user.id };
  }

  const supabase = await createCookieClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id };
}
