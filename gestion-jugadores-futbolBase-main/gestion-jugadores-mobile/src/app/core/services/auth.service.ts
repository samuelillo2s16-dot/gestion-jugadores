import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { LoginRequest, RegisterRequest, AuthResponse, Usuario } from '../models/auth';
import baserUrl from './helper';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private authUrl = baserUrl;
  private currentUserSubject = new BehaviorSubject<Usuario | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Verificar si hay token guardado al inicializar
    const token = this.getToken();
    const usuario = this.getUsuario();
    if (token && usuario) {
      this.currentUserSubject.next(usuario);
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    console.log('🔐 Intentando login con:', credentials.email);
    // Adaptar formato para el backend real
    const backendCredentials = {
      username: credentials.email,
      password: credentials.password
    };
    return this.http.post<{token: string}>(`${this.authUrl}/generate-token`, backendCredentials).pipe(
      // Convertir respuesta del backend al formato esperado
      tap(backendResponse => {
        const authResponse: AuthResponse = {
          token: backendResponse.token,
          usuario: {
            id: 0,
            email: credentials.email,
            nombre: credentials.email.split('@')[0],
            role: 'USER'
          }
        };
        console.log('✅ Login exitoso:', authResponse);
        this.setSession(authResponse);
      }),
      tap(response => {
        console.log('✅ Login exitoso:', response);
        this.setSession(response);
      })
    );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    console.log('📝 Registrando usuario:', userData.email);
    return this.http.post<AuthResponse>(`${this.authUrl}/register`, userData).pipe(
      tap(response => {
        console.log('✅ Registro exitoso:', response);
        this.setSession(response);
      })
    );
  }

  logout(): void {
    console.log('🚪 Cerrando sesión...');
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    // Verificar si el token no está expirado
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000; // Convertir a milliseconds
      return Date.now() < expiry;
    } catch (error) {
      console.error('Error verificando token:', error);
      return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUsuario(): Usuario | null {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  }

  getCurrentUser(): Usuario | null {
    return this.currentUserSubject.value;
  }

  private setSession(authResponse: AuthResponse): void {
    localStorage.setItem('token', authResponse.token);
    localStorage.setItem('usuario', JSON.stringify(authResponse.usuario));
    this.currentUserSubject.next(authResponse.usuario);
  }
}