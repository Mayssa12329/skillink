import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * GARDIEN DE ROUTE PRESTATAIRE (PRESTATAIRE GUARD)
 * Ce fichier sert à protéger les routes réservées aux prestataires de services.
 * Il s'assure que seuls les professionnels peuvent accéder à leur tableau de bord et gestion d'offres.
 */
@Injectable({ providedIn: 'root' })
export class PrestataireGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  /**
   * Méthode qui décide si l'utilisateur peut accéder aux pages "Prestataire".
   */
  canActivate(): boolean {
    // 1. Si l'utilisateur est bien un prestataire, on le laisse passer
    if (this.authService.isPrestataire()) {
      return true;
    }

    // 2. Si c'est un client, on le redirige vers l'explorateur de services
    if (this.authService.isClient()) {
      this.router.navigate(['/explorer']);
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

