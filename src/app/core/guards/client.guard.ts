import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * GARDIEN DE ROUTE CLIENT (CLIENT GUARD)
 * Ce fichier sert à protéger les routes réservées exclusivement aux clients.
 * Il redirige les prestataires ou les admins vers leurs espaces respectifs.
 */
@Injectable({ providedIn: 'root' })
export class ClientGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  /**
   * Méthode qui décide si l'utilisateur peut accéder aux pages "Client" (ex: recherche, réservation).
   */
  canActivate(): boolean {
    // 1. Si l'utilisateur est bien un client, on le laisse passer
    if (this.authService.isClient()) {
      return true;
    }
    
    // 2. Si c'est un prestataire, on le redirige vers son tableau de bord
    if (this.authService.isPrestataire()) {
      this.router.navigate(['/dashboard']);
      return false;
    }

    // 3. Si c'est un admin, on le redirige vers le panel administration
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
      return false;
    }

    // 4. Par défaut (non connecté), on retourne à l'accueil
    this.router.navigate(['/']);
    return false;
  }
}
