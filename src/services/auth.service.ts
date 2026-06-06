import { api } from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';
import { LoginMessage, LoginRequest, LoginResponse, Response } from '../types/interfaces';

export class AuthService {
    static async login(
        request: LoginRequest
    ): Promise<Response<LoginMessage>> {
        const response = await api.post<Response<LoginMessage>>(
            ENDPOINTS.AUTH.LOGIN,
            request
        );

        return response.data;
    }

    static async register(data: any) {
        const response = await api.post(
            ENDPOINTS.AUTH.REGISTER,
            data
        );

        return response.data;
    }
}