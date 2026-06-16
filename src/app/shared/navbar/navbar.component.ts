import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { User } from '../../core/models/user.model';

/**
 * COMPOSANT NAVBAR (Barre de navigation)
 * C'est le composant qui reste en haut de chaque page.
 * Il affiche les menus dynamiquement selon si l'utilisateur est connecté ou non.
 */
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  currentUser: User | null = null; // Utilisateur actuel
  toggleMenu: boolean = false;      // Contrôle l'ouverture du menu mobile ou dropdown
  unreadNotifications = 0;          // Nombre de messages non lus

  constructor(
    public authService: AuthService, // Service pour l'authentification
    public router: Router,           // Service pour la navigation
    private messageService: MessageService // Service pour les messages
  ) {
    // On s'abonne aux changements de l'utilisateur.
    // Si quelqu'un se connecte ou se déconnecte, la navbar se met à jour automatiquement.
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.updateUnreadCount();
    });
  }

  ngOnInit(): void {
    // On s'abonne aux notifications de messages
    this.messageService.notifications$.subscribe(() => {
      this.updateUnreadCount();
    });
  }

  /**
   * Met à jour le compteur de messages non lus
   */
  private updateUnreadCount(): void {
    if (this.currentUser) {
      this.messageService.notifications$.subscribe(notifs => {
        // On compte seulement les notifications qui appartiennent à l'utilisateur connecté
        this.unreadNotifications = notifs.filter(n => n.userId === this.currentUser?.id).length;
      });
    }
  }

  // Inverse l'état du menu (ouvert/fermé)
  toggleDropdown(): void {
    this.toggleMenu = !this.toggleMenu;
  }

  /**
   * Déconnexion de l'utilisateur
   */
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']); // Retour à l'accueil
  }

  /**
   * Récupère les initiales de l'utilisateur (ex: "JD" pour Jean Dupont)
   */
  getInitials(user: User): string {
    return (user.prenom?.charAt(0) || '') + (user.nom?.charAt(0) || '');
  }
}