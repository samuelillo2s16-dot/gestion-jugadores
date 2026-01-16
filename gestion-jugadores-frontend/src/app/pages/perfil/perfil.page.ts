import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActionSheetController, AlertController, LoadingController, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { User, UserRole } from '../../models/auth.model';

interface UserActivity {
  id: number;
  description: string;
  timestamp: Date;
  icon: string;
  type: 'jugador' | 'equipo' | 'partido' | 'sistema';
}

interface UserStats {
  equiposGestionados: number;
  jugadoresTotal: number;
  partidosOrganizados: number;
  fechaRegistro: Date;
}

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
})
export class PerfilPage implements OnInit, OnDestroy {
  currentUser: User | null = null;
  profileForm!: FormGroup;
  
  isEditing = false;
  isSaving = false;
  notificationsEnabled = true;
  darkModeEnabled = false;
  
  userStats: UserStats = {
    equiposGestionados: 0,
    jugadoresTotal: 0,
    partidosOrganizados: 0,
    fechaRegistro: new Date()
  };
  
  recentActivity: UserActivity[] = [];
  
  private userSubscription?: Subscription;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private alertController: AlertController,
    private actionSheetController: ActionSheetController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.initProfileForm();
    this.subscribeToUser();
    this.loadUserData();
    this.loadUserStats();
    this.loadRecentActivity();
    this.loadSettings();
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  private initProfileForm(): void {
    this.profileForm = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['']
    });
  }

  private subscribeToUser(): void {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileForm.patchValue({
          nombre: user.nombre,
          email: user.email,
          telefono: user.telefono || ''
        });
      }
    });
  }

  private loadUserData(): void {
    // Cargar datos del usuario actual
    this.currentUser = this.authService.getCurrentUser();
  }

  private async loadUserStats(): Promise<void> {
    try {
      // Simular carga de estadísticas - en producción sería una llamada al API
      this.userStats = {
        equiposGestionados: 3,
        jugadoresTotal: 45,
        partidosOrganizados: 12,
        fechaRegistro: new Date(2024, 0, 15) // 15 enero 2024
      };
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  }

  private async loadRecentActivity(): Promise<void> {
    try {
      // Simular actividad reciente - en producción sería una llamada al API
      this.recentActivity = [
        {
          id: 1,
          description: 'Agregaste un nuevo jugador: Carlos Méndez',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 horas atrás
          icon: 'person-add-outline',
          type: 'jugador'
        },
        {
          id: 2,
          description: 'Creaste el equipo "Juvenil A"',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 día atrás
          icon: 'people-outline',
          type: 'equipo'
        },
        {
          id: 3,
          description: 'Programaste un partido para el sábado',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 días atrás
          icon: 'football-outline',
          type: 'partido'
        },
        {
          id: 4,
          description: 'Actualizaste tu perfil',
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 días atrás
          icon: 'create-outline',
          type: 'sistema'
        }
      ];
    } catch (error) {
      console.error('Error loading recent activity:', error);
    }
  }

  private loadSettings(): void {
    // Cargar configuraciones guardadas
    this.notificationsEnabled = localStorage.getItem('notifications') !== 'false';
    this.darkModeEnabled = localStorage.getItem('darkMode') === 'true';
  }

  // Funciones de utilidad
  getUserRoleDisplay(): string {
    switch (this.currentUser?.rol) {
      case UserRole.ADMIN:
        return 'Administrador';
      case UserRole.ENTRENADOR:
        return 'Entrenador';
      case UserRole.ASISTENTE:
        return 'Asistente';
      default:
        return 'Usuario';
    }
  }

  getDaysActive(): number {
    if (!this.userStats.fechaRegistro) return 0;
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - this.userStats.fechaRegistro.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Edición de perfil
  editProfile(): void {
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    // Restaurar valores originales
    if (this.currentUser) {
      this.profileForm.patchValue({
        nombre: this.currentUser.nombre,
        email: this.currentUser.email,
        telefono: this.currentUser.telefono || ''
      });
    }
  }

  async saveProfile(): Promise<void> {
    if (this.profileForm.valid && !this.isSaving) {
      this.isSaving = true;

      try {
        const updatedData = {
          nombre: this.profileForm.value.nombre,
          email: this.profileForm.value.email,
          telefono: this.profileForm.value.telefono || undefined
        };

        const success = await this.authService.updateProfile(updatedData);
        
        if (success) {
          this.isEditing = false;
          await this.showToast('Perfil actualizado correctamente', 'success');
        }
      } catch (error) {
        console.error('Error updating profile:', error);
        await this.showToast('Error al actualizar el perfil', 'danger');
      } finally {
        this.isSaving = false;
      }
    }
  }

  // Cambiar avatar
  async changeAvatar(): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: 'Cambiar Avatar',
      buttons: [
        {
          text: 'Tomar Foto',
          icon: 'camera-outline',
          handler: () => {
            this.takePhoto();
          }
        },
        {
          text: 'Elegir de Galería',
          icon: 'images-outline',
          handler: () => {
            this.selectFromGallery();
          }
        },
        {
          text: 'Eliminar Avatar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.removeAvatar();
          }
        },
        {
          text: 'Cancelar',
          icon: 'close-outline',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  private async takePhoto(): Promise<void> {
    // TODO: Implementar con Capacitor Camera
    await this.showToast('Función de cámara próximamente disponible', 'warning');
  }

  private async selectFromGallery(): Promise<void> {
    // TODO: Implementar con Capacitor Camera
    await this.showToast('Selección de galería próximamente disponible', 'warning');
  }

  private async removeAvatar(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar',
      message: '¿Estás seguro de que quieres eliminar tu avatar?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            // TODO: Implementar eliminación de avatar
            await this.showToast('Avatar eliminado', 'success');
          }
        }
      ]
    });

    await alert.present();
  }

  // Cambiar contraseña
  async changePassword(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Cambiar Contraseña',
      inputs: [
        {
          name: 'currentPassword',
          type: 'password',
          placeholder: 'Contraseña actual'
        },
        {
          name: 'newPassword',
          type: 'password',
          placeholder: 'Nueva contraseña'
        },
        {
          name: 'confirmPassword',
          type: 'password',
          placeholder: 'Confirmar nueva contraseña'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Cambiar',
          handler: async (data) => {
            if (data.newPassword !== data.confirmPassword) {
              await this.showToast('Las contraseñas no coinciden', 'danger');
              return false;
            }

            if (data.newPassword.length < 8) {
              await this.showToast('La contraseña debe tener al menos 8 caracteres', 'danger');
              return false;
            }

            const success = await this.authService.changePassword(data.currentPassword, data.newPassword);
            return success;
          }
        }
      ]
    });

    await alert.present();
  }

  // Configuraciones
  toggleNotifications(event: any): void {
    this.notificationsEnabled = event.detail.checked;
    localStorage.setItem('notifications', this.notificationsEnabled.toString());
    
    if (this.notificationsEnabled) {
      // TODO: Solicitar permisos de notificaciones
      this.showToast('Notificaciones activadas', 'success');
    } else {
      this.showToast('Notificaciones desactivadas', 'medium');
    }
  }

  toggleDarkMode(event: any): void {
    this.darkModeEnabled = event.detail.checked;
    localStorage.setItem('darkMode', this.darkModeEnabled.toString());
    
    // Aplicar tema
    document.body.classList.toggle('dark', this.darkModeEnabled);
    
    this.showToast(
      this.darkModeEnabled ? 'Modo oscuro activado' : 'Modo claro activado', 
      'success'
    );
  }

  async changeLanguage(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Seleccionar Idioma',
      inputs: [
        {
          name: 'language',
          type: 'radio',
          label: 'Español',
          value: 'es',
          checked: true
        },
        {
          name: 'language',
          type: 'radio',
          label: 'English',
          value: 'en'
        },
        {
          name: 'language',
          type: 'radio',
          label: 'Français',
          value: 'fr'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Cambiar',
          handler: (data) => {
            if (data !== 'es') {
              this.showToast('Idioma próximamente disponible', 'warning');
            } else {
              this.showToast('Idioma actualizado', 'success');
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async exportData(): Promise<void> {
    const loading = await this.loadingController.create({
      message: 'Generando reporte PDF...'
    });
    await loading.present();

    try {
      // TODO: Implementar exportación de datos
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simular proceso
      
      await this.showToast('Datos exportados correctamente', 'success');
    } catch (error) {
      await this.showToast('Error al exportar datos', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  async showAbout(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Acerca de Fútbol Base',
      message: `
        <strong>Versión:</strong> 1.0.0<br>
        <strong>Desarrollado por:</strong> Tu Equipo<br>
        <strong>Contacto:</strong> support@futbolbase.com<br><br>
        <em>Aplicación para la gestión profesional de equipos de fútbol base.</em>
      `,
      buttons: ['Cerrar']
    });

    await alert.present();
  }

  // Logout
  async logout(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que quieres cerrar sesión?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Cerrar Sesión',
          role: 'destructive',
          handler: async () => {
            await this.authService.logout();
          }
        }
      ]
    });

    await alert.present();
  }

  // Validación de formularios
  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.profileForm.get(fieldName);
    
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} es obligatorio`;
      if (field.errors['email']) return 'Formato de email inválido';
      if (field.errors['minlength']) {
        const minLength = field.errors['minlength'].requiredLength;
        return `Mínimo ${minLength} caracteres`;
      }
    }
    
    return '';
  }

  // Mostrar toast
  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    
    await toast.present();
  }
}