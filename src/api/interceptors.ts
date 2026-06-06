import { getAccessToken, removeAccessToken } from '../storage/authStorage';
import { api, apiIa } from './axios';

api.interceptors.request.use(
    async config => {
        const token = await getAccessToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => Promise.reject(error)
);

api.interceptors.response.use(
    response => response,
    error => {
        console.log('AXIOS ERROR:', error.response?.data);

        return Promise.reject(error);
    }
);


apiIa.interceptors.request.use(
    async config => {
        const token = await getAccessToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log("🚀 REQUEST");
        console.log("URL:", config.baseURL + config.url);
        console.log("METHOD:", config.method);
        console.log("HEADERS:", config.headers);
        console.log("PARAMS:", config.params);
        console.log("BODY:", config.data);
        return config;
    },
    error => Promise.reject(error)
);

apiIa.interceptors.response.use(
    response => response,
    async error => {

        if (error.response?.status === 401) {
            await removeAccessToken();

            // navegar al login
            navigation.navigate("Login");
        }

        return Promise.reject(error);
    }
);