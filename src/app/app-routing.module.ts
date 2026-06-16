import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { ExplorerComponent } from './pages/explorer/explorer.component';
import { ServiceDetailComponent } from './pages/service-detail/service-detail.component';
import { MesServicesComponent } from './pages/mes-services/mes-services.component';
import { ServiceFormComponent } from './pages/service-form/service-form.component';
import { ReservationsComponent } from './pages/reservations/reservations.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProfilComponent } from './pages/profil/profil.component';
import { MessagesComponent } from './pages/messages/messages.component';
import { ProviderBookingsComponent } from './pages/provider-bookings/provider-bookings.component';
import { MesAvisComponent } from './pages/mes-avis/mes-avis.component';
import { AuthGuard } from './core/guards/auth.guard';
import { AdminGuard } from './core/guards/admin.guard';
import { PrestataireGuard } from './core/guards/prestataire.guard';
import { ClientGuard } from './core/guards/client.guard';

/**
 * MODULE DE ROUTAGE
 * Ce fichier définit toutes les pages de l'application et leurs adresses (URL).
 * Il gère aussi qui a le droit d'accéder à quelle page grâce aux "Guards".
 */
const routes: Routes = [
  { path: '', component: HomeComponent }, // Page d'accueil
  { path: 'login', component: LoginComponent }, // Page de connexion
  { path: 'register', component: RegisterComponent }, // Page d'inscription
  
  // Page d'exploration des services (réservé aux clients connectés)
  { path: 'explorer', component: ExplorerComponent, canActivate: [AuthGuard, ClientGuard] },
  
  // Détail d'un service spécifique
  { path: 'service/:id', component: ServiceDetailComponent },
  
  // Gestion des services pour les PRESTATAIRES
  { path: 'mes-services', component: MesServicesComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'mes-services/nouveau', component: ServiceFormComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'mes-services/modifier/:id', component: ServiceFormComponent, canActivate: [AuthGuard, PrestataireGuard] },
  
  // Réservations et avis pour les CLIENTS
  { path: 'reservations', component: ReservationsComponent, canActivate: [AuthGuard, ClientGuard] },
  { path: 'mes-avis', component: MesAvisComponent, canActivate: [AuthGuard, ClientGuard] },
  
  // Gestion des réservations pour les PRESTATAIRES
  { path: 'gestion-reservations', component: ProviderBookingsComponent, canActivate: [AuthGuard, PrestataireGuard] },
  
  // Pages communes accessibles une fois connecté
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'profil', component: ProfilComponent, canActivate: [AuthGuard] },
  { path: 'messages', component: MessagesComponent, canActivate: [AuthGuard] },
  
  // MODULE ADMIN : Chargé en "Lazy Loading" (seulement si on y accède)
  { 
    path: 'admin', 
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule), 
    canActivate: [AuthGuard, AdminGuard] 
  },
  
  // Redirection par défaut si l'URL ne correspond à rien
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }