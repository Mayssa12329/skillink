import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map, switchMap, Subject } from 'rxjs';
import { Booking } from '../models/booking.model';
import { AuthService } from './auth.service';

/**
 * SERVICE DE RÉSERVATION
 * Ce service gère les réservations entre les clients et les prestataires.
 */
@Injectable({ providedIn: 'root' })
export class BookingService {

  private readonly API = 'http://localhost:3000';
  
  // Subject pour notifier les changements de statut de réservation
  private bookingStatusChanged = new Subject<void>();
  public bookingStatusChanged$ = this.bookingStatusChanged.asObservable();

  constructor(
    private http:        HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Récupère TOUTES les réservations (pour l'admin)
   */
  getAll(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.API}/bookings`);
  }

  /**
   * Récupère les réservations du CLIENT actuellement connecté
   */
  getMine(): Observable<Booking[]> {
    const user = this.authService.getCurrentUser();
    if (!user) return of([]);

    return this.http.get<any[]>(`${this.API}/bookings`).pipe(
      map(bookings =>
        bookings
          .filter(b => String(b.clientId) === String(user.id)) // Filtre par ID client
          .map(b => ({ ...b, date: new Date(b.date) })) // Convertit la date en objet Date
      )
    );
  }

  /**
   * Récupère les réservations pour un PRESTATAIRE
   * On cherche les réservations liées aux services que ce prestataire propose.
   */
  getForProvider(): Observable<Booking[]> {
    const user = this.authService.getCurrentUser();
    if (!user || user.role !== 'prestataire') return of([]);

    return this.http.get<any[]>(`${this.API}/services`).pipe(
      switchMap(services => {
        // 1. On trouve les IDs des services appartenant à ce prestataire
        const myServiceIds = services
          .filter(s => String(s.prestataireId) === String(user.id))
          .map(s => Number(s.id));

        if (myServiceIds.length === 0) return of([]);

        // 2. On récupère toutes les réservations
        return this.http.get<any[]>(`${this.API}/bookings`).pipe(
          switchMap(bookings => {
            // 3. On garde seulement celles qui concernent les services du prestataire
            const myBookings = bookings
              .filter(b => myServiceIds.includes(Number(b.serviceId)))
              .map(b => ({ ...b, date: new Date(b.date) }));

            if (myBookings.length === 0) return of([]);

            // 4. On enrichit les données avec les infos du client et du service
            return this.http.get<any[]>(`${this.API}/users`).pipe(
              map(users =>
                myBookings.map(b => ({
                  ...b,
                  client:  users.find(u => String(u.id) === String(b.clientId))
                           || { prenom: 'Client', nom: 'Inconnu' },
                  service: services.find(s => Number(s.id) === Number(b.serviceId))
                }))
              )
            );
          })
        );
      })
    );
  }

  /**
   * Crée une nouvelle réservation
   */
  create(bookingData: Partial<Booking>): Observable<Booking> {
    const user = this.authService.getCurrentUser();

    const newBooking = {
      clientId:   user?.id || 0,
      serviceId:  Number(bookingData.serviceId) || 0,
      date:       bookingData.date instanceof Date
                    ? bookingData.date.toISOString().split('T')[0]
                    : bookingData.date,
      time:       bookingData.time       || '10:00',
      nbPersonnes: bookingData.nbPersonnes || 1,
      total:      bookingData.total      || 0,
      status:     'En attente',
      ...bookingData
    };

    return this.http.post<Booking>(`${this.API}/bookings`, newBooking);
  }

  /**
   * Met à jour le statut ou les infos d'une réservation (ex: confirmer ou annuler)
   */
  update(id: number, data: Partial<Booking>): Observable<Booking> {
    const payload = {
      ...data,
      date: data.date instanceof Date
              ? data.date.toISOString().split('T')[0]
              : data.date
    };
    return this.http.patch<Booking>(`${this.API}/bookings/${id}`, payload);
  }

  /**
   * Supprime une réservation
   */
  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/bookings/${id}`);
  }

  /**
   * Notifie les composants abonnés qu'un statut de réservation a changé
   */
  notifyBookingStatusChange(): void {
    this.bookingStatusChanged.next();
  }
}