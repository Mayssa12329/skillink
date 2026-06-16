import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * COMPOSANT PAGE D'ACCUEIL
 * C'est la première page que l'utilisateur voit s'il n'est pas connecté.
 */
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  constructor(private authService: AuthService, private router: Router) {}

  /**
   * Au chargement, si l'utilisateur est déjà connecté, 
   * on le redirige automatiquement vers sa page correspondante (Dashboard, Admin ou Explorer).
   */
  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      if (this.authService.isPrestataire()) {
        this.router.navigate(['/dashboard']);
      } else if (this.authService.isAdmin()) {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/explorer']);
      }
    }
  }

  // Liste statique des catégories affichées sur l'accueil
  categories = [
    { icon: 'fa-solid fa-kitchen-set', name: 'Cuisine & Pâtisserie', count: 24, prix: '25 DT/h' },
    { icon: 'fa-solid fa-wrench', name: 'Réparation & Bricolage', count: 18, prix: '30 DT/h' },
    { icon: 'fa-solid fa-book', name: 'Cours & Formation', count: 31, prix: '20 DT/h' },
    { icon: 'fa-solid fa-leaf', name: 'Jardinage & Nature', count: 12, prix: '20 DT/h' },
    { icon: 'fa-solid fa-spa', name: 'Bien-être & Santé', count: 9, prix: '40 DT/h' },
    { icon: 'fa-solid fa-palette', name: 'Créativité & Arts', count: 15, prix: '25 DT/h' }
  ];

  // Liste des témoignages clients pour la réputation
  testimonials = [
    { stars: 5, text: '« Fatima nous a préparé un repas tunisien authentique... »', author: 'Mariam B.', location: 'Lafayette, Tunis', avatar: 'MB', bg: '#E1F5EE' },
    { stars: 5, text: '« J\'ai trouvé un plombier à 500m de chez moi en 5 minutes... »', author: 'Ahmed S.', location: 'Menzah 6, Tunis', avatar: 'AS', bg: '#FAEEDA' },
    { stars: 4, text: '« Grâce à Skillink, j\'ai pu monétiser mon savoir-faire en couture... »', author: 'Leila T.', location: 'Ariana', avatar: 'LT', bg: '#FBEAF0' }
  ];
}
