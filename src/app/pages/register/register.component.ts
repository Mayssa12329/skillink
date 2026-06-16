import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * VALIDATEUR PERSONNALISÉ
 * Vérifie que le mot de passe et sa confirmation sont identiques.
 */
export function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordMismatch: true }; // Les mots de passe ne correspondent pas
  }
  return null;
}

/**
 * COMPOSANT PAGE D'INSCRIPTION
 * Permet aux nouveaux utilisateurs de créer un compte (Client ou Prestataire).
 * Inclut des validations de formulaire et une vérification de correspondance de mot de passe.
 */
@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {

  // Définition du formulaire réactif avec ses validations
  form: FormGroup = this.fb.group({
    nom:             ['', Validators.required],
    prenom:          ['', Validators.required],
    // Validation du téléphone tunisien (8 chiffres, avec ou sans +216)
    telephone:       ['', [Validators.required, Validators.pattern(/^(\+216\s?)?[0-9]{8}$/)]],
    email:           ['', [Validators.required, Validators.email]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
    role:            ['client', Validators.required]  // Rôle choisi : 'client' ou 'prestataire'
  }, { validators: passwordMatchValidator }); // Application du validateur de mot de passe

  erreur = ''; // Stocke le message d'erreur en cas d'échec de l'inscription

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  /**
   * Envoie les données d'inscription au service Auth
   */
  onSubmit() {
    // Si le formulaire est invalide (champs manquants ou erreurs), on s'arrête là
    if (this.form.invalid) return;

    // Appel au service pour enregistrer le nouvel utilisateur dans la base
    this.auth.register(this.form.value).subscribe({
      next: () => {
        // En cas de succès, on redirige l'utilisateur vers la page de connexion
        this.router.navigate(['/login']);
      },
      error: () => {
        this.erreur = 'Erreur lors de l\'inscription. Veuillez réessayer.';
      }
    });
  }
}