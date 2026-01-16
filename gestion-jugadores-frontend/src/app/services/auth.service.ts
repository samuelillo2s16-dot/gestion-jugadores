import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { LoginRequest, RegisterRequest, AuthResponse, User, RefreshTokenRequest } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:8080/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private tokenKey = 'jwt_token';
  private refreshTokenKey = 'refresh_token';
  private userKey = 'current_user';

  constructor(
    private http: HttpClient,
    private router: Router,
    private alertController: AlertController,
    private loadingController: LoadingController
  ) {
    this.checkStoredAuth();
  }

  // Verificar si hay datos de autenticación almacenados
  private checkStoredAuth(): void {
    const token = localStorage.getItem(this.tokenKey);
    const userStr = localStorage.getItem(this.userKey);
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUserSubject.next(user);
        
        // Verificar si el token está expirado
        if (this.isTokenExpired(token)) {
          this.refreshToken();
        }
      } catch (error) {
        console.error('Error parsing stored user:', error);
        this.clearAuthData();
      }
    }
  }

  // Login
  async login(credentials: LoginRequest): Promise<User | null> {
    const loading = await this.loadingController.create({
      message: 'Iniciando sesión...'
    });
    await loading.present();

    try {
      const response = await this.http.post<AuthResponse>(`${this.baseUrl}/login`, credentials).toPromise();
      
      if (response) {
        this.storeAuthData(response);
        this.currentUserSubject.next(response.user);
        await loading.dismiss();
        return response.user;
      }
      
      await loading.dismiss();
      return null;
    } catch (error) {
      await loading.dismiss();
      await this.handleAuthError(error as HttpErrorResponse);
      return null;
    }
  }

  // Registro
  async register(userData: RegisterRequest): Promise<User | null> {
    const loading = await this.loadingController.create({
      message: 'Registrando usuario...'
    });
    await loading.present();

    try {
      const response = await this.http.post<AuthResponse>(`${this.baseUrl}/register`, userData).toPromise();
      
      if (response) {
        this.storeAuthData(response);
        this.currentUserSubject.next(response.user);
        await loading.dismiss();
        return response.user;
      }
      
      await loading.dismiss();
      return null;
    } catch (error) {
      await loading.dismiss();
      await this.handleAuthError(error as HttpErrorResponse);
      return null;
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      // Opcional: llamar al endpoint de logout en el backend
      await this.http.post(`${this.baseUrl}/logout`, {}).toPromise();
    } catch (error) {
      console.warn('Error during logout request:', error);
    } finally {
      this.clearAuthData();
      this.currentUserSubject.next(null);
      await this.router.navigate(['/login']);
    }
  }

  // Refresh token
  private async refreshToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem(this.refreshTokenKey);
    
    if (!refreshToken) {
      this.logout();
      return false;
    }

    try {
      const request: RefreshTokenRequest = { refreshToken };
      const response = await this.http.post<AuthResponse>(`${this.baseUrl}/refresh`, request).toPromise();
      
      if (response) {
        this.storeAuthData(response);
        this.currentUserSubject.next(response.user);
        return true;
      }
      
      this.logout();
      return false;
    } catch (error) {
      console.error('Error refreshing token:', error);
      this.logout();
      return false;
    }
  }

  // Verificar si el usuario está autenticado
  isAuthenticated(): boolean {
    const token = localStorage.getItem(this.tokenKey);
    return token !== null && !this.isTokenExpired(token);
  }

  // Obtener el token actual
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // Obtener el usuario actual
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Verificar si el token está expirado
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp;
      const now = Math.floor(Date.now() / 1000);
      return now >= expiry;
    } catch (error) {
      return true;
    }
  }

  // Almacenar datos de autenticación
  private storeAuthData(authResponse: AuthResponse): void {
    localStorage.setItem(this.tokenKey, authResponse.token);
    localStorage.setItem(this.userKey, JSON.stringify(authResponse.user));
    
    if (authResponse.refreshToken) {
      localStorage.setItem(this.refreshTokenKey, authResponse.refreshToken);
    }
  }

  // Limpiar datos de autenticación
  private clearAuthData(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
  }

  // Manejar errores de autenticación
  private async handleAuthError(error: HttpErrorResponse): Promise<void> {
    let message = 'Error de conexión';
    
    if (error.status === 401) {
      message = 'Credenciales incorrectas';
    } else if (error.status === 403) {
      message = 'Acceso denegado';
    } else if (error.status === 409) {
      message = 'El email ya está registrado';
    } else if (error.error?.message) {
      message = error.error.message;
    }

    const alert = await this.alertController.create({
      header: 'Error de Autenticación',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }

  // Cambiar contraseña
  async changePassword(currentPassword: string, newPassword: string): Promise<boolean> {
    const loading = await this.loadingController.create({
      message: 'Cambiando contraseña...'
    });
    await loading.present();

    try {
      await this.http.post(`${this.baseUrl}/change-password`, {
        currentPassword,
        newPassword
      }).toPromise();
      
      await loading.dismiss();
      
      const alert = await this.alertController.create({
        header: 'Éxito',
        message: 'Contraseña cambiada correctamente',
        buttons: ['OK']
      });
      await alert.present();
      
      return true;
    } catch (error) {
      await loading.dismiss();
      await this.handleAuthError(error as HttpErrorResponse);
      return false;
    }
  }

  // Solicitar restablecimiento de contraseña
  async requestPasswordReset(email: string): Promise<boolean> {
    const loading = await this.loadingController.create({
      message: 'Enviando solicitud...'
    });
    await loading.present();

    try {
      await this.http.post(`${this.baseUrl}/forgot-password`, { email }).toPromise();
      
      await loading.dismiss();
      
      const alert = await this.alertController.create({
        header: 'Email Enviado',
        message: 'Se ha enviado un enlace de restablecimiento a tu email',
        buttons: ['OK']
      });
      await alert.present();
      
      return true;
    } catch (error) {
      await loading.dismiss();
      await this.handleAuthError(error as HttpErrorResponse);
      return false;
    }
  }

  // Actualizar perfil del usuario
  async updateProfile(userData: Partial<User>): Promise<boolean> {
    const loading = await this.loadingController.create({
      message: 'Actualizando perfil...'
    });
    await loading.present();

    try {
      const response = await this.http.put<User>(`${this.baseUrl}/profile`, userData).toPromise();
      
      if (response) {
        // Actualizar el usuario almacenado
        localStorage.setItem(this.userKey, JSON.stringify(response));
        this.currentUserSubject.next(response);
      }
      
      await loading.dismiss();
      
      const alert = await this.alertController.create({
        header: 'Éxito',
        message: 'Perfil actualizado correctamente',
        buttons: ['OK']
      });
      await alert.present();
      
      return true;
    } catch (error) {
      await loading.dismiss();
      await this.handleAuthError(error as HttpErrorResponse);
      return false;
    }
  }

  // Verificar si el usuario tiene un rol específico
  hasRole(role: string): boolean {
    const currentUser = this.getCurrentUser();
    return currentUser?.rol === role;
  }

  // Verificar si el usuario puede gestionar equipos
  canManageTeams(): boolean {
    return this.hasRole('ADMIN') || this.hasRole('ENTRENADOR');
  }

  // Verificar si el usuario puede ver estadísticas completas
  canViewFullStats(): boolean {
    return this.hasRole('ADMIN') || this.hasRole('ENTRENADOR');
  }
}