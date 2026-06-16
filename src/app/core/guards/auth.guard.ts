import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * GARDIEN DE ROUTE (AUTH GUARD)
 * Ce fichier sert à protéger les pages qui nécessitent d'être connecté.
 * Si l'utilisateur n'est pas connecté, il est redirigé vers la page de connexion.
 */
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  /**
   * Méthode qui décide si on peut accéder à la route ou non.
   */
  canActivate(): boolean {
    if (this.authService.isLoggedIn()) {
      return true; // Accès autorisé
    }
    // Sinon, redirection vers la page login
    this.router.navigate(['/login']);
    return false; // Accès refusé
  }
}