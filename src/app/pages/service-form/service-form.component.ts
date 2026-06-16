import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServiceService } from '../../core/services/service.service';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../admin/services/admin.service'; // ← ajouté

/**
 * COMPOSANT FORMULAIRE DE SERVICE
 * Ce composant gère à la fois la création et la modification d'une annonce de service.
 * Il récupère dynamiquement les catégories disponibles et calcule les coordonnées GPS
 * en fonction de la ville choisie pour l'affichage sur la carte.
 */
@Component({
  selector: 'app-service-form',
  templateUrl: './service-form.component.html',
  styleUrls: ['./service-form.component.scss']
})
export class ServiceFormComponent implements OnInit {

  form: FormGroup;          // Formulaire réactif
  modeEdit = false;         // true si on est en train de modifier, false si on crée
  serviceId: number | null = null;
  loading = false;          // État de chargement

  categories: string[] = []; // Liste des noms de catégories chargées depuis l'API

  constructor(
    private fb: FormBuilder,
    private serviceService: ServiceService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private adminService: AdminService 
  ) {
    // Définition des champs du formulaire et de leurs règles de validation
    this.form = this.fb.group({
      titre:        ['', [Validators.required, Validators.minLength(5)]],
      categorie:    ['', Validators.required],
      description:  ['', [Validators.required, Validators.minLength(20)]],
      prix:         ['', [Validators.required, Validators.min(1)]],
      unite:        ['heure', Validators.required], // Unité de prix (heure, jour, forfait)
      ville:        ['', Validators.required],
      disponibilite:['maintenant', Validators.required],
      image:        ['']
    });
  }

  /**
   * Initialisation : charge les catégories et remplit le formulaire si on est en mode édition
   */
  ngOnInit() {
    // Chargement des catégories depuis le serveur (db.json)
    this.adminService.getCategories().subscribe({
      next: (cats) => {
        this.categories = cats.map(c => c.name);
      },
      error: () => {
        // Fallback (sécurité) : catégories par défaut si l'API échoue
        this.categories = ['Cuisine', 'Réparation', 'Cours', 'Jardinage', 'Bien-être', 'Nettoyage', 'Informatique'];
      }
    });

    // Vérifie si un ID est présent dans l'URL (ex: /edit-service/123)
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.modeEdit    = true;
      this.serviceId   = +id;
      this.loading     = true;
      
      // Récupère les données existantes du service pour pré-remplir le formulaire
      this.serviceService.getById(this.serviceId).subscribe({
        next: (s) => {
          if (s) this.form.patchValue(s);
          this.loading = false;
        },
        error: () => {
          this.router.navigate(['/mes-services']);
        }
      });
    }
  }

  /**
   * Retourne à la liste des services sans enregistrer
   */
  onCancel() {
    this.router.navigate(['/mes-services']);
  }

  /**
   * Enregistre les données (Création ou Mise à jour)
   */
  onSubmit() {
    if (this.form.invalid) return; // Arrêt si le formulaire contient des erreurs

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    this.loading = true;

    // Coordonnées GPS approximatives pour centrer les points sur la carte Leaflet
    const cityCoords: { [key: string]: { lat: number, lng: number } } = {
      'Tunis':    { lat: 36.8065, lng: 10.1815 },
      'Sousse':   { lat: 35.8256, lng: 10.6369 },
      'La Marsa': { lat: 36.8781, lng: 10.3312 },
      'Ariana':   { lat: 36.8665, lng: 10.1647 },
      'Sfax':     { lat: 34.7406, lng: 10.7603 },
      'Bizerte':  { lat: 37.2744, lng: 9.8739 },
      'Hammamet': { lat: 36.3937, lng: 10.6051 }
    };

    const coords = cityCoords[this.form.value.ville] || cityCoords['Tunis'];

    // Préparation de l'objet final à envoyer au serveur
    const serviceData = {
      ...this.form.value,
      prestataireId: currentUser.id,
      ...coords
    };

    // Si c'est une création, on initialise les statistiques à zéro
    if (!this.modeEdit) {
      serviceData.noteMoyenne = 0;
      serviceData.nbAvis      = 0;
    }

    // Appel du service correspondant selon le mode (POST pour création, PATCH pour update)
    if (this.modeEdit && this.serviceId) {
      this.serviceService.update(this.serviceId, serviceData).subscribe(() => {
        this.router.navigate(['/mes-services']);
      });
    } else {
      this.serviceService.create(serviceData).subscribe(() => {
        this.router.navigate(['/mes-services']);
      });
    }
  }
}