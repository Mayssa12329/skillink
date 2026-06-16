import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * GARDIEN DE ROUTE ADMIN
 * Ce fichier protège les pages réservées exclusivement aux administrateurs.
 * Il vérifie que l'utilisateur connecté a bien le rôle 'admin'.
 */
@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  /**
   * Autorise ou refuse l'accès à la route demandée
   */
  canActivate(): boolean {
    const user = this.auth.getCurrentUser(); // On récupère l'utilisateur actuel
    
    // Si l'utilisateur est admin, on le laisse passer
    if (user && user.role === 'admin') {
      return true;
    }
    
    // Sinon, on le redirige vers l'accueil et on refuse l'accès
    this.router.navigate(['/']);
    return false;
  }
}
