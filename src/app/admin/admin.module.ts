import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { AdminRoutingModule } from './admin-routing.module';
import { NgChartsModule } from 'ng2-charts';
import { DecimalPipe } from '@angular/common';

import { AdminCategoriesComponent } from './categories/admin-categories.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/admin.component';
import { AdminGuard } from '../core/guards/admin.guard';
import { AdminUsersComponent } from './users/users.component';
import { AdminRolesComponent } from './roles/roles.component';

/**
 * MODULE D'ADMINISTRATION
 * Ce module regroupe toutes les fonctionnalités réservées aux administrateurs.
 * Il utilise le chargement différé (lazy loading) pour optimiser les performances.
 */
@NgModule({
  declarations: [
    AdminCategoriesComponent, // Gestion des catégories de services
    AdminLayoutComponent,     // Structure de base (sidebar/navbar admin)
    AdminDashboardComponent,  // Tableau de bord avec graphiques
    AdminUsersComponent,      // Liste des utilisateurs (clients/prestataires)
    AdminRolesComponent       // Gestion des changements de rôles
  ],
  imports: [
    CommonModule,
    RouterModule,
    AdminRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,             // Import des composants partagés
    NgChartsModule            // Module pour l'affichage des graphiques (Chart.js)
  ],
  providers: [AdminGuard, DecimalPipe]
})
export class AdminModule {}