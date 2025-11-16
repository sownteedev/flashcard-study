import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    register: (data: { username: string; email: string; password: string }) =>
        api.post("/api/auth/register", data),

    login: (data: { email: string; password: string }) =>
        api.post("/api/auth/login", data),

    getMe: () => api.get("/api/auth/me"),
};

// Deck APIs
export const deckAPI = {
    getDecks: (params?: { search?: string; category?: string }) =>
        api.get("/api/decks", { params }),

    getDeck: (id: number) => api.get(`/api/decks/${id}`),

    createDeck: (data: {
        name: string;
        description?: string;
        category?: string;
        is_public?: boolean;
        color?: string;
    }) => api.post("/api/decks", data),

    updateDeck: (id: number, data: any) => api.put(`/api/decks/${id}`, data),

    deleteDeck: (id: number) => api.delete(`/api/decks/${id}`),

    getPublicDecks: (params?: {
        search?: string;
        category?: string;
        page?: number;
        limit?: number;
    }) => api.get("/api/decks/public", { params }),
};

// Card APIs
export const cardAPI = {
    getCards: (deckId: number) => api.get(`/api/cards/deck/${deckId}`),

    getCard: (id: number) => api.get(`/api/cards/${id}`),

    createCard: (
        deckId: number,
        data: { front: string; back: string; hint?: string; image_url?: string }
    ) => api.post(`/api/cards/deck/${deckId}`, data),

    bulkCreateCards: (
        deckId: number,
        cards: Array<{ front: string; back: string; hint?: string }>
    ) => api.post(`/api/cards/deck/${deckId}/bulk`, { cards }),

    updateCard: (id: number, data: any) => api.put(`/api/cards/${id}`, data),

    deleteCard: (id: number) => api.delete(`/api/cards/${id}`),
};

// Study APIs
export const studyAPI = {
    startSession: (data: { deckId: number; mode?: string }) =>
        api.post("/api/study/start", data),

    submitReview: (data: { cardId: number; quality: string }) =>
        api.post("/api/study/review", data),

    getDueCards: (deckId: number) => api.get(`/api/study/due/${deckId}`),

    endSession: (
        sessionId: number,
        data: {
            cardsStudied: number;
            cardsCorrect: number;
            durationSeconds: number;
        }
    ) => api.put(`/api/study/end/${sessionId}`, data),
};

// Stats APIs
export const statsAPI = {
    getStats: () => api.get("/api/stats"),
};

export default api;
