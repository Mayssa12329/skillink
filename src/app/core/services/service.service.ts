import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, tap, BehaviorSubject, catchError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Service } from '../models/service.model';

/**
 * SERVICE DES SERVICES (OFFRES)
 * Ce service gère les annonces de services proposées par les prestataires.
 * Il utilise à la fois un fichier JSON (db.json) et le LocalStorage pour simuler une base de données.
 */
@Injectable({ providedIn: 'root' })
export class ServiceService {
  private apiUrl = `${environment.apiUrl}/services`;
  private dbUrl = 'assets/data/db.json';
  private STORAGE_KEY = 'skillink_services';

  // BehaviorSubject pour diffuser la liste des services en temps réel dans l'application
  private servicesSubject = new BehaviorSubject<Service[]>([]);
  public services$ = this.servicesSubject.asObservable();

  constructor(private http: HttpClient, private ngZone: NgZone) {
    this.initStorage(); // Initialise les données au démarrage
    this.refreshServices();
    this.listenToStorageChanges();
  }

  /**
   * Écoute si les données changent dans un autre onglet du navigateur
   */
  private listenToStorageChanges(): void {
    window.addEventListener('storage', (event) => {
      if (event.key === this.STORAGE_KEY) {
        this.ngZone.run(() => {
          this.refreshServices();
        });
      }
    });
  }

  /**
   * Initialise le stockage local avec les données du fichier db.json
   */
  private initStorage(): void {
    this.http.get<any>(this.dbUrl).subscribe(db => {
      const localServices = this.getLocalServices();
      const dbServices = db.services || [];
      
      const localIds = new Set(localServices.map(s => Number(s.id)));
      const missingFromLocal = dbServices.filter((s: any) => !localIds.has(Number(s.id)));
      
      if (missingFromLocal.length > 0) {
        const updated = [...localServices, ...missingFromLocal];
        this.saveLocalServices(updated);
      } else {
        this.refreshServices();
      }
    });
  }

  // Récupère les services stockés dans le navigateur
  private getLocalServices(): Service[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  // Enregistre les services dans le navigateur et prévient les abonnés
  private saveLocalServices(services: Service[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(services));
    this.refreshServices();
  }

  /**
   * Recharge la liste des services et enrichit les données (note moyenne, infos prestataire)
   */
  public refreshServices(): void {
    this.http.get<any>(this.dbUrl).subscribe(db => {
      const localServices = this.getLocalServices();
      const dbServices = db.services || [];
      const reviews = db.reviews || [];
      
      let finalServices = localServices;
      const mergedServices = finalServices.map((service: any) => {
        // On cherche le prestataire lié à ce service
        let prestataire = db.users.find((u: any) => Number(u.id) === Number(service.prestataireId));
        
        // Calcul de la note moyenne basée sur les avis reçus
        const serviceReviews = reviews.filter((r: any) => 
          Number(r.prestataireId) === Number(service.prestataireId)
        );
        
        const noteMoyenne = serviceReviews.length > 0
          ? Math.round((serviceReviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / serviceReviews.length) * 10) / 10
          : 0;
        
        const nbAvis = serviceReviews.length;

        return {
          ...service,
          prestataire,
          noteMoyenne,
          nbAvis
        };
      });
      
      this.servicesSubject.next(mergedServices); // Diffusion de la liste mise à jour
    });
  }

  /**
   * Récupère TOUS les services disponibles
   * @returns Un Observable contenant le tableau des services
   */
  getAll(): Observable<Service[]> {
    return this.services$;
  }

  /**
   * Récupère un service spécifique par son identifiant unique
   * Enrichit également le service avec les avis et les infos du prestataire.
   */
  getById(id: number): Observable<Service | null> {
    return this.http.get<any>(this.dbUrl).pipe(
      map(db => {
        const services = this.getLocalServices();
        const reviews = db.reviews || [];
        const service = services.find((s: any) => Number(s.id) === Number(id));
        
        if (service) {
          // Calcul de la note moyenne et du nombre d'avis pour ce service spécifique
          const serviceReviews = reviews.filter((r: any) => Number(r.prestataireId) === Number(service.prestataireId));
          service.noteMoyenne = serviceReviews.length > 0 ? Math.round((serviceReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / serviceReviews.length) * 10) / 10 : 0;
          service.nbAvis = serviceReviews.length;
          return service;
        }
        return null;
      })
    );
  }

  /**
   * Récupère la liste des services appartenant au PRESTATAIRE actuellement connecté.
   */
  getMine(): Observable<Service[]> {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!user.id) return of([]);

    return this.services$.pipe(
      map(services => services.filter((s: any) => Number(s.prestataireId) === Number(user.id)))
    );
  }

  /**
   * Crée une nouvelle offre de service
   * Tente de l'envoyer au serveur, sinon la sauvegarde localement.
   */
  create(service: Partial<Service>): Observable<Service> {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const newService = {
      ...service,
      id: Date.now(), 
      prestataireId: service.prestataireId || user.id,
      noteMoyenne: 0,
      nbAvis: 0
    } as Service;

    // 1. On tente d'envoyer la donnée au serveur JSON-Server
    return this.http.post<Service>(this.apiUrl, newService).pipe(
      tap((createdService) => {
        const services = this.getLocalServices();
        services.push(createdService);
        this.saveLocalServices(services);
      }),
      catchError(error => {
        // 2. Si le serveur est inaccessible, on bascule en mode LocalStorage (Hors-ligne)
        const services = this.getLocalServices();
        services.push(newService);
        this.saveLocalServices(services);
        return of(newService);
      })
    );
  }

  /**
   * Modifie les informations d'un service existant
   */
  update(id: number, service: Partial<Service>): Observable<Service> {
    const services = this.getLocalServices();
    const index = services.findIndex(s => Number(s.id) === Number(id));
    if (index !== -1) {
      services[index] = { ...services[index], ...service };
      this.saveLocalServices(services);
      return of(services[index]);
    }
    return of(null as any);
  }

  /**
   * Supprime un service définitivement
   */
  delete(id: number): Observable<void> {
    const services = this.getLocalServices();
    const filtered = services.filter(s => Number(s.id) !== Number(id));
    this.saveLocalServices(filtered);
    return of(undefined);
  }

  /**
   * Recherche des services selon des critères (catégorie, ville)
   */
  search(filters: any): Observable<Service[]> {
    return this.services$.pipe(
      map(services => {
        return services.filter(s => {
          if (filters.categorie && s.categorie !== filters.categorie) return false;
          if (filters.ville && s.ville !== filters.ville) return false;
          return true;
        });
      })
    );
  }
}
