import { Component, OnInit } from '@angular/core';
import { AdminService, User } from '../services/admin.service';

/**
 * COMPOSANT GESTION DES UTILISATEURS (ADMIN)
 * Permet aux administrateurs de voir la liste des clients et des prestataires.
 * Inclut des fonctionnalités de recherche et de pagination.
 */
@Component({
  selector: 'app-admin-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class AdminUsersComponent implements OnInit {

  clients:      User[] = []; // Liste de tous les clients
  prestataires: User[] = []; // Liste de tous les prestataires
  loading = true;            // État de chargement
  error   = '';              // Message d'erreur

  // Variables pour la recherche
  searchClient      = '';
  searchPrestataire = '';

  // Paramètres de pagination pour les prestataires
  pagePrestataire    = 0;
  pageSizePrestataire = 6;

  // Paramètres de pagination pour les clients
  pageClient    = 0;
  pageSizeClient = 6;

  constructor(private adminService: AdminService) {}

  /**
   * Au démarrage, on récupère tous les utilisateurs depuis l'API
   * et on les sépare en deux listes : clients et prestataires.
   */
  ngOnInit(): void {
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.clients      = users.filter(u => u.role === 'client');
        this.prestataires = users.filter(u => u.role === 'prestataire');
        this.loading = false;
      },
      error: () => {
        this.error   = 'Impossible de charger les utilisateurs.';
        this.loading = false;
      }
    });
  }

  // Affiche les initiales si l'avatar est manquant
  getInitials(u: User): string {
    return (u.prenom?.charAt(0) || '') + (u.nom?.charAt(0) || '');
  }

  /**
   * Filtre la liste des clients selon la recherche (nom, email)
   */
  filteredClients(): User[] {
    const q = this.searchClient.toLowerCase();
    return this.clients.filter(u =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q)
    );
  }

  /**
   * Filtre la liste des prestataires selon la recherche
   */
  filteredPrestataires(): User[] {
    const q = this.searchPrestataire.toLowerCase();
    return this.prestataires.filter(u =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q)
    );
  }

  // --- GESTION DE LA PAGINATION ---

  pagedPrestataires(): User[] {
    const start = this.pagePrestataire * this.pageSizePrestataire;
    return this.filteredPrestataires().slice(start, start + this.pageSizePrestataire);
  }

  totalPagesPrestataire(): number {
    return Math.ceil(this.filteredPrestataires().length / this.pageSizePrestataire);
  }

  pagedClients(): User[] {
    const start = this.pageClient * this.pageSizeClient;
    return this.filteredClients().slice(start, start + this.pageSizeClient);
  }

  totalPagesClient(): number {
    return Math.ceil(this.filteredClients().length / this.pageSizeClient);
  }

  // Fonctions pour changer de page (Suivant/Précédent)
  prevPagePrestataire(): void { if (this.pagePrestataire > 0) this.pagePrestataire--; }
  nextPagePrestataire(): void { if (this.pagePrestataire < this.totalPagesPrestataire() - 1) this.pagePrestataire++; }
  prevPageClient(): void      { if (this.pageClient > 0) this.pageClient--; }
  nextPageClient(): void      { if (this.pageClient < this.totalPagesClient() - 1) this.pageClient++; }

  // Réinitialise la page à 0 quand on tape une recherche
  onSearchPrestataire(): void { this.pagePrestataire = 0; }
  onSearchClient(): void      { this.pageClient = 0; }
}