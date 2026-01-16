export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  email: string;
  password: string;
  telefono?: string;
  rol: UserRole;
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  user: User;
  expiresIn: number;
}

export interface User {
  id?: number;
  nombre: string;
  email: string;
  telefono?: string;
  rol: UserRole;
  fechaRegistro?: string;
  avatar?: string;
  equiposAsignados?: number[];
}

export enum UserRole {
  ADMIN = 'ADMIN',
  ENTRENADOR = 'ENTRENADOR',
  ASISTENTE = 'ASISTENTE'
}

export interface RefreshTokenRequest {
  refreshToken: string;
}