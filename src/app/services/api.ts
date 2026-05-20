/**
 * Core API Service — connects directly to the PHP backend.
 * Backend must be running: C:\xampp\php\php.exe -S localhost:8000 -t backend\public
 */

const API_BASE = '/api';

// ─── Auth token helpers ──────────────────────────────────────────────────────
const getHeaders = (isJson = true): HeadersInit => {
    const token = localStorage.getItem('auth_token');
    const headers: HeadersInit = {};
    if (isJson) headers['Content-Type'] = 'application/json';
    if (token)  headers['Authorization'] = `Bearer ${token}`;
    return headers;
};

// ─── Generic fetch wrapper ───────────────────────────────────────────────────
async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    let response: Response;

    try {
        response = await fetch(`${API_BASE}${endpoint}`, options);
    } catch (networkErr) {
        // PHP server is not reachable at all
        throw new Error(
            'Cannot reach the server. Make sure the PHP backend is running:\n' +
            'php -S localhost:8000 -t backend/public'
        );
    }

    let data: any = {};
    try {
        const text = await response.text();
        if (text) data = JSON.parse(text);
    } catch {
        // Non-JSON response body — keep data as empty object
    }

    if (!response.ok) {
        const message =
            data?.error ||
            data?.message ||
            (response.status === 500
                ? 'Internal server error — check the PHP error log.'
                : `Request failed (HTTP ${response.status})`);
        throw new Error(message);
    }

    return data as T;
}

// ─── Auth service ────────────────────────────────────────────────────────────
export const authService = {
    /** Log in a user. Stores token + user in localStorage on success. */
    login: async (credentials: { email: string; password: string; role?: string }) => {
        const res = await fetchApi<{ token: string; user: any }>('/auth/login', {
            method:  'POST',
            headers: getHeaders(),
            body:    JSON.stringify({
                email:    credentials.email.trim().toLowerCase(),
                password: credentials.password,
            }),
        });

        if (!res.token) throw new Error('No authentication token received from server.');

        // Backend returns role as string; fall back to credentials.role if not provided
        const user = {
            ...res.user,
            role: res.user?.role || credentials.role || 'student',
        };
        localStorage.setItem('auth_token', res.token);
        localStorage.setItem('user', JSON.stringify(user));
        return { ...res, user };
    },

    /** Register a new user account. */
    register: async (details: {
        name: string;
        email: string;
        password: string;
        role?: string;
    }) => {
        return fetchApi<{ message: string; token?: string }>('/auth/register', {
            method:  'POST',
            headers: getHeaders(),
            body:    JSON.stringify({
                name:     details.name.trim(),
                email:    details.email.trim().toLowerCase(),
                password: details.password,
                role:     details.role || 'student',
            }),
        });
    },

    /** Clear local auth state. */
    logout: () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
    },

    /** Return the currently logged-in user object (from localStorage), or null. */
    getCurrentUser: (): any | null => {
        const raw = localStorage.getItem('user');
        if (!raw) return null;
        try { return JSON.parse(raw); } catch { return null; }
    },

    /** True if a valid-looking token is stored. */
    isAuthenticated: (): boolean => {
        return Boolean(localStorage.getItem('auth_token'));
    },
};

// ─── Dashboard service ───────────────────────────────────────────────────────
export const dashboardService = {
    getStats: () => fetchApi<any>('/dashboard/stats', { headers: getHeaders() }),
};

// ─── Tool service ────────────────────────────────────────────────────────────
export const toolService = {
    analyzeText: (content: string) =>
        fetchApi<any>('/tools/analyze', {
            method:  'POST',
            headers: getHeaders(),
            body:    JSON.stringify({ content }),
        }),
};
