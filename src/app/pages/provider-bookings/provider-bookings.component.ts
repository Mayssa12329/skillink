import { Component, OnInit } from '@angular/core';
import { BookingService } from '../../core/services/booking.service';
import { Booking } from '../../core/models/booking.model';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

/**
 * COMPOSANT RÉSERVATIONS REÇUES (POUR LES PRESTATAIRES)
 * Permet aux prestataires de voir toutes les demandes de réservation de leurs clients.
 * Ils peuvent accepter (Confirmer) ou refuser (Annuler) une demande.
 */
@Component({
  selector: 'app-provider-bookings',
  templateUrl: './provider-bookings.component.html',
  styleUrls: ['./provider-bookings.component.scss']
})
export class ProviderBookingsComponent implements OnInit {
  currentUser: User | null = null;
  bookings: Booking[] = [];         // Toutes les réservations du prestataire
  filteredBookings: Booking[] = []; // Réservations après filtrage par statut
  loading = false;                  // État de chargement
  
  // --- GESTION DE LA PAGINATION ---
  currentPage = 0; 
  itemsPerPage = 10;
  pageSizeOptions = [5, 10, 25, 100];
  totalPages = 1;
  paginatedBookings: Booking[] = [];

  // --- FILTRES ---
  statusFilter: string = 'Tous'; // Filtre de statut actuel

  // Compteur dynamique des demandes en attente de réponse
  get pendingBookingsCount(): number {
    return this.bookings.filter(b => b.status === 'En attente').length;
  }

  constructor(
    private bookingService: BookingService,
    private authService: AuthService
  ) {}

  /**
   * Initialisation : récupère l'utilisateur connecté et charge ses réservations
   */
  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadBookings();
  }

  /**
   * Charge les réservations du prestataire depuis l'API
   */
  loadBookings(): void {
    this.loading = true;
    this.bookingService.getForProvider().subscribe({
      next: (data: Booking[]) => {
        // Tri par date décroissante (les plus récentes en haut)
        this.bookings = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  /**
   * Filtre la liste des réservations selon le statut choisi
   */
  applyFilters(): void {
    if (this.statusFilter === 'Tous') {
      this.filteredBookings = this.bookings;
    } else {
      this.filteredBookings = this.bookings.filter(b => b.status === this.statusFilter);
    }
    
    this.currentPage = 0; // Retour à la première page après un filtrage
    this.calculatePagination();
  }

  /**
   * Calcule le nombre total de pages pour la pagination
   */
  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredBookings.length / this.itemsPerPage);
    if (this.totalPages === 0) this.totalPages = 1;
    this.updatePaginatedList();
  }

  /**
   * Met à jour la portion de la liste affichée sur la page actuelle
   */
  updatePaginatedList(): void {
    const startIndex = this.currentPage * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedBookings = this.filteredBookings.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedList();
    }
  }

  /**
   * Change le nombre d'éléments affichés par page
   */
  onPageSizeChange(event: Event): void {
    const newSize = Number((event.target as HTMLSelectElement).value);
    this.itemsPerPage = newSize;
    this.currentPage = 0; 
    this.calculatePagination();
  }

  /**
   * Met à jour le statut d'une réservation (Confirmer / Annuler)
   */
  updateStatus(id: number, status: 'Confirmé' | 'Annulé' | 'En attente'): void {
    this.bookingService.update(id, { status: status as any }).subscribe(() => {
      // Mise à jour locale immédiate pour éviter un rechargement complet
      const index = this.bookings.findIndex(b => Number(b.id) === Number(id));
      if (index !== -1) {
        this.bookings[index].status = status as any;
        this.applyFilters();
        
        // Émettre un événement pour notifier le dashboard de la mise à jour
        this.bookingService.notifyBookingStatusChange();
      }
    });
  }

  /**
   * Retourne la classe CSS correspondante au statut pour l'affichage des badges
   */
  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Confirmé':  return 'badge-success';
      case 'Annulé':    return 'badge-danger';
      case 'En attente': return 'badge-warning';
      case 'Terminé':   return 'badge-info';
      default:          return '';
    }
  }

  /**
   * Retourne l'icône Font Awesome correspondant à la catégorie du service
   */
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


