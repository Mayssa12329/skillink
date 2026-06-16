import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { Booking } from '../../core/models/booking.model';
import { switchMap, map } from 'rxjs';

/**
 * COMPOSANT GESTION DES RÉSERVATIONS
 * Ce composant permet aux clients de voir et gérer leurs réservations (annulation, modification).
 * Il permet également aux prestataires de voir les réservations reçues pour leurs services.
 */
@Component({
  selector: 'app-reservations',
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.component.scss']
})
export class ReservationsComponent implements OnInit {
  reservations: Booking[] = []; // Liste des réservations (filtrées selon le rôle)
  loading = true;               // État de chargement

  // --- PARAMÈTRES DE PAGINATION ---
  currentPage      = 0;
  pageSize         = 10;
  pageSizeOptions  = [5, 10, 25, 100];

  // --- ÉTATS DES MODALES (Fenêtres surgissantes) ---
  showEditModal       = false; // Modale de modification
  showCancelModal     = false; // Modale de confirmation d'annulation
  selectedBooking: Booking | null = null; // Réservation en cours de modification
  bookingToCancelId: number | null = null; // ID de la réservation à annuler
  
  // Données temporaires pour le formulaire de modification
  editData = { date: '', time: '', nbPersonnes: 1 };

  private readonly API = 'http://localhost:3000';

  constructor(
    private bookingService: BookingService,
    private authService:    AuthService,
    private http:           HttpClient
  ) {}

  // Initialisation : on charge les réservations
  ngOnInit(): void {
    this.loadReservations();
  }

  /**
   * Charge les réservations depuis l'API et les lie aux services correspondants
   * Filtre les données selon que l'utilisateur est Client ou Prestataire.
   */
  loadReservations(): void {
    this.loading = true;
    const user = this.authService.getCurrentUser();
    if (!user) { this.loading = false; return; }

    // Utilisation de switchMap pour enchaîner les appels HTTP (Services puis Bookings)
    this.http.get<any[]>(`${this.API}/services`).pipe(
      switchMap(services =>
        this.http.get<any[]>(`${this.API}/bookings`).pipe(
          map(bookings => {
            const uid = String(user.id);

            // LOGIQUE CLIENT : On ne garde que les réservations qu'il a faites
            if (user.role === 'client') {
              return bookings
                .filter(b => String(b.clientId) === uid)
                .map(b => ({
                  ...b,
                  date:        new Date(b.date),
                  hasReviewed: b.hasReviewed ?? false,
                  service:     services.find(s => Number(s.id) === Number(b.serviceId)) || null
                }));
            }

            // LOGIQUE PRESTATAIRE : On cherche les services qui lui appartiennent
            const myServiceIds = services
              .filter(s => String(s.prestataireId) === uid)
              .map(s => Number(s.id));

            // Puis on garde les réservations liées à ces services
            return bookings
              .filter(b => myServiceIds.includes(Number(b.serviceId)))
              .map(b => ({
                ...b,
                date:        new Date(b.date),
                hasReviewed: b.hasReviewed ?? false,
                service:     services.find(s => Number(s.id) === Number(b.serviceId)) || null
              }));
          })
        )
      )
    ).subscribe({
      next: data => {
        // Tri par date décroissante (la plus récente en premier)
        this.reservations = data.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        this.loading = false;
      },
      error: () => {
        this.reservations = [];
        this.loading = false;
      }
    });
  }

  // --- CALCULS POUR LA PAGINATION ---

  get totalPages(): number {
    return Math.ceil(this.reservations.length / this.pageSize);
  }

  get paginatedReservations(): Booking[] {
    const start = this.currentPage * this.pageSize;
    return this.reservations.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number): void {
    this.currentPage = newPage;
  }

  onPageSizeChange(event: Event): void {
    this.pageSize    = Number((event.target as HTMLSelectElement).value);
    this.currentPage = 0;
  }

  // --- ACTIONS : ANNULATION ---

  /**
   * Ouvre la modale de confirmation d'annulation
   */
  annuler(id: number): void {
    this.bookingToCancelId = id;
    this.showCancelModal   = true;
  }

  /**
   * Confirme l'annulation auprès du serveur
   */
  confirmCancel(): void {
    if (!this.bookingToCancelId) return;
    this.bookingService.cancel(this.bookingToCancelId).subscribe(() => {
      // Suppression locale de la liste pour mise à jour immédiate de l'interface
      this.reservations      = this.reservations.filter(r => Number(r.id) !== Number(this.bookingToCancelId));
      this.closeCancelModal();
    });
  }

  closeCancelModal(): void {
    this.showCancelModal   = false;
    this.bookingToCancelId = null;
  }

  // --- ACTIONS : MODIFICATION ---

  /**
   * Ouvre la modale de modification avec les données actuelles pré-remplies
   */
  modifier(res: Booking): void {
    this.selectedBooking = res;
    const dateObj        = new Date(res.date);
    this.editData = {
      date:        dateObj.toISOString().split('T')[0], // Format YYYY-MM-DD pour le input date
      time:        res.time        || '10:00',
      nbPersonnes: res.nbPersonnes || 1
    };
    this.showEditModal = true;
  }

  closeModal(): void {
    this.showEditModal   = false;
    this.selectedBooking = null;
  }

  /**
   * Valide les changements et met à jour la réservation sur le serveur
   */
  confirmUpdate(): void {
    if (!this.selectedBooking) return;

    const updatedData = {
      date:        new Date(this.editData.date),
      time:        this.editData.time,
      nbPersonnes: this.editData.nbPersonnes,
      total:       this.selectedBooking.service?.prix || 0,
      status:      'En attente' as const // Repasse en attente pour validation par le prestataire
    };

    this.bookingService.update(this.selectedBooking.id, updatedData).subscribe(() => {
      if (this.selectedBooking) {
        Object.assign(this.selectedBooking, updatedData);
      }
      this.closeModal();
    });
  }

  /**
   * Appelé lorsqu'un avis est soumis avec succès pour cette réservation
   */
  onReviewSubmitted(reservation: Booking): void {
    reservation.hasReviewed = true;
    this.loadReservations(); // Recharge les données pour mettre à jour les moyennes
  }
}