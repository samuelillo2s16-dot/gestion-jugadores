import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, 
  IonFab, IonFabButton, IonSearchbar, IonRefresher, IonRefresherContent, 
  IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSpinner
} from '@ionic/angular/standalone';
import { EquipoService } from '../../core/services/equipo.service';
import { Equipo } from '../../core/models/equipo';
import { Jugador } from '../../core/models/jugador';

@Component({
  selector: 'app-equipos',
  templateUrl: './equipos.page.html',
  styleUrls: ['./equipos.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, 
    IonFab, IonFabButton, IonSearchbar, IonRefresher, IonRefresherContent, 
    IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSpinner, 
    CommonModule, FormsModule
  ]
})
export class EquiposPage implements OnInit {

  equipos: Equipo[] = [];
  equiposFiltrados: Equipo[] = [];
  jugadores: Jugador[] = []; // Para contar jugadores por equipo
  cargando: boolean = false;
  textoBusqueda: string = '';

  constructor(
    private equipoService: EquipoService,
    private router: Router
  ) { }

  ngOnInit() {
    this.cargarEquipos();
  }

  cargarEquipos() {
    this.cargando = true;
    
    // Datos de ejemplo mientras implementamos la autenticación
    const equiposEjemplo: Equipo[] = [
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
      },
      {
        id: 4,
        nombre: 'Barrio Unidos',
        tipoFutbol: 'FUTBOL_5',
        duracionPartido: 50,
        usuarioId: 1
      }
    ];

    // Datos de jugadores de ejemplo
    this.jugadores = [
      { id: 1, nombre: 'Leo', apellido: 'Messi', posicion: 'DELANTERO', equipoId: 1 },
      { id: 2, nombre: 'Virgil', apellido: 'Van Dijk', posicion: 'DEFENSA', equipoId: 1 },
      { id: 3, nombre: 'Kevin', apellido: 'De Bruyne', posicion: 'CENTROCAMPISTA', equipoId: 1 },
      { id: 4, nombre: 'Manuel', apellido: 'Neuer', posicion: 'PORTERO', equipoId: 2 },
      { id: 5, nombre: 'Kylian', apellido: 'Mbappé', posicion: 'DELANTERO', equipoId: 2 },
      { id: 6, nombre: 'Luka', apellido: 'Modrić', posicion: 'CENTROCAMPISTA', equipoId: 3 }
    ];

    // Conectar con el servicio real
    this.equipoService.obtenerEquiposMe().subscribe({
      next: (equipos) => {
        console.log('Equipos cargados:', equipos);
        this.equipos = equipos;
        this.equiposFiltrados = [...equipos];
        this.cargando = false;
      },
      error: (error) => {
        console.error('❌ Error al cargar equipos:', error);
        this.cargando = false;
        // Fallback con datos de ejemplo en caso de error
        const equiposFallback: Equipo[] = [
          {
            id: 999,
            nombre: '⚠️ ERROR: Sin conexión con backend',
            tipoFutbol: 'FUTBOL_11',
            duracionPartido: 90,
            usuarioId: 1
          },
          {
            id: 998,
            nombre: 'Datos de ejemplo (fallback)',
            tipoFutbol: 'FUTBOL_7',
            duracionPartido: 70,
            usuarioId: 1
          }
        ];
        this.equipos = equiposFallback;
        this.equiposFiltrados = [...equiposFallback];
      }
    });
  }

  buscarEquipos(event: any) {
    this.textoBusqueda = event.target.value.toLowerCase();
    this.equiposFiltrados = this.equipos.filter(equipo => 
      equipo.nombre.toLowerCase().includes(this.textoBusqueda)
    );
  }

  refrescarEquipos(event: any) {
    this.cargarEquipos();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  obtenerEquiposPorTipo(tipo: string): Equipo[] {
    return this.equipos.filter(equipo => equipo.tipoFutbol === tipo);
  }

  obtenerJugadoresDelEquipo(equipoId: number): Jugador[] {
    return this.jugadores.filter(jugador => jugador.equipoId === equipoId);
  }

  verEquipo(equipo: Equipo) {
    console.log('Ver equipo:', equipo);
    // Implementar navegación a detalles del equipo
  }

  editarEquipo(equipo: Equipo) {
    this.router.navigate(['/equipo-form', equipo.id]);
  }

  eliminarEquipo(equipo: Equipo) {
    console.log('Eliminar equipo:', equipo);
    // Implementar confirmación y eliminación
  }

  agregarEquipo() {
    this.router.navigate(['/equipo-form/0']);
  }

}
