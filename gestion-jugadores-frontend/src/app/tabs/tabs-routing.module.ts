import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'jugadores',
        loadChildren: () => import('../pages/jugadores/jugadores.module').then(m => m.JugadoresPageModule)
      },
      {
        path: 'equipos',
        loadChildren: () => import('../pages/equipos/equipos.module').then(m => m.EquiposPageModule)
      },
      {
        path: 'partidos',
        loadChildren: () => import('../pages/partidos/partidos.module').then(m => m.PartidosPageModule)
      },
      {
        path: 'estadisticas',
        loadChildren: () => import('../pages/estadisticas/estadisticas.module').then(m => m.EstadisticasPageModule)
      },
      {
        path: 'perfil',
        loadChildren: () => import('../pages/perfil/perfil.module').then(m => m.PerfilPageModule)
      },
      {
        path: '',
        redirectTo: '/tabs/jugadores',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    redirectTo: '/tabs/jugadores',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule {}