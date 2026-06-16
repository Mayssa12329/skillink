import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

/**
 * COMPOSANT PROFIL UTILISATEUR
 * Permet aux utilisateurs de mettre à jour leurs informations personnelles,
 * de changer leur mot de passe ou de supprimer leur compte.
 */
@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.scss']
})
export class ProfilComponent implements OnInit {
  currentUser: User | null = null; // Utilisateur actuel
  
  // Formulaires réactifs
  profileForm: FormGroup;
  passwordForm: FormGroup;
  
  // États de chargement et messages
  isSaving = false;
  isSavingPassword = false;
  isDeletingAccount = false;
  successMessage = '';
  passwordSuccess = '';
  passwordError = '';
  
  previewImage: string | null = null; // Aperçu de l'avatar choisi
  
  // Gestion de l'affichage des fenêtres modales
  showPasswordModal = false;
  showDeleteModal = false;
  deleteConfirmText = ''; // Texte de confirmation pour la suppression

  constructor(private authService: AuthService, private fb: FormBuilder) {
    // Initialisation du formulaire de profil
    this.profileForm = this.fb.group({
      prenom:    ['', Validators.required],
      nom:       ['', Validators.required],
      email:     [{ value: '', disabled: true }, [Validators.required, Validators.email]], // Email non modifiable
      telephone: [''],
      bio:       ['']
    });

    // Initialisation du formulaire de changement de mot de passe
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword:     ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });
  }

  /**
   * Initialisation : charge les données de l'utilisateur dans les formulaires
   */
  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      // Nettoyer le préfixe +216 pour n'afficher que les chiffres dans le champ telephone
      const tel = (this.currentUser.telephone || '')
        .replace(/^\+216\s?/, '')
        .trim();

      this.profileForm.patchValue({
        prenom:    this.currentUser.prenom,
        nom:       this.currentUser.nom,
        email:     this.currentUser.email,
        telephone: tel,
        bio:       this.currentUser.bio || ''
      });

      if (this.currentUser.avatar) {
        this.previewImage = this.currentUser.avatar;
      }
    }
  }

  /**
   * Gère la sélection d'une nouvelle photo de profil
   */
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => { 
        this.previewImage = e.target.result; // Conversion en Base64 pour l'aperçu et sauvegarde
      };
      reader.readAsDataURL(file);
    }
  }

  /**
   * Enregistre les modifications du profil (Nom, Prénom, Bio, Photo)
   */
  onSubmit(): void {
    if (this.profileForm.invalid) return;
    this.isSaving = true;

    const raw = this.profileForm.getRawValue();

    // Normalisation du téléphone : ajouter +216 avant de sauvegarder sur le serveur
    const telephone = raw.telephone
      ? (raw.telephone.startsWith('+216') ? raw.telephone : `+216 ${raw.telephone}`)
      : '';

    const updatedData: Partial<User> = {
      ...raw,
      telephone,
      avatar: this.previewImage || undefined
    };

    this.authService.updateUser(updatedData).subscribe({
      next: (user: User) => {
        this.currentUser = user;
        // Mise à jour de l'affichage (on retire à nouveau le +216 pour l'utilisateur)
        const tel = (user.telephone || '').replace(/^\+216\s?/, '').trim();
        this.profileForm.patchValue({
          prenom:    user.prenom,
          nom:       user.nom,
          email:     user.email,
          telephone: tel,
          bio:       user.bio || ''
        });
        this.isSaving = false;
        this.successMessage = 'Profil mis à jour avec succès !';
        setTimeout(() => this.successMessage = '', 3000); // Efface le message après 3s
      },
      error: () => { 
        this.isSaving = false; 
        alert('Erreur lors de la sauvegarde.');
      }
    });
  }

  // --- GESTION DU MOT DE PASSE ---

  openPasswordModal():  void { 
    this.showPasswordModal = true; 
    this.passwordForm.reset(); 
    this.passwordError = ''; 
    this.passwordSuccess = ''; 
  }

  closePasswordModal(): void { this.showPasswordModal = false; }

  /**
   * Valide et change le mot de passe de l'utilisateur
   */
  onChangePassword(): void {
    if (this.passwordForm.invalid) return;
    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;

    // Vérifications de sécurité côté client
    if (newPassword !== confirmPassword) {
      this.passwordError = 'Les mots de passe ne correspondent pas.';
      return;
    }
    // Simulation simple de vérification du mot de passe actuel (si dispo dans l'objet user)
    if (currentPassword !== (this.currentUser as any)?.password) {
      this.passwordError = 'Mot de passe actuel incorrect.';
      return;
    }

    this.isSavingPassword = true;
    this.passwordError = '';

    this.authService.updateUser({ password: newPassword } as any).subscribe({
      next: () => {
        this.isSavingPassword = false;
        this.passwordSuccess = 'Mot de passe modifié avec succès !';
        setTimeout(() => this.closePasswordModal(), 2000);
      },
      error: () => {
        this.isSavingPassword = false;
        this.passwordError = 'Erreur lors de la modification.';
      }
    });
  }

  // --- SUPPRESSION DE COMPTE ---

  openDeleteModal():  void { this.showDeleteModal = true; this.deleteConfirmText = ''; }
  closeDeleteModal(): void { this.showDeleteModal = false; }

  /**
   * Supprime définitivement le compte utilisateur
   */
  onDeleteAccount(): void {
    // Sécurité : l'utilisateur doit taper "SUPPRIMER" pour confirmer
    if (this.deleteConfirmText !== 'SUPPRIMER') return;
    
    this.isDeletingAccount = true;
    this.authService.deleteAccount().subscribe({
      next: () => {
        this.isDeletingAccount = false;
        this.authService.logout(); // Déconnexion automatique après suppression
      },
      error: () => { this.isDeletingAccount = false; }
    });
  }

  // Récupère les initiales pour l'avatar par défaut
  getInitials(user: User): string {
    return `${user.prenom[0]}${user.nom[0]}`.toUpperCase();
  }
}