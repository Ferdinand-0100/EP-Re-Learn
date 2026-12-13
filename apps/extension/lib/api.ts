import { CreatePageBody } from '@relearn/shared';

export const API_BASE: string = import.meta.env.WXT_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
    constructor(public status: number, message: string, public code?: string) {
        super(message);
    }
}

async function call(path: string, token: string, init?: RequestInit) {
    let res: Response;
    try {
        res = await fetch(`${API_BASE}${path}`, {
            ...init,
            headers: {
                Authorization: `Bearer ${token}`,
                ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
            },
        });
    } catch {
    throw new Error('Tidak bisa terhubung ke server');
    }

    const json = await res.json().catch(() => null);
    if (!res.ok) {
        throw new ApiError(
        res.status,
        json?.error?.message ?? 'Terjadi kesalahan di server',
        json?.error?.code,
        );
    }
    return json;
}

export async function addPage(token: string, body: CreatePageBody) {
    const parsed = CreatePageBody.safeParse(body);
    if (!parsed.success) throw new Error('Data halaman tidak valid');
    return call('/api/pages', token, { method: 'POST', body: JSON.stringify(parsed.data) }) as Promise<{
        id: string;
        status: string;
    }>;
}

export type LookupResult = { saved: false } | { saved: true; id: string; status: string };

export async function lookupPage(token: string, url: string) {
    return call(`/api/pages/lookup?url=${encodeURIComponent(url)}`, token) as Promise<LookupResult>;
}

export async function getPageError(token: string, id: string) {
    const json = await call(`/api/pages/${id}`, token);
    return (json?.page?.error ?? null) as string | null;
}
