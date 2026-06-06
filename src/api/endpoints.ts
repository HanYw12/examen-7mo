export const ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
    },
    USERS: {
        GET_ALL: '/users',
        GET_BY_ID: (id: number) => `/users/${id}`,
    }, SKILLS: {
        SEARCH: (
            query: string,
            page = 0,
            size = 20
        ) => `api/skills/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`,
    },
};