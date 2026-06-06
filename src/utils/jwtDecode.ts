import { jwtDecode } from "jwt-decode";

interface JwtPayload {
    sub: string;
    exp: number;
    iat: number;
    authorities: string[];
    empresas: string[];
}

export const isTokenExpired = (token: string): boolean => {
    try {
        const decoded = jwtDecode<{ exp: number }>(token);

        const currentTime = Date.now() / 1000;

        return decoded.exp < currentTime;
    } catch {
        return true;
    }
};