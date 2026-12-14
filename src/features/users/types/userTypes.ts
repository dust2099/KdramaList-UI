export interface User {
    id: number;
    username: string;
    email: string;
    role: 'user' | 'admin';
    created_at: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface UpdateUserPayload {
    username?: string;
    email?: string;
    password?: string;
}

export interface AuthResponse {
    accessToken: string;
    user: User;
}

export interface RegisterCredentials {
    username: string;
    email: string;
    password: string;
}