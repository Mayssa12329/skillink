import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { ServiceService } from '../../core/services/service.service';
import { Service } from '../../core/models/service.model';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../admin/services/admin.service';
import { HttpClient } from '@angular/common/http';
import * as L from 'leaflet';
import { Subscription } from 'rxjs';

interface Category {
  nom: string;
  emoji: string;
  active: boolean;
  count: number;
}

/**
 * COMPOSANT D'EXPLORATION (LA CARTE ET LES FILTRES)
 * C'est ici que les clients recherchent des services.
 * Il intègre une carte interactive (Leaflet) et un système de filtrage complexe.
 */
@Component({
  selector: 'app-explorer',
  templateUrl: './explorer.component.html',
  styleUrls: ['./explorer.component.scss']
})
export class ExplorerComponent implements OnInit, AfterViewInit, OnDestroy {
  services: Service[] = [];         // Tous les services
  filteredServices: Service[] = []; // Services après filtrage
  sidebarOpen: boolean = true;      // État de la barre latérale (ouverte/fermée)
  
  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }
  private servicesSubscription: Subscription | null = null;

  // Propriétés de la carte Leaflet
  private map!: L.Map;
  private markersLayer = new L.LayerGroup(); // Groupe pour gérer les points sur la carte
  private userLocation: [number, number] = [36.8065, 10.1815]; // Position par défaut (Tunis)

  categories: Category[] = []; // Liste des catégories chargées depuis l'admin

  // Variables pour les filtres
  searchTerm: string = '';
  selectedCity: string = 'Toutes les villes';
  cities: string[] = ['Toutes les villes', 'Tunis', 'Sousse', 'La Marsa', 'Ariana', 'Sfax', 'Bizerte', 'Hammamet'];
  
  // Coordonnées GPS des villes pour centrer la carte
  cityCoords: { [key: string]: [number, number] } = {
    'Tunis':    [36.8065, 10.1815],
    'Sousse':   [35.8256, 10.6369],
    'La Marsa': [36.8781, 10.3312],
    'Ariana':   [36.8665, 10.1647],
    'Sfax':     [34.7406, 10.7603],
    'Bizerte':  [37.2744, 9.8739],
    'Hammamet': [36.3937, 10.6051]
  };

  distanceKm: number = 15;
  maxDistance: number = 50;
  minRating: number = 0;
  selectedPrice: number = 500;
  maxPrice: number = 1000;
  disponibilite: string = '';
  sortOption: string = 'recents';

  constructor(
    private serviceService: ServiceService,
    private router: Router,
    private authService: AuthService,
    private adminService: AdminService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.serviceService.refreshServices();
    this.loadServices();
  }

  ngOnDestroy(): void {
    if (this.servicesSubscription) this.servicesSubscription.unsubscribe();
  }

  /**
   * Initialise la carte après que la vue soit prête
   */
  ngAfterViewInit(): void {
    this.initMap();
  }

  /**
   * Configure et affiche la carte Leaflet
   */
  private initMap(): void {
    this.map = L.map('map', { center: this.userLocation, zoom: 13 });

    // Fond de carte OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.markersLayer.addTo(this.map);

    // Marqueur pour la position de l'utilisateur
    const userIcon = L.divIcon({
      className: 'user-location-marker',
      html: '<div class="user-pin"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    L.marker(this.userLocation, { icon: userIcon })
      .addTo(this.map)
      .bindPopup('Vous êtes ici');

    this.updateMarkers();
  }

  /**
   * Met à jour les points (markers) sur la carte selon les filtres
   */
  private updateMarkers(): void {
    if (!this.map) return;
    this.markersLayer.clearLayers(); // On vide les anciens points

    this.filteredServices.forEach(service => {
      if (service.lat && service.lng) {
        const marker = L.marker([service.lat, service.lng], {
          icon: L.divIcon({
            className: 'service-marker',
            html: `
              <div class="map-pin pin-blue" style="
                width: 30px;
                height: 30px;
                background-color: #2563EB;
                border: 3px solid white;
                border-radius: 50%;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                cursor: pointer;
              "></div>
            `,
            iconSize: [34, 34],
            iconAnchor: [17, 34]
          })
        });

        // Popup avec informations du service
        const popupContent = `
          <div style="min-width: 200px;">
            <h4 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600;">${service.titre}</h4>
            <p style="margin: 4px 0; color: #666; font-size: 12px;">${service.categorie} • ${service.ville}</p>
            <p style="margin: 8px 0; font-weight: 600; color: #2563EB; font-size: 16px;">${service.prix} DT <span style="font-size: 12px; font-weight: normal;">/ ${service.unite}</span></p>
            <a href="/services/${service.id}" style="display: inline-block; margin-top: 8px; padding: 6px 12px; background-color: #2563EB; color: white; text-decoration: none; border-radius: 4px; font-size: 12px;">Voir détails</a>
          </div>
        `;
        
        marker.bindPopup(popupContent);
        this.markersLayer.addLayer(marker);
      }
    });
  }

  /**
   * Charge les services et applique les filtres initiaux
   */
  loadServices(): void {
    this.servicesSubscription = this.serviceService.getAll().subscribe(data => {
      this.services = data;
      this.applyFilters();
    });
  }

  /**
   * APPLIQUE LES FILTRES (Recherche, Ville, Catégorie, Prix, Note)
   */
  applyFilters(): void {
    // Si une ville est choisie, on recentre la carte
    if (this.selectedCity !== 'Toutes les villes' && this.cityCoords[this.selectedCity]) {
      this.userLocation = this.cityCoords[this.selectedCity];
      if (this.map) this.map.setView(this.userLocation, 12);
    }

    this.filteredServices = this.services.filter(service => {
      // 1. Recherche par mot-clé
      if (this.searchTerm) {
        const term = this.searchTerm.toLowerCase();
        if (!service.titre?.toLowerCase().includes(term) && !service.description?.toLowerCase().includes(term)) return false;
      }

      // 2. Filtre par ville
      if (this.selectedCity !== 'Toutes les villes') {
        if (service.ville !== this.selectedCity) return false;
      }

      // 3. Filtre par catégorie
      const activeCategories = this.categories.filter(c => c.active).map(c => c.nom.toLowerCase());
      if (activeCategories.length > 0 && !activeCategories.includes(service.categorie?.toLowerCase())) return false;

      // 4. Filtre par prix et note
      if (service.noteMoyenne && service.noteMoyenne < this.minRating) return false;
      if (service.prix && service.prix > this.selectedPrice) return false;

      return true;
    });

    this.sortServices();  // Trie les résultats
    this.updateMarkers(); // Met à jour la carte
  }

  /**
   * Calcul de la distance entre deux points GPS (Formule de Haversine)
   */
  /**
   * Calcul de la distance entre deux points GPS (Formule de Haversine)
   * @returns La distance en kilomètres
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Rayon de la terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * 10) / 10;
  }

  /**
   * Trie les services filtrés selon l'option choisie (prix, note, proximité, récence)
   */
  sortServices(): void {
    if (!this.filteredServices || this.filteredServices.length <= 1) return;
    const sorted = [...this.filteredServices];
    switch (this.sortOption) {
      case 'recents':        sorted.sort((a, b) => (b.id || 0) - (a.id || 0)); break;
      case 'proche':         sorted.sort((a, b) => ((a as any).distance || 0) - ((b as any).distance || 0)); break;
      case 'notes':          sorted.sort((a, b) => (b.noteMoyenne || 0) - (a.noteMoyenne || 0)); break;
      case 'prix_croissant': sorted.sort((a, b) => (a.prix || 0) - (b.prix || 0)); break;
      case 'prix_decroissant': sorted.sort((a, b) => (b.prix || 0) - (a.prix || 0)); break;
    }
    this.filteredServices = sorted;
  }

  /**
   * Charge dynamiquement les catégories depuis le service Admin
   */
  private loadCategories(): void {
    this.adminService.getCategories().subscribe(cats => {
      this.categories = cats.map(c => ({
        nom: c.name,
        emoji: c.icon || '📌',
        active: false,
        count: 0
      }));
    });
  }

  /**
   * Active ou désactive un filtre de catégorie au clic
   */
  toggleCategory(cat: Category): void { 
    cat.active = !cat.active; 
    this.applyFilters(); 
  }

  /**
   * Réinitialise tous les filtres à leurs valeurs par défaut
   */
  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCity = 'Toutes les villes';
    this.distanceKm = 15;
    this.minRating = 0;
    this.selectedPrice = 500;
    this.disponibilite = '';
    this.sortOption = 'recents';
    this.categories.forEach(cat => cat.active = false);
    this.applyFilters();
  }

  /**
   * Retourne la liste des catégories actuellement actives (cochées)
   */
  getActiveCategories(): Category[] {
    return this.categories.filter(c => c.active);
  }

  /**
   * Calcule la distance entre l'utilisateur et un service spécifique
   */
  getServiceDistance(service: Service): number {
    return this.calculateDistance(
      this.userLocation[0],
      this.userLocation[1],
      service.lat || 0,
      service.lng || 0
    );
  }

  /**
   * Génère des tags automatiques pour un service (ex: Ville, Catégorie)
   */
  getServiceTags(service: Service): string[] {
    const tags = [service.categorie, service.ville];
    if (service.prix && service.prix < 50) tags.push('Bon prix');
    if (service.noteMoyenne && service.noteMoyenne > 4.5) tags.push('Top');
    return tags;
  }

  /**
   * Redirige vers la messagerie pour contacter un prestataire
   */
  contactProvider(event: Event, service: Service): void {
    event.stopPropagation(); // Empêche le clic sur la carte du service
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    
    // On passe les infos du prestataire via queryParams pour initialiser la conversation
    this.router.navigate(['/messages'], {
      queryParams: {
        providerId: service.prestataireId,
        providerName: service.prestataire?.prenom ? `${service.prestataire.prenom} ${service.prestataire.nom}` : 'Prestataire'
      }
    });
  }

  // --- MÉTHODES UTILITAIRES POUR L'AFFICHAGE ---

  getAvailabilityClass(service: Service): string {
    switch(service.disponibilite) {
      case 'maintenant': return 'avail-green';
      case 'semaine':    return 'avail-blue';
      case 'weekend':    return 'avail-amber';
      default:           return 'avail-gray';
    }
  }

  getAvailabilityText(service: Service): string {
    switch(service.disponibilite) {
      case 'maintenant': return '✓ Maintenant';
      case 'semaine':    return 'Cette semaine';
      case 'weekend':    return 'Ce weekend';
      default:           return 'Indisponible';
    }
  }

  getAvatarColor(name?: string): string {
    const colors = ['#E8F5E9', '#C8E6C9', '#A5D6A7', '#81C784', '#66BB6A'];
    return colors[((name || '').charCodeAt(0) || 0) % colors.length];
  }

  getInitials(firstName: string, lastName: string): string {
    return ((firstName || '').charAt(0).toUpperCase() + (lastName || '').charAt(0).toUpperCase()) || 'SL';
  }

  isNewService(service: Service): boolean {
    if (!service.id) return false;
    return (Date.now() - service.id) < 24 * 60 * 60 * 1000;
  }

  setMinRating(rating: number): void    { this.minRating = rating; this.applyFilters(); }
  
  setDisponibilite(value: string): void {
    this.disponibilite = this.disponibilite === value ? '' : value;
    this.applyFilters();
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
