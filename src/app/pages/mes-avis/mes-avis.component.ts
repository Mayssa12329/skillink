import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

interface Prestataire {
  id: string;
  prenom: string;
  nom: string;
  bio: string;
  avatar: string | null;
  role: string;
  telephone: string;
}

interface Review {
  id?: string;
  prestataireId: string;
  clientId: string | number;
  rating: number;
  comment: string;
  date: string;
  clientName?: string;
  prestataireNom?: string;
  serviceName?: string;
  providerName?: string;
}

/**
 * COMPOSANT GESTION DES AVIS
 * Ce composant permet aux clients de voir les prestataires, de soumettre des avis
 * et de consulter l'historique de leurs propres avis.
 * Pour les prestataires, il permet de voir les avis reçus.
 */
@Component({
  selector: 'app-mes-avis',
  templateUrl: './mes-avis.component.html',
  styleUrls: ['./mes-avis.component.scss']
})
export class MesAvisComponent implements OnInit {
  currentUser: User | null = null; // Utilisateur actuellement connecté
  prestataires: Prestataire[] = []; // Liste de tous les prestataires disponibles
  reviews: Review[] = [];          // Tous les avis de la base de données
  myReviews: Review[] = [];        // Avis spécifiques à l'utilisateur (soumis ou reçus)
  loading = true;                  // Indicateur de chargement

  // Paramètres de pagination pour la liste des prestataires
  pageSize    = 6;
  currentPage = 0;
  totalPages  = 0;

  // États locaux pour la saisie de nouveaux avis
  userRatings:  { [key: string]: number } = {};  // Note sélectionnée par prestataire
  userComments: { [key: string]: string } = {};  // Commentaire écrit par prestataire
  hoveredStar:  { [key: string]: number } = {};  // Étoile survolée (effet visuel)
  submitted:    { [key: string]: boolean } = {}; // Marque les avis envoyés avec succès

  activeTab: 'prestataires' | 'mes-avis' = 'prestataires'; // Onglet actif

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Abonnement pour suivre l'état de l'utilisateur
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  // Initialisation : chargement des données
  ngOnInit(): void {
    this.loadPrestataires();
    this.loadReviews();
  }

  /**
   * Récupère la liste des prestataires depuis le serveur
   */
  loadPrestataires(): void {
    this.http.get<any[]>('http://localhost:3000/users').subscribe({
      next: (users) => {
        this.prestataires = users.filter(u => u.role === 'prestataire');
        this.totalPages   = Math.ceil(this.prestataires.length / this.pageSize);
        this.loading      = false;
      },
      error: () => { this.loading = false; }
    });
  }

  /**
   * Récupère tous les avis et filtre ceux qui concernent l'utilisateur connecté
   */
  loadReviews(): void {
    this.http.get<Review[]>('http://localhost:3000/reviews').subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        if (this.currentUser) {
          // Si prestataire: voit les avis qu'on lui a laissés
          if (this.currentUser.role === 'prestataire') {
            this.myReviews = reviews.filter(
              r => String(r.prestataireId) === String(this.currentUser!.id)
            );
          }
          // Si client: voit les avis qu'il a lui-même écrits
          else if (this.currentUser.role === 'client') {
            this.myReviews = reviews.filter(
              r => String(r.clientId) === String(this.currentUser!.id)
            );
          }
        }
      },
      error: () => {
        this.reviews   = [];
        this.myReviews = [];
      }
    });
  }

  // --- GESTION DE LA PAGINATION ---
  get paginatedPrestataires(): Prestataire[] {
    const start = this.currentPage * this.pageSize;
    return this.prestataires.slice(start, start + this.pageSize);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) this.currentPage++;
  }

  prevPage(): void {
    if (this.currentPage > 0) this.currentPage--;
  }

  // --- GESTION DU SYSTÈME DE NOTES (ÉTOILES) ---

  // Fixe la note définitive au clic
  setRating(prestataireId: string, rating: number): void {
    this.userRatings[prestataireId] = rating;
  }

  // Gère l'effet visuel au survol de la souris
  setHover(prestataireId: string, star: number): void {
    this.hoveredStar[prestataireId] = star;
  }

  // Nettoie le survol quand la souris quitte
  clearHover(prestataireId: string): void {
    this.hoveredStar[prestataireId] = 0;
  }

  // Détermine si une étoile doit être "allumée" (pleine) ou non
  isStarActive(prestataireId: string, star: number): boolean {
    const hovered = this.hoveredStar[prestataireId] || 0;
    const rated   = this.userRatings[prestataireId]  || 0;
    return star <= (hovered || rated);
  }

  // Utilitaires pour générer des tableaux d'étoiles (pour le HTML)
  getStarArray(rating: number): number[] {
    return Array(Math.round(rating)).fill(0).map((_, i) => i + 1);
  }

  getEmptyStarArray(rating: number): number[] {
    return Array(5 - Math.round(rating)).fill(0).map((_, i) => i + 1);
  }

  /**
   * Vérifie si le client a déjà laissé un avis à ce prestataire
   */
  hasAlreadyReviewed(prestataireId: string): boolean {
    if (!this.currentUser) return false;
    return this.reviews.some(
      r => String(r.prestataireId) === String(prestataireId) &&
           String(r.clientId)      === String(this.currentUser!.id)
    );
  }

  /**
   * Calcule la note moyenne globale d'un prestataire
   */
  getAverageRating(prestataireId: string): number {
    const rev = this.reviews.filter(r => String(r.prestataireId) === String(prestataireId));
    if (!rev.length) return 0;
    return Math.round((rev.reduce((a, r) => a + r.rating, 0) / rev.length) * 10) / 10;
  }

  /**
   * Compte le nombre total d'avis pour un prestataire
   */
  getReviewCount(prestataireId: string): number {
    return this.reviews.filter(r => String(r.prestataireId) === String(prestataireId)).length;
  }

  // Récupère les initiales pour l'avatar
  getInitials(p: Prestataire): string {
    return (p.prenom?.charAt(0) || '') + (p.nom?.charAt(0) || '');
  }

  /**
   * Envoie l'avis au serveur (POST)
   */
  submitReview(prestataireId: string, prestataireName: string): void {
    const rating  = this.userRatings[prestataireId];
    const comment = this.userComments[prestataireId] || '';

    // Vérifications avant envoi
    if (!rating) { alert('Veuillez sélectionner une note'); return; }
    if (!this.currentUser) { alert('Vous devez être connecté'); return; }

    const review: Review = {
      prestataireId,
      clientId:       String(this.currentUser.id ?? ''),
      rating,
      comment,
      date:           new Date().toISOString(),
      clientName:     `${this.currentUser.prenom} ${this.currentUser.nom}`,
      prestataireNom: prestataireName
    };

    this.http.post('http://localhost:3000/reviews', review).subscribe({
      next: () => {
        this.submitted[prestataireId]    = true; // Affiche un message de succès
        this.userRatings[prestataireId]  = 0;    // Réinitialise la note
        this.userComments[prestataireId] = '';   // Réinitialise le texte
        this.loadReviews();                      // Recharge la liste des avis
      },
      error: () => alert('Erreur lors de la soumission de l\'avis')
    });
  }

  /**
   * Supprime un avis de la base de données (uniquement si c'est le nôtre)
   */
  deleteReview(id: string | undefined): void {
    if (!id) return;
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) return;
    
    this.http.delete(`http://localhost:3000/reviews/${id}`).subscribe({
      next: () => {
        // Mise à jour locale immédiate pour éviter de recharger toute la page
        this.myReviews = this.myReviews.filter(r => r.id !== id);
        this.reviews   = this.reviews.filter(r => r.id !== id);
      }
    });
  }
}