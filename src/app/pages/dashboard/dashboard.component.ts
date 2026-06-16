import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ReviewService } from '../../core/services/review.service';
import { AuthService } from '../../core/services/auth.service';
import { BookingService } from '../../core/services/booking.service';
import { Review } from '../../core/models/Review.model';

/**
 * COMPOSANT TABLEAU DE BORD (DASHBOARD)
 * C'est la page principale pour les prestataires de services.
 * Elle affiche des statistiques dynamiques, des graphiques de revenus
 * et les notifications récentes.
 */
@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: any = null; // Utilisateur connecté
  today = new Date();
  myReviews: Review[] = []; // Avis reçus par le prestataire

  // Statistiques globales affichées dans les compteurs
  stats = { revenue: 0, reservations: 0, rating: 0 };
  
  notifications: any[] = []; // Liste des notifications récentes
  ratings: any[] = [];       // Répartition des notes (5*, 4*, etc.)

  // Données pour les graphiques (Chart.js)
  lineChartData: any = {};
  lineChartOptions: any = {};
  pieChartData: any = {};
  pieChartOptions: any = {};
  donutChartData: any = {};
  donutChartOptions: any = {};

  constructor(
    private http: HttpClient,
    private reviewService: ReviewService,
    private authService: AuthService,
    private bookingService: BookingService
  ) {}

  // Au démarrage, on récupère les infos de l'utilisateur et on charge ses données
  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.id) {
        this.loadMyReviews(user.id);   // Charge les avis
        this.loadDynamicStats(user.id); // Calcule les revenus et prépare les graphiques
        this.loadNotifications(user.id); // Charge les notifications
      }
    });

    // Écouter les changements de statut de réservation pour mise à jour en temps réel
    this.bookingService.bookingStatusChanged$.subscribe(() => {
      if (this.currentUser && this.currentUser.id) {
        this.loadDynamicStats(this.currentUser.id);
        this.loadNotifications(this.currentUser.id);
      }
    });
  }

  /**
   * Calcule les statistiques de revenus et de réservations à partir de la base de données
   */
  loadDynamicStats(prestataireId: any): void {
    const currentMonth = new Date().getMonth();
    const currentYear  = new Date().getFullYear();

    this.http.get<any[]>('http://localhost:3000/bookings').subscribe({
      next: (bookings: any[]) => {
        // Filtrer les réservations du prestataire connecté
        const myBookings = bookings.filter(b =>
          String(b.prestataireId) === String(prestataireId)
        );

        // Réservations du mois en cours
        const monthBookings = myBookings.filter(b => {
          const d = new Date(b.date);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });

        // Revenus du mois (somme des totaux des réservations confirmées)
        const revenue = monthBookings
          .filter(b => b.status === 'Confirmé')
          .reduce((sum, b) => sum + (b.total || 0), 0);

        this.stats = {
          ...this.stats,
          reservations: monthBookings.length,
          revenue: revenue
        };

        // --- PRÉPARATION DU GRAPHIQUE LINÉAIRE (Revenus mensuels) ---
        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun',
                            'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
        const revenueByMonth = Array(12).fill(0);
        myBookings
          .filter(b => b.status === 'Confirmé')
          .forEach(b => {
            const d = new Date(b.date);
            if (d.getFullYear() === currentYear) {
              revenueByMonth[d.getMonth()] += b.total || 0;
            }
          });

        this.lineChartData = {
          labels: monthNames,
          datasets: [{
            label: 'Revenus (DT)',
            data: revenueByMonth,
            borderColor: '#2563EB',
            backgroundColor: 'rgba(37,99,235,0.1)',
            tension: 0.4,
            fill: true
          }]
        };
        this.lineChartOptions = {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        };

        // --- PRÉPARATION DU GRAPHIQUE EN CAMEMBERT (Statuts des réservations) ---
        const confirmed = myBookings.filter(b => b.status === 'Confirmé').length;
        const pending   = myBookings.filter(b => b.status === 'En attente').length;
        const cancelled = myBookings.filter(b => b.status === 'Annulé').length;

        this.pieChartData = {
          labels: ['Confirmées', 'En attente', 'Annulées'],
          datasets: [{
            data: [confirmed, pending, cancelled],
            backgroundColor: ['#22C55E', '#F59E0B', '#EF4444']
          }]
        };
        this.pieChartOptions = {
          responsive: true,
          plugins: { legend: { position: 'bottom' } }
        };

        // --- PRÉPARATION DU GRAPHIQUE EN DONUT (Fidélisation clients) ---
        const uniqueClients  = new Set(myBookings.map(b => b.clientId)).size;
        const returningCount = myBookings.length - uniqueClients;
        this.donutChartData = {
          labels: ['Nouveaux clients', 'Clients fidèles'],
          datasets: [{
            data: [uniqueClients, returningCount > 0 ? returningCount : 0],
            backgroundColor: ['#2563EB', '#93C5FD']
          }]
        };
        this.donutChartOptions = {
          responsive: true,
          plugins: { legend: { position: 'bottom' } }
        };
      },
      error: (err: any) => console.error('Erreur lors du chargement des réservations', err)
    });
  }

  /**
   * Récupère les notifications système pour l'utilisateur
   */
  loadNotifications(userId: any): void {
    this.http.get<any[]>(`http://localhost:3000/notifications?userId=${userId}`).subscribe({
      next: (notifs: any[]) => {
        this.notifications = notifs;
      },
      error: (err: any) => console.error('Erreur lors du chargement des notifications', err)
    });
  }

  /**
   * Récupère tous les avis postés pour ce prestataire
   */
  loadMyReviews(prestataireId: any): void {
    this.http.get<any[]>('http://localhost:3000/reviews').subscribe({
      next: (allReviews: Review[]) => {
        this.myReviews = allReviews.filter(r =>
          String(r.prestataireId) === String(prestataireId)
        );
        this.computeStats(); // Calcule la moyenne et la répartition
      },
      error: (err: any) => {
        console.error('Erreur lors du chargement des avis', err);
        this.myReviews = [];
      }
    });
  }

  /**
   * Calcule la note moyenne et prépare les barres de progression des notes
   */
  computeStats(): void {
    const count = this.myReviews.length;
    const rating = count > 0
      ? Math.round(this.myReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / count * 10) / 10
      : 0;

    this.stats = { ...this.stats, rating };

    const countMap: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    this.myReviews.forEach(r => {
      const star = Math.round(r.rating);
      if (countMap[star] !== undefined) countMap[star]++;
    });

    this.ratings = [5, 4, 3, 2, 1].map(star => ({
      stars: star,
      count: countMap[star],
      width: count > 0 ? Math.round((countMap[star] / count) * 100) : 0
    }));
  }

  // --- MÉTHODES UTILITAIRES ---

  getAverageRating(): number {
    if (!this.myReviews.length) return 0;
    const total = this.myReviews.reduce((sum, r) => sum + (r.rating || 0), 0);
    return Math.round((total / this.myReviews.length) * 10) / 10;
  }

  getReviewCount(): number {
    return this.myReviews.length;
  }

  getCategoryIcon(categoryName: string): string {
    const icons: { [key: string]: string } = {
      'Réparation':        'fa-solid fa-screwdriver-wrench',
      'Cours':             'fa-solid fa-graduation-cap',
      'Cuisine':           'fa-solid fa-utensils',
      'Jardinage':         'fa-solid fa-seedling',
      'Bien-être':         'fa-solid fa-spa',
      'Nettoyage':         'fa-solid fa-broom',
      'Informatique':      'fa-solid fa-laptop-code',
      'Coiffure':          'fa-solid fa-scissors',
      'Transport':         'fa-solid fa-car',
      'Événementiel':      'fa-solid fa-champagne-glasses',
      'Déménagement':      'fa-solid fa-truck-moving',
      'Photographie':      'fa-solid fa-camera',
      'Santé':             'fa-solid fa-heart-pulse',
      'Bricolage':         'fa-solid fa-hammer',
      'Musique':           'fa-solid fa-music',
      'dressage de chien': 'fa-solid fa-dog',
    };
    return icons[categoryName] ?? 'fa-solid fa-tag';
  }
}

