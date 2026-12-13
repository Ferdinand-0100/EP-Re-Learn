import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { unauthorized } from '@/lib/api/respond';

/**
 * GET /api/token
 * Returns the caller's current Supabase access token.
 * Used by the Settings page so the user can copy it into the extension.
 *
 * Cookie-session only — this is a web-app-only endpoint.
 * The token is the user's own credential; treat the response as sensitive.
 */
export async function GET() {
  const supabase = await createClient();
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error || !session) return unauthorized();

  return NextResponse.json({ token: session.access_token });
}
