import { CreatePageBody } from '@relearn/shared';

const API_BASE: string = import.meta.env.WXT_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
    constructor(public status: number, message: string, public code?: string) {
        super(message);
    }
}

export async function addPage(token: string, body: CreatePageBody) {
    const parsed = CreatePageBody.safeParse(body);
    if (!parsed.success) throw new Error('Data halaman tidak valid');

    let res: Response;
    try {
        res = await fetch(`${API_BASE}/api/pages`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed.data),
        });
    } catch {
        throw new Error('Tidak bisa terhubung ke server');
    }

    const json = await res.json().catch(() => null);
    if (!res.ok) {
        throw new ApiError(
        res.status,
        json?.error?.message ?? 'Gagal menyimpan halaman',
        json?.error?.code,
        );
    }
    return json;
}