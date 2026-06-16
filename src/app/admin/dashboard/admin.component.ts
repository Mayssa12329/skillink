import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Chart, registerables, ChartOptions } from 'chart.js';
import { AdminService, User, Service } from '../services/admin.service';
import { forkJoin } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

Chart.register(...registerables);

const PALETTE = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
  '#6366f1', '#84cc16'
];

/**
 * COMPOSANT TABLEAU DE BORD ADMIN
 * Ce composant affiche des statistiques visuelles sous forme de graphiques (Charts).
 * Il utilise la bibliothèque Chart.js pour la visualisation des données (répartition des rôles, volume de services).
 */
@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {

  providerDonutChart: Chart | null = null; // Graphique "Donut" pour la répartition des prestataires
  servicePieChart: Chart | null = null;    // Graphique "Camembert" pour le volume de services

  // Chiffres clés (Metrics) affichés dans les cartes du haut
  metrics = { providers: 0, clients: 0, services: 0 };

  loading = true; // Indicateur de chargement des données
  error = '';    // Stockage des messages d'erreur API

  constructor(private adminService: AdminService) { }

  // Initialisation : rafraîchit les données dès l'accès à la page
  ngOnInit(): void {
    this.refreshData();
  }

  /**
   * Récupère les données depuis l'API et génère les graphiques
   * Utilise forkJoin pour lancer plusieurs requêtes HTTP en parallèle.
   */
  refreshData(): void {
    this.loading = true;
    this.error = '';

    // Destruction préventive des instances de graphiques pour éviter les conflits d'ID de canevas
    this.providerDonutChart?.destroy();
    this.servicePieChart?.destroy();

    // On récupère les utilisateurs et les services en parallèle
    forkJoin({
      users: this.adminService.getUsers(),
      services: this.adminService.getServices()
    }).pipe(
      catchError(err => {
        this.error = 'Impossible de contacter le serveur (Backend indisponible).';
        this.loading = false;
        return of({ users: [], services: [] });
      })
    ).subscribe(({ users, services }) => {
      if (!this.error) {
        // Mise à jour des compteurs globaux
        this.metrics.providers = users.filter((u: any) => u.role === 'prestataire').length;
        this.metrics.clients = users.filter((u: any) => u.role === 'client').length;
        this.metrics.services = services.length;
        this.loading = false;

        // On attend un court instant (100ms) pour que le DOM soit injecté avant d'appeler Chart.js
        setTimeout(() => {
          this.renderDonut(users, services);
          this.renderPie(users, services);
        }, 100);
      }
    });
  }

  /**
   * Génère le graphique Donut (Répartition simplifiée par type d'utilisateur)
   */
  private renderDonut(users: any[], services: any[]): void {
    const ctx = document.getElementById('providerDonutChart') as HTMLCanvasElement;
    if (!ctx) return;

    this.providerDonutChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Prestataires', 'Clients'],
        datasets: [{
          data: [this.metrics.providers, this.metrics.clients],
          backgroundColor: [PALETTE[0], PALETTE[1]], // Bleu et Vert
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } }
      }
    });
  }

  /**
   * Génère le graphique Pie (Volume des services par rapport aux utilisateurs)
   */
  private renderPie(users: any[], services: any[]): void {
    const ctx = document.getElementById('servicePieChart') as HTMLCanvasElement;
    if (!ctx) return;

    this.servicePieChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Services Actifs', 'Total Utilisateurs'],
        datasets: [{
          data: [services.length, users.length],
          backgroundColor: [PALETTE[2], PALETTE[3]], // Orange et Rouge
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } }
      }
    });
  }

  /**
   * Nettoyage des instances de graphiques lors de la destruction du composant
   * Essentiel pour libérer la mémoire et éviter les erreurs de redessinage.
   */
  ngOnDestroy(): void {
    this.providerDonutChart?.destroy();
    this.servicePieChart?.destroy();
  }
}

