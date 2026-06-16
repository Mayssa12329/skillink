import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ServiceService } from '../../core/services/service.service';
import { BookingService } from '../../core/services/booking.service';
import { Service } from '../../core/models/service.model';
import { Review } from '../../core/models/Review.model';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';

/**
 * COMPOSANT DÉTAIL DU SERVICE
 * Affiche toutes les informations relatives à un service spécifique :
 * description, prix, avis clients, et formulaire de réservation.
 */
@Component({
  selector: 'app-service-detail',
  templateUrl: './service-detail.component.html',
  styleUrls: ['./service-detail.component.scss']
})
export class ServiceDetailComponent implements OnInit {
  service: Service | null = null; // Le service chargé
  reviews: Review[] = [];          // Les 10 derniers avis pour ce service
  loading: boolean = false;        // État de chargement
  
  // États de l'interface de réservation
  showBookingForm: boolean = false; 
  showSuccessModal: boolean = false;
  
  // Données de réservation
  bookingDate: string = '';
  bookingTime: string = '10:00';
  nbPersonnes: number = 1;
  
  // Statistiques calculées
  averageRating: number = 0;
  reviewCount: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private serviceService: ServiceService,
    private bookingService: BookingService,
    private messageService: MessageService,
    public authService: AuthService
  ) {}

  /**
   * Initialisation : récupère l'ID dans l'URL et charge les données du service
   */
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loading = true;
      this.serviceService.getById(+id).subscribe(s => {
        this.service = s;
        if (s && s.prestataireId) {
          this.loadReviews(s.prestataireId); // Charge aussi les avis du prestataire
        }
        this.loading = false;
      });
    }
  }

  /**
   * Charge les avis depuis le serveur et calcule la moyenne en temps réel
   */
  loadReviews(prestataireId: number): void {
    this.http.get<Review[]>(
      `http://localhost:3000/reviews?prestataireId=${prestataireId}`
    ).subscribe({
      next: (reviews) => {
        this.reviews = reviews.slice(0, 10);
        // Calcul manuel de la moyenne pour garantir la cohérence des données
        if (reviews.length > 0) {
          const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
          this.averageRating = Math.round((total / reviews.length) * 10) / 10;
          this.reviewCount = reviews.length;
        } else {
          this.averageRating = 0;
          this.reviewCount = 0;
        }
      },
      error: () => {
        this.reviews = [];
        this.averageRating = 0;
        this.reviewCount = 0;
      }
    });
  }

  /**
   * Redirige l'utilisateur vers la messagerie pour discuter avec le prestataire
   */
  contactProvider(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.service) return;

    let providerName = 'Prestataire';
    let providerId = this.service.prestataireId;

    if (this.service.prestataire) {
      providerName = `${this.service.prestataire.prenom} ${this.service.prestataire.nom}`;
      providerId = this.service.prestataire.id;
    }

    if (providerId) {
      this.router.navigate(['/messages'], {
        queryParams: {
          providerId: providerId,
          providerName: providerName
        }
      });
    }
  }

  /**
   * Envoie une demande de réservation au serveur
   */
  bookService(): void {
    // Vérification de connexion
    if (!this.authService.isLoggedIn() || !this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    const booking = {
      serviceId: this.service?.id,
      prestataireId: this.service?.prestataireId,
      date: new Date(this.bookingDate || Date.now()),
      time: this.bookingTime,
      nbPersonnes: this.nbPersonnes,
      total: this.service?.prix || 0
    };

    this.bookingService.create(booking).subscribe(() => {
      // Envoi d'une notification automatique au prestataire
      this.messageService.addBookingNotification({
        userId: this.service?.prestataireId,
        text: `Nouvelle réservation pour "${this.service?.titre}" de la part de ${this.currentUser?.prenom} ${this.currentUser?.nom}`,
        type: 'info'
      });

      this.showBookingForm = false;
      this.showSuccessModal = true;
    });
  }

  get currentUser() {
    return this.authService.getCurrentUser();
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;
    this.router.navigate(['/reservations']);
  }

  /**
   * Calcule le montant total de la prestation selon le nombre de personnes
   */
  getTotal(): number {
    if (!this.service) return 0;
    return (this.service.prix || 0) * this.nbPersonnes;
  }

  // --- LOGIQUE D'AFFICHAGE DE LA DISPONIBILITÉ ---

  getAvailabilityClass(): string {
    if (!this.service) return 'avail-gray';
    switch (this.service.disponibilite) {
      case 'maintenant': return 'avail-green';
      case 'semaine':    return 'avail-blue';
      case 'weekend':    return 'avail-amber';
      default:           return 'avail-gray';
    }
  }

  getAvailabilityText(): string {
    if (!this.service) return 'Indisponible';
    switch (this.service.disponibilite) {
      case 'maintenant': return 'Disponible maintenant';
      case 'semaine':    return 'Disponible cette semaine';
      case 'weekend':    return 'Disponible ce weekend';
      default:           return 'Indisponible';
    }
  }
}