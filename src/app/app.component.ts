import { Component } from '@angular/core';
import { Router } from '@angular/router';

/**
 * COMPOSANT RACINE (APP COMPONENT)
 * C'est le composant principal qui contient toute l'application.
 * Il gère notamment l'affichage global du layout (Navbar/Footer).
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  // Routes sur lesquelles on ne veut pas afficher la barre de navigation (ex: Connexion)
  private hideLayoutRoutes = ['/login', '/register'];

  constructor(private router: Router) {}

  /**
   * Vérifie si le layout standard (Navbar/Footer) doit être affiché
   * @returns true si on n'est pas sur une page d'authentification
   */
  showLayout(): boolean {
    return !this.hideLayoutRoutes.includes(this.router.url);
  }
}