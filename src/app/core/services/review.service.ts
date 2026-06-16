// src/app/features/reviews/services/review.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';

// Correspond exactement au schéma db.json existant
export interface Review {
  id?: string;
  prestataireId: string;
  clientId: string;
  rating: number;
  comment: string;
  date: string;
  clientName?: string;
  prestataireNom?: string;
  serviceName?: string;
}

export interface ReviewEnrichi extends Review {
  client?: { id: string; prenom: string; nom: string; avatar: string | null };
}

export interface ReviewStats {
  reviews: ReviewEnrichi[];
  moyenne: number | null;
  total: number;
  distribution: { star: number; count: number }[];
}

/**
 * SERVICE DE GESTION DES AVIS (REVIEWS)
 * Ce service permet de récupérer, calculer et poster des avis/commentaires
 * sur les prestations fournies par les prestataires.
 */
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private api = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  /**
   * Récupère tous les avis reçus par un prestataire spécifique
   * Calcule également les statistiques (moyenne, distribution des étoiles)
   */
  getReviewsPrestataire(prestataireId: string): Observable<ReviewStats> {
    return forkJoin({
      reviews: this.http.get<Review[]>(`${this.api}/reviews?prestataireId=${prestataireId}`),
      users:   this.http.get<any[]>(`${this.api}/users`)
    }).pipe(
      map(({ reviews, users }) => {
        // Enrichissement des avis avec les données de l'utilisateur (client) qui a posté
        const enrichis: ReviewEnrichi[] = reviews
          .map(r => ({
            ...r,
            client: users.find(u => String(u.id) === String(r.clientId))
          }))
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        // Calcul de la note moyenne globale du prestataire
        const moyenne = reviews.length
          ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length * 10) / 10
          : null;

        // Calcul de la répartition des notes (combien de 5*, 4*, etc.)
        const distribution = [5, 4, 3, 2, 1].map(star => ({
          star,
          count: reviews.filter(r => r.rating === star).length
        }));

        return { reviews: enrichis, moyenne, total: reviews.length, distribution };
      })
    );
  }

  /**
   * Récupère tous les avis rédigés par un client donné
   */
  getReviewsClient(clientId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.api}/reviews?clientId=${clientId}`);
  }

  /**
   * Récupère l'intégralité des avis (utile pour les statistiques globales)
   */
  getAllReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.api}/reviews`);
  }

  /**
   * Publie un nouvel avis
   */
  submitReview(payload: Omit<Review, 'id' | 'date'>): Observable<Review> {
    const review: Review = {
      ...payload,
      date: new Date().toISOString()
    };
    return this.http.post<Review>(`${this.api}/reviews`, review);
  }

  /**
   * Supprime un avis existant
   */
  deleteReview(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/reviews/${id}`);
  }

  /**
   * Utilitaire pour calculer manuellement la moyenne d'un lot d'avis
   */
  calcMoyenne(reviews: Review[]): number {
    if (!reviews.length) return 0;
    return Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length * 10) / 10;
  }
}