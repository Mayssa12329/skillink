import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * COMPOSANT DE CONNEXION (LOGIN)
 * Ce composant gère l'authentification des utilisateurs.
 * Il redirige l'utilisateur vers son espace dédié (Dashboard, Admin ou Explorer) en fonction de son rôle.
 */
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;       // Formulaire réactif pour capturer les identifiants
  errorMessage: string = '';  // Message d'erreur affiché en cas d'identifiants invalides

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService, 
    private router: Router
  ) {
    // Initialisation du formulaire avec des validateurs (email obligatoire et format correct)
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  /**
   * Tente de connecter l'utilisateur lors de la soumission du formulaire
   */
  onSubmit(): void {
    if (this.loginForm.invalid) return; // Arrêt si le formulaire est mal rempli

    const { email, password } = this.loginForm.value;
    
    this.authService.login(email, password).subscribe({
      next: () => {
        // Redirection intelligente basée sur le rôle de l'utilisateur
        if (this.authService.isPrestataire()) {
          this.router.navigate(['/dashboard']); // Espace prestataire
        } else if (this.authService.isAdmin()) {
          this.router.navigate(['/admin']);     // Panneau d'administration
        } else {
          this.router.navigate(['/explorer']);  // Vue client (recherche de services)
        }
      },
      error: () => {
        this.errorMessage = 'Email ou mot de passe incorrect. Veuillez réessayer.';
      }
    });
  }
}