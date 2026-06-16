import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * GARDIEN DE ROUTE ADMIN (ADMIN GUARD)
 * Ce fichier sert à protéger les routes réservées aux administrateurs.
 * Il vérifie si l'utilisateur connecté a bien le rôle 'admin'.
 */
@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  /**
   * Méthode qui décide si l'utilisateur peut accéder à la page d'administration.
   */
  canActivate(): boolean {
    // On vérifie via le service Auth si l'utilisateur est admin
    if (this.authService.isAdmin()) {
      return true; // Accès autorisé
    }
    
    // Si l'utilisateur n'est pas admin, on le redirige vers l'accueil
    this.router.navigate(['/']);
    return false; // Accès refusé
  }
}