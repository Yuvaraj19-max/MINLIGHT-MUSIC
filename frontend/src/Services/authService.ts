
import { apiRequest } from "./api";

const TOKEN_KEY = "minlightToken";

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  id: number;
  name: string;
  email: string;
  tokenType: string;
}

// Register a new user
export async function register(
  request: RegisterRequest
): Promise<AuthUser> {
  const response = await apiRequest<AuthUser>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify(request),
    }
  );

  return response.data;
}

// Login an existing user
export async function login(
  request: LoginRequest
): Promise<AuthUser> {
  const response = await apiRequest<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(request),
    }
  );

  localStorage.setItem(TOKEN_KEY, response.data.token);

  return {
    id: response.data.id,
    name: response.data.name,
    email: response.data.email,
  };
}

// Get saved JWT token
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

// Logout
export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
}
