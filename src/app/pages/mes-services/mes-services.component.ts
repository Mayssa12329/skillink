import { Component, OnInit } from '@angular/core';
import { ServiceService } from '../../core/services/service.service';
import { Service } from '../../core/models/service.model';
import { AuthService } from '../../core/services/auth.service';

/**
 * COMPOSANT MES SERVICES
 * Permet aux prestataires de voir la liste de leurs propres annonces de services.
 * Ils peuvent également supprimer leurs annonces depuis cette page.
 */
@Component({
  selector: 'app-mes-services',
  templateUrl: './mes-services.component.html',
  styleUrls: ['./mes-services.component.scss']
})
export class MesServicesComponent implements OnInit {

  services: Service[] = []; // Liste des services appartenant au prestataire connecté
  loading = false;           // État de chargement

  constructor(
    private serviceService: ServiceService,
    private authService: AuthService
  ) {}

  // Au démarrage, on charge les services du prestataire
  ngOnInit() {
    this.charger();
  }

  /**
   * Appelle le service pour récupérer uniquement les services de l'utilisateur actuel
   */
  charger() {
    this.loading = true;
    
    this.serviceService.getMine().subscribe({
      next: (data) => {
        this.services = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement de mes services:', err);
        this.loading = false;
      }
    });
  }

  /**
   * Supprime un service après confirmation de l'utilisateur
   * @param id L'identifiant du service à supprimer
   */
  supprimer(id: number) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer définitivement ce service ?')) return;

    this.serviceService.delete(id).subscribe(() => {
      // Mise à jour locale de la liste pour refléter la suppression immédiatement
      this.services = this.services.filter(s => s.id !== id);
    });
  }
}