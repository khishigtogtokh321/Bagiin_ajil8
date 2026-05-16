const DEFAULT_SEARCH_API_BASE_URL = 'http://localhost:4000';

export const searchApiBaseUrl = import.meta.env.VITE_SEARCH_API_BASE_URL || DEFAULT_SEARCH_API_BASE_URL;

const buildUrl = (path, params = {}) => {
    const url = new URL(path, searchApiBaseUrl);

    Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        url.searchParams.set(key, String(value));
    });

    return url;
};

const getJson = async (path, params, signal) => {
    const res = await fetch(buildUrl(path, params), {
        signal,
        headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
        throw new Error(`Search API failed with ${res.status}`);
    }

    return res.json();
};

export async function searchProviders(params = {}, signal) {
    const data = await getJson('/api/search', params, signal);
    return {
        items: Array.isArray(data.items) ? data.items : [],
        pagination: data.pagination || { page: 1, pageSize: 0, total: 0, totalPages: 0 },
    };
}

export async function getMapHospitals(params = {}, signal) {
    const data = await getJson('/api/hospitals/map', params, signal);
    return {
        items: Array.isArray(data.items) ? data.items : [],
        total: Number(data.total || 0),
    };
}
