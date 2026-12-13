const SUPABASE_URL: string = import.meta.env.WXT_SUPABASE_URL ?? '';
const SUPABASE_KEY: string = import.meta.env.WXT_SUPABASE_PUBLISHABLE_KEY ?? '';

export type Session = {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
    email: string;
};

type TokenResponse = {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { email?: string };
    msg?: string;
    error_code?: string;
    error_description?: string;
};

async function callAuth(grant: 'password' | 'refresh_token', body: object) {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
        throw new Error('Konfigurasi Supabase belum diisi di file .env');
    }
    let res: Response;
    try {
        res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
            body: JSON.stringify(body),
        });
    } catch {
        throw new Error('Tidak bisa terhubung ke server login');
    }
    const json = (await res.json().catch(() => null)) as TokenResponse | null;
    return { ok: res.ok, json };
}

// Best-effort server-side revoke of the refresh token, so signing out of the
// extension actually invalidates the session instead of only clearing storage.
async function revokeSession(session: Session) {
    try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
                apikey: SUPABASE_KEY,
            },
        });
    } catch {
        // offline or misconfigured: local sign-out still proceeds
    }
}

function toSession(json: TokenResponse, fallbackEmail: string): Session {
    return {
        accessToken: json.access_token!,
        refreshToken: json.refresh_token!,
        expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
        email: json.user?.email ?? fallbackEmail,
    };
}

export async function signIn(email: string, password: string): Promise<Session> {
    const { ok, json } = await callAuth('password', { email, password });
    if (!ok || !json?.access_token || !json.refresh_token) {
        throw new Error(
        json?.error_code === 'invalid_credentials'
            ? 'Email atau password salah'
            : json?.msg ?? json?.error_description ?? 'Gagal masuk',
        );
    }
    const session = toSession(json, email);
    await browser.storage.local.set({ session });
    return session;
}

export async function getSession(): Promise<Session | null> {
    const stored = await browser.storage.local.get('session');
    return (stored.session as Session | undefined) ?? null;
}


export async function getAccessToken(): Promise<string | null> {
    const session = await getSession();
    if (!session) return null;
    if (session.expiresAt - Date.now() > 60_000) return session.accessToken;

    const { ok, json } = await callAuth('refresh_token', {
        refresh_token: session.refreshToken,
    });
    if (!ok || !json?.access_token || !json.refresh_token) {
        await signOut();
        return null;
    }
    const next = toSession(json, session.email);
    await browser.storage.local.set({ session: next });
    return next.accessToken;
}

export async function signOut() {
    const session = await getSession();
    if (session) await revokeSession(session);
    await browser.storage.local.remove('session');
}
