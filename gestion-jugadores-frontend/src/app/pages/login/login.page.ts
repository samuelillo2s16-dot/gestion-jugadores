import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { LoginRequest, RegisterRequest, UserRole } from '../../models/auth.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  registerForm!: FormGroup;
  
  showRegister = false;
  showPassword = false;
  showRegisterPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  
  returnUrl = '/tabs/jugadores';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.initForms();
    
    // Obtener URL de retorno si existe
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/tabs/jugadores';
  }

  private initForms(): void {
    // Formulario de login
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });

    // Formulario de registro
    this.registerForm = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: [''],
      rol: ['', Validators.required],
      password: ['', [
        Validators.required, 
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      ]],
      confirmPassword: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  // Validador personalizado para confirmar contraseña
  private passwordMatchValidator(control: AbstractControl): {[key: string]: any} | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }
    
    return password.value !== confirmPassword.value ? { passwordMismatch: true } : null;
  }

  // Toggle entre login y registro
  toggleRegister(): void {
    this.showRegister = !this.showRegister;
    this.resetForms();
  }

  // Reset formularios
  private resetForms(): void {
    this.loginForm.reset();
    this.registerForm.reset();
    this.showPassword = false;
    this.showRegisterPassword = false;
    this.showConfirmPassword = false;
  }

  // Toggle visibilidad de contraseñas
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleRegisterPasswordVisibility(): void {
    this.showRegisterPassword = !this.showRegisterPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  // Procesar login
  async onLogin(): Promise<void> {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      const credentials: LoginRequest = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password
      };

      try {
        const user = await this.authService.login(credentials);
        
        if (user) {
          // Login exitoso - navegar a la página de destino
          await this.router.navigate([this.returnUrl]);
        }
      } catch (error) {
        console.error('Error en login:', error);
      } finally {
        this.isLoading = false;
      }
    }
  }

  // Procesar registro
  async onRegister(): Promise<void> {
    if (this.registerForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      const userData: RegisterRequest = {
        nombre: this.registerForm.value.nombre,
        email: this.registerForm.value.email,
        telefono: this.registerForm.value.telefono || undefined,
        rol: this.registerForm.value.rol as UserRole,
        password: this.registerForm.value.password
      };

      try {
        const user = await this.authService.register(userData);
        
        if (user) {
          // Registro exitoso - mostrar mensaje y redirigir
          const alert = await this.alertController.create({
            header: '¡Bienvenido!',
            message: `Cuenta creada exitosamente. Bienvenido ${user.nombre}!`,
            buttons: ['OK']
          });
          await alert.present();
          
          await this.router.navigate(['/tabs/jugadores']);
        }
      } catch (error) {
        console.error('Error en registro:', error);
      } finally {
        this.isLoading = false;
      }
    }
  }

  // Mostrar modal de contraseña olvidada
  async showForgotPassword(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Recuperar Contraseña',
      message: 'Ingresa tu email para recibir instrucciones',
      inputs: [
        {
          name: 'email',
          type: 'email',
          placeholder: 'tu@email.com'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Enviar',
          handler: async (data) => {
            if (data.email) {
              await this.authService.requestPasswordReset(data.email);
            }
          }
        }
      ]
    });

    await alert.present();
  }

  // Demo login (para pruebas)
  async demoLogin(): Promise<void> {
    this.loginForm.patchValue({
      email: 'demo@futbolbase.com',
      password: 'demo123'
    });
    
    await this.onLogin();
  }

  // Helpers para validación en template
  isFieldInvalid(formName: 'login' | 'register', fieldName: string): boolean {
    const form = formName === 'login' ? this.loginForm : this.registerForm;
    const field = form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(formName: 'login' | 'register', fieldName: string): string {
    const form = formName === 'login' ? this.loginForm : this.registerForm;
    const field = form.get(fieldName);
    
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} es obligatorio`;
      if (field.errors['email']) return 'Formato de email inválido';
      if (field.errors['minlength']) {
        const minLength = field.errors['minlength'].requiredLength;
        return `Mínimo ${minLength} caracteres`;
      }
      if (field.errors['pattern'] && fieldName === 'password') {
        return 'Debe contener mayúscula, minúscula y número';
      }
    }
    
    return '';
  }
}