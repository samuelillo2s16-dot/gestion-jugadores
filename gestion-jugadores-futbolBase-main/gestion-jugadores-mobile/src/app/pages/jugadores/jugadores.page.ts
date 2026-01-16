import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, 
  IonFab, IonFabButton, IonSearchbar, IonRefresher, IonRefresherContent, 
  IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSpinner
} from '@ionic/angular/standalone';
import { JugadorService } from '../../core/services/jugador.service';
import { Jugador } from '../../core/models/jugador';

@Component({
  selector: 'app-jugadores',
  templateUrl: './jugadores.page.html',
  styleUrls: ['./jugadores.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, 
    IonFab, IonFabButton, IonSearchbar, IonRefresher, IonRefresherContent, 
    IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSpinner, 
    CommonModule, FormsModule
  ]
})
export class JugadoresPage implements OnInit {

  jugadores: Jugador[] = [];
  jugadoresFiltrados: Jugador[] = [];
  cargando: boolean = false;
  textoBusqueda: string = '';

  constructor(
    private jugadorService: JugadorService,
    private router: Router
  ) { }

  ngOnInit() {
    this.cargarJugadores();
  }

  cargarJugadores() {
    this.cargando = true;
    
    // Datos de ejemplo mientras implementamos la autenticación
    const jugadoresEjemplo: Jugador[] = [
      {
        id: 1,
        nombre: 'Leo',
        apellido: 'Messi',
        posicion: 'DELANTERO',
        equipoId: 1
      },
      {
        id: 2,
        nombre: 'Virgil',
        apellido: 'Van Dijk',
        posicion: 'DEFENSA',
        equipoId: 1
      },
      {
        id: 3,
        nombre: 'Kevin',
        apellido: 'De Bruyne',
        posicion: 'CENTROCAMPISTA',
        equipoId: 1
      },
      {
        id: 4,
        nombre: 'Manuel',
        apellido: 'Neuer',
        posicion: 'PORTERO',
        equipoId: 2
      },
      {
        id: 5,
        nombre: 'Kylian',
        apellido: 'Mbappé',
        posicion: 'DELANTERO',
        equipoId: 2
      },
      {
        id: 6,
        nombre: 'Luka',
        apellido: 'Modrić',
        posicion: 'CENTROCAMPISTA',
        equipoId: 2
      }
    ];

    // Conectar con el servicio real
    this.jugadorService.obtenerJugadoresPorUsuario().subscribe({
      next: (jugadores) => {
        console.log('Jugadores cargados:', jugadores);
        this.jugadores = jugadores;
        this.jugadoresFiltrados = [...jugadores];
        this.cargando = false;
      },
      error: (error) => {
        console.error('❌ Error al cargar jugadores:', error);
        this.cargando = false;
        // Fallback con datos de ejemplo en caso de error
        const jugadoresFallback: Jugador[] = [
          {
            id: 999,
            nombre: '⚠️ ERROR CONEXIÓN',
            apellido: 'Backend no disponible',
            posicion: 'PORTERO',
            equipoId: 1
          },
          {
            id: 998,
            nombre: 'Datos de',
            apellido: 'ejemplo/fallback',
            posicion: 'DEFENSA',
            equipoId: 1
          }
        ];
        this.jugadores = jugadoresFallback;
        this.jugadoresFiltrados = [...jugadoresFallback];
      }
    });
  }

  buscarJugadores(event: any) {
    this.textoBusqueda = event.target.value.toLowerCase();
    this.jugadoresFiltrados = this.jugadores.filter(jugador => 
      jugador.nombre.toLowerCase().includes(this.textoBusqueda) ||
      jugador.apellido.toLowerCase().includes(this.textoBusqueda) ||
      jugador.posicion.toLowerCase().includes(this.textoBusqueda)
    );
  }

  refrescarJugadores(event: any) {
    this.cargarJugadores();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  obtenerJugadoresPorPosicion(posicion: string): Jugador[] {
    return this.jugadores.filter(jugador => jugador.posicion === posicion);
  }

  agregarJugador() {
    this.router.navigate(['/jugador-form/0']);
  }

  editarJugador(jugador: Jugador) {
    this.router.navigate(['/jugador-form', jugador.id]);
  }

}
