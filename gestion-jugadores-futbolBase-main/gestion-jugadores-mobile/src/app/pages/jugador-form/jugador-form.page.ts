import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, 
  IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, 
  IonLabel, IonInput, IonSelect, IonSelectOption, IonTextarea,
  IonNote, IonSpinner, IonButtons, IonBackButton, AlertController
} from '@ionic/angular/standalone';
import { JugadorService } from '../../core/services/jugador.service';
import { EquipoService } from '../../core/services/equipo.service';
import { Jugador } from '../../core/models/jugador';
import { Equipo } from '../../core/models/equipo';

@Component({
  selector: 'app-jugador-form',
  templateUrl: './jugador-form.page.html',
  styleUrls: ['./jugador-form.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, 
    IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, 
    IonLabel, IonInput, IonSelect, IonSelectOption, IonTextarea,
    IonNote, IonSpinner, IonButtons, IonBackButton,
    CommonModule, ReactiveFormsModule
  ]
})
export class JugadorFormPage implements OnInit {

  jugadorForm!: FormGroup;
  equiposDisponibles: Equipo[] = [];
  esEdicion: boolean = false;
  jugadorId: number | null = null;
  guardando: boolean = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private jugadorService: JugadorService,
    private equipoService: EquipoService,
    private alertController: AlertController
  ) {
    this.crearFormulario();
  }

  ngOnInit() {
    this.cargarEquipos();
    this.verificarEdicion();
  }

  crearFormulario() {
    this.jugadorForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      apellido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      posicion: ['', [Validators.required]],
      equipoId: [null],
      edad: ['', [Validators.min(16), Validators.max(45)]],
      numeroCamiseta: ['', [Validators.min(1), Validators.max(99)]],
      observaciones: ['', [Validators.maxLength(200)]]
    });
  }

  cargarEquipos() {
    // Datos de ejemplo - reemplazar con servicio real
    this.equiposDisponibles = [
      {
        id: 1,
        nombre: 'Real Madrid CF',
        tipoFutbol: 'FUTBOL_11',
        duracionPartido: 90,
        usuarioId: 1
      },
      {
        id: 2,
        nombre: 'FC Barcelona',
        tipoFutbol: 'FUTBOL_11',
        duracionPartido: 90,
        usuarioId: 1
      },
      {
        id: 3,
        nombre: 'Los Amigos FC',
        tipoFutbol: 'FUTBOL_7',
        duracionPartido: 70,
        usuarioId: 1
      }
    ];
  }

  verificarEdicion() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== '0') {
      this.esEdicion = true;
      this.jugadorId = parseInt(id);
      this.cargarJugador();
    }
  }

  cargarJugador() {
    if (this.jugadorId) {
      // Datos de ejemplo - reemplazar con servicio real
      const jugadorEjemplo: Jugador = {
        id: this.jugadorId,
        nombre: 'Leo',
        apellido: 'Messi',
        posicion: 'DELANTERO',
        equipoId: 1
      };

      this.jugadorForm.patchValue({
        nombre: jugadorEjemplo.nombre,
        apellido: jugadorEjemplo.apellido,
        posicion: jugadorEjemplo.posicion,
        equipoId: jugadorEjemplo.equipoId,
        edad: 36,
        numeroCamiseta: 10,
        observaciones: 'El mejor jugador de todos los tiempos'
      });
    }
  }

  async guardarJugador() {
    if (this.jugadorForm.valid) {
      this.guardando = true;
      
      const jugadorData: Partial<Jugador> = {
        nombre: this.jugadorForm.value.nombre,
        apellido: this.jugadorForm.value.apellido,
        posicion: this.jugadorForm.value.posicion,
        equipoId: this.jugadorForm.value.equipoId || undefined
      };

      try {
        // Simular guardado
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('Jugador guardado:', jugadorData);
        
        const alert = await this.alertController.create({
          header: '¡Éxito!',
          message: `Jugador ${this.esEdicion ? 'actualizado' : 'creado'} correctamente`,
          buttons: [{
            text: 'OK',
            handler: () => {
              this.router.navigate(['/tabs/jugadores']);
            }
          }]
        });
        
        await alert.present();
        
      } catch (error) {
        console.error('Error guardando jugador:', error);
        
        const alert = await this.alertController.create({
          header: 'Error',
          message: 'No se pudo guardar el jugador. Inténtalo de nuevo.',
          buttons: ['OK']
        });
        
        await alert.present();
      } finally {
        this.guardando = false;
      }
    }
  }

  async eliminarJugador() {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: '¿Estás seguro de que deseas eliminar este jugador? Esta acción no se puede deshacer.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            console.log('Eliminar jugador:', this.jugadorId);
            this.router.navigate(['/tabs/jugadores']);
          }
        }
      ]
    });

    await alert.present();
  }

  cancelar() {
    this.router.navigate(['/tabs/jugadores']);
  }

}
