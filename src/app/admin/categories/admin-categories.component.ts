import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AdminService, Category } from '../services/admin.service';

/**
 * COMPOSANT ADMINISTRATION DES CATÉGORIES
 * Ce composant permet aux administrateurs de voir, créer et supprimer des catégories de services.
 */
@Component({
  selector: 'app-admin-categories',
  templateUrl: './admin-categories.component.html',
  styleUrls: ['./admin-categories.component.scss']
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = []; // Liste des catégories
  loading = true;              // Indicateur de chargement
  error = '';                  // Message d'erreur si besoin
  showModal = false;           // Contrôle l'affichage de la fenêtre de création (Modal)

  // Options d'icônes disponibles pour une catégorie
  iconOptions = [
    { value: 'fas fa-wrench',        label: 'Réparation' },
    { value: 'fas fa-chalkboard-teacher', label: 'Cours' },
    { value: 'fas fa-utensils',      label: 'Cuisine' },
    { value: 'fas fa-leaf',          label: 'Jardinage' },
    { value: 'fas fa-spa',           label: 'Bien-être' },
    { value: 'fas fa-broom',         label: 'Nettoyage' },
    { value: 'fas fa-laptop',        label: 'Informatique' },
    { value: 'fas fa-car',           label: 'Automobile' },
    { value: 'fas fa-paint-roller',  label: 'Peinture' },
    { value: 'fas fa-bolt',          label: 'Électricité' },
    { value: 'fas fa-camera',        label: 'Photographie' },
    { value: 'fas fa-music',         label: 'Musique' },
    { value: 'fas fa-dog',           label: 'Animaux' },
    { value: 'fas fa-heartbeat',     label: 'Santé' },
    { value: 'fas fa-truck',         label: 'Transport' },
    { value: 'fas fa-tag',           label: 'Autre' }
  ];

  // Définition du formulaire de création d'une catégorie
  form = this.fb.group({
    name:        ['', Validators.required], // Nom obligatoire
    description: [''],
    icon:        ['fas fa-tag']
  });

  constructor(private fb: FormBuilder, private admin: AdminService) {}

  // Au démarrage, on charge la liste des catégories
  ngOnInit(): void { this.load(); }

  /**
   * Charge les catégories depuis le service Admin
   */
  load() {
    this.loading = true;
    this.error = '';
    this.admin.getCategories().subscribe({
      next: list => { this.categories = list; this.loading = false; },
      error: err  => { this.error = 'Erreur : ' + (err.message || JSON.stringify(err)); this.loading = false; }
    });
  }

  // Ouvre la fenêtre de création
  openModal()  { this.showModal = true; }

  // Ferme la fenêtre et réinitialise le formulaire
  closeModal() { this.showModal = false; this.form.reset({ icon: 'fas fa-tag' }); }

  /**
   * Sélectionne une icône pour la catégorie
   */
  selectIcon(value: string) {
    this.form.patchValue({ icon: value });
  }

  /**
   * Enregistre la nouvelle catégorie
   */
  submit() {
    const cat: Category = {
      name:        this.form.value.name!,
      description: this.form.value.description ?? '',
      icon:        this.form.value.icon ?? 'fas fa-tag'
    };
    this.admin.createCategory(cat).subscribe(() => {
      this.closeModal(); // Ferme le modal après succès
      this.load();       // Recharge la liste
    });
  }

  /**
   * Supprime une catégorie par son ID
   */
  delete(id: number) {
    if(confirm('Supprimer cette catégorie ?')) {
      this.admin.deleteCategory(id).subscribe(() => this.load());
    }
  }
}