import { Component } from '@angular/core';

/**
 * COMPOSANT PIED DE PAGE (FOOTER)
 * Affiche les informations de copyright et les liens utiles en bas de chaque page.
 */
@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  // Récupère automatiquement l'année actuelle pour le copyright
  currentYear = new Date().getFullYear();
}
