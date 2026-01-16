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
import { EquipoService } from '../../core/services/equipo.service';
import { Equipo } from '../../core/models/equipo';

@Component({
  selector: 'app-equipo-form',
  templateUrl: './equipo-form.page.html',
  styleUrls: ['./equipo-form.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, 
    IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonItem, 
    IonLabel, IonInput, IonSelect, IonSelectOption, IonTextarea,
    IonNote, IonSpinner, IonButtons, IonBackButton,
    CommonModule, ReactiveFormsModule
  ]
})
export class EquipoFormPage implements OnInit {

  equipoForm!: FormGroup;
  esEdicion: boolean = false;
  equipoId: number | null = null;
  guardando: boolean = false;
  duracionSugerida: number | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private equipoService: EquipoService,
    private alertController: AlertController
  ) {
    this.crearFormulario();
  }

  ngOnInit() {
    this.verificarEdicion();
  }

  crearFormulario() {
    this.equipoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      tipoFutbol: ['', [Validators.required]],
      duracionPartido: ['', [Validators.required, Validators.min(30), Validators.max(120)]],
      categoria: [''],
      colorPrincipal: [''],
      descripcion: ['', [Validators.maxLength(300)]]
    });
  }

  verificarEdicion() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== '0') {
      this.esEdicion = true;
      this.equipoId = parseInt(id);
      this.cargarEquipo();
    }
  }

  cargarEquipo() {
    if (this.equipoId) {
      // Datos de ejemplo - reemplazar con servicio real
      const equipoEjemplo: Equipo = {
        id: this.equipoId,
        nombre: 'Real Madrid CF',
        tipoFutbol: 'FUTBOL_11',
        duracionPartido: 90,
        usuarioId: 1
      };

      this.equipoForm.patchValue({
        nombre: equipoEjemplo.nombre,
        tipoFutbol: equipoEjemplo.tipoFutbol,
        duracionPartido: equipoEjemplo.duracionPartido,
        categoria: 'SENIOR',
        colorPrincipal: 'BLANCO',
        descripcion: 'El mejor equipo del mundo'
      });
      
      this.actualizarDuracionSugerida(equipoEjemplo.tipoFutbol);
    }
  }

  onTipoFutbolChange(event: any) {
    const tipoFutbol = event.detail.value;
    this.actualizarDuracionSugerida(tipoFutbol);
    
    // Auto-completar duración si está vacía
    if (!this.equipoForm.get('duracionPartido')?.value) {
      this.equipoForm.patchValue({
        duracionPartido: this.duracionSugerida
      });
    }
  }

  actualizarDuracionSugerida(tipoFutbol: string) {
    switch (tipoFutbol) {
      case 'FUTBOL_11':
        this.duracionSugerida = 90;
        break;
      case 'FUTBOL_7':
        this.duracionSugerida = 70;
        break;
      case 'FUTBOL_5':
        this.duracionSugerida = 50;
        break;
      default:
        this.duracionSugerida = null;
    }
  }

  async guardarEquipo() {
    if (this.equipoForm.valid) {
      this.guardando = true;
      
      const equipoData: Partial<Equipo> = {
        nombre: this.equipoForm.value.nombre,
        tipoFutbol: this.equipoForm.value.tipoFutbol,
        duracionPartido: this.equipoForm.value.duracionPartido,
        usuarioId: 1 // Temporal hasta implementar auth
      };

      try {
        // Simular guardado
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('Equipo guardado:', equipoData);
        console.log('Datos adicionales:', {
          categoria: this.equipoForm.value.categoria,
          colorPrincipal: this.equipoForm.value.colorPrincipal,
          descripcion: this.equipoForm.value.descripcion
        });
        
        const alert = await this.alertController.create({
          header: '¡Éxito!',
          message: `Equipo ${this.esEdicion ? 'actualizado' : 'creado'} correctamente`,
          buttons: [{
            text: 'OK',
            handler: () => {
              this.router.navigate(['/tabs/equipos']);
            }
          }]
        });
        
        await alert.present();
        
      } catch (error) {
        console.error('Error guardando equipo:', error);
        
        const alert = await this.alertController.create({
          header: 'Error',
          message: 'No se pudo guardar el equipo. Inténtalo de nuevo.',
          buttons: ['OK']
        });
        
        await alert.present();
      } finally {
        this.guardando = false;
      }
    }
  }

  async eliminarEquipo() {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: '¿Estás seguro de que deseas eliminar este equipo? Esta acción no se puede deshacer.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            console.log('Eliminar equipo:', this.equipoId);
            this.router.navigate(['/tabs/equipos']);
          }
        }
      ]
    });

    await alert.present();
  }

  cancelar() {
    this.router.navigate(['/tabs/equipos']);
  }

}
