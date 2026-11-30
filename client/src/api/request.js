const base = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function request(path, { method = 'GET', body, signal } = {}) {
    const response = await fetch(base + path, {
        method,
        signal,
        headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
    });

    const data = response.status === 204 ? null : await response.json();

    if (!response.ok) {
        throw new Error([data.error, ...(data.details || [])].join('\n'));
    }

    return {
        data,
        total: Number(response.headers.get('X-Total-Count'))
    };
}