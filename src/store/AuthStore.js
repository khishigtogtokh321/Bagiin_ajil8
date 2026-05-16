import { create } from 'zustand';
import { loginRequest } from '../api/auth';

export const AUTH_STORAGE_KEY = 'ashid_auth';

export const readStoredAuth = () => {
    try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
};

const writeStoredAuth = ({ token, user }) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user }));
};

const clearStoredAuth = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
};

const normalizeUser = (user, username) => {
    const fullName = [user?.lName, user?.fName].filter(Boolean).join(' ').trim();

    return {
        ...user,
        username,
        name: fullName || user?.tenantName || username,
    };
};

const storedAuth = readStoredAuth();

export const useAuthStore = create((set) => ({
    token: storedAuth?.token || null,
    user: storedAuth?.user || null,
    isAuthenticated: Boolean(storedAuth?.token),

    login: async (username, password) => {
        try {
            const data = await loginRequest({ username, password });
            const user = normalizeUser(data.user, username);

            writeStoredAuth({ token: data.token, user });
            set({
                token: data.token,
                user,
                isAuthenticated: true,
            });

            return { success: true };
        } catch (error) {
            clearStoredAuth();
            set({ token: null, user: null, isAuthenticated: false });
            return {
                success: false,
                error: error.message || 'Нэвтрэх нэр эсвэл нууц үг буруу байна.',
            };
        }
    },

    logout: () => {
        clearStoredAuth();
        set({ token: null, user: null, isAuthenticated: false });
    },
}));
