import { Component, OnInit } from '@angular/core';
import { AdminService, User } from '../services/admin.service';

/**
 * COMPOSANT GESTION DES RÔLES
 * Ce composant permet aux administrateurs de changer les rôles des utilisateurs
 * (ex: promouvoir un client en prestataire ou rétrograder un prestataire en client).
 */
@Component({
  selector: 'app-admin-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class AdminRolesComponent implements OnInit {

  users:    User[] = [];      // Liste des utilisateurs chargés
  loading   = true;           // Indicateur de chargement
  error     = '';             // Message d'erreur
  success   = '';             // Message de succès (ex: promotion réussie)
  search    = '';             // Terme de recherche pour filtrer les utilisateurs
  updating: Set<any> = new Set(); // Contient les IDs des utilisateurs en cours de modification

  // --- Modal de confirmation ---
  showConfirm    = false;
  confirmUser:   User | null = null;
  confirmAction: 'promouvoir' | 'retrograder' | null = null;

  constructor(private adminService: AdminService) {}

  // Au démarrage, on charge les utilisateurs
  ngOnInit(): void { this.load(); }

  /**
   * Charge tous les utilisateurs depuis l'API et filtre les administrateurs
   */
  load(): void {
    this.loading = true;
    this.error   = '';
    this.adminService.getUsers().subscribe({
      next: (users) => {
        // On n'affiche pas les admins pour éviter qu'ils se modifient eux-mêmes
        this.users   = users.filter(u => u.role !== 'admin');
        this.loading = false;
      },
      error: () => {
        this.error   = 'Impossible de charger les utilisateurs.';
        this.loading = false;
      }
    });
  }

  /**
   * Filtre la liste des utilisateurs en fonction de la recherche (nom, prénom ou email)
   */
  filtered(): User[] {
    const q = this.search.toLowerCase();
    return this.users.filter(u =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q)
    );
  }

  /**
   * Ouvre la fenêtre de confirmation pour un changement de rôle
   */
  openConfirm(user: User, action: 'promouvoir' | 'retrograder'): void {
    this.confirmUser   = user;
    this.confirmAction = action;
    this.showConfirm   = true;
  }

  /**
   * Ferme la fenêtre de confirmation sans rien faire
   */
  closeConfirm(): void {
    this.showConfirm   = false;
    this.confirmUser   = null;
    this.confirmAction = null;
  }

  /**
   * Valide le changement de rôle et met à jour la base de données
   */
  confirmer(): void {
    if (!this.confirmUser || !this.confirmAction) return;
    const user   = this.confirmUser;
    const action = this.confirmAction;
    this.closeConfirm();

    // Définition du nouveau rôle selon l'action choisie
    const newRole = action === 'promouvoir' ? 'prestataire' : 'client';
    this.updating.add(user.id);
    this.success = '';
    this.error   = '';

    // Appel au service Admin pour modifier le rôle sur le serveur
    this.adminService.updateUserRole(user.id, newRole).subscribe({
      next: () => {
        // Mise à jour locale du tableau pour refléter le changement immédiatement
        const idx = this.users.findIndex(u => u.id === user.id);
        if (idx !== -1) this.users[idx] = { ...this.users[idx], role: newRole };
        
        this.updating.delete(user.id);
        this.success = action === 'promouvoir'
          ? `${user.prenom} ${user.nom} est maintenant prestataire.`
          : `${user.prenom} ${user.nom} est maintenant client.`;
        
        // On efface le message de succès après 4 secondes
        setTimeout(() => this.success = '', 4000);
      },
      error: () => {
        this.error = 'Erreur lors de la mise à jour du rôle.';
        this.updating.delete(user.id);
      }
    });
  }

  /**
   * Récupère les initiales de l'utilisateur pour l'avatar (ex: John Doe -> JD)
   */
  getInitials(u: User): string {
    return (u.prenom?.charAt(0) || '') + (u.nom?.charAt(0) || '');
  }

  /**
   * Vérifie si un utilisateur est en cours de mise à jour (pour afficher un spinner)
   */
  isUpdating(id: any): boolean { return this.updating.has(id); }
}