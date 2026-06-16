import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

/**
 * SERVICE D'AUTHENTIFICATION
 * Ce service gère tout ce qui concerne l'utilisateur : connexion, inscription, déconnexion
 * et le stockage des informations de l'utilisateur.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl  = `${environment.apiUrl}/auth`;
  private usersUrl = `/api/users`;

  // Le BehaviorSubject permet de diffuser l'utilisateur actuel à toute l'application.
  // Si l'utilisateur change (connexion/déconnexion), tous les composants abonnés sont avertis.
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Au démarrage, on regarde si un utilisateur est déjà enregistré dans le navigateur (LocalStorage)
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  /**
   * Connexion de l'utilisateur
   * Vérifie l'email et le mot de passe dans la base de données
   */
  login(email: string, password: string): Observable<User> {
    return this.http.get<User[]>(`${this.usersUrl}?email=${email}`).pipe(
      map(users => {
        const user = users.find(u => u.email === email && (u as any).password === password);
        if (!user) throw new Error('Email ou mot de passe incorrect');
        // Si trouvé, on crée une session
        return this.setSession('mock-jwt-token', user);
      }),
      catchError(err => throwError(() => new Error(err.message || 'Email ou mot de passe incorrect')))
    );
  }

  /**
   * Enregistre le token et l'utilisateur dans le stockage local du navigateur
   */
  private setSession(token: string, user: User): User {
    localStorage.setItem('token', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user); // On diffuse l'information
    return user;
  }

  /**
   * Inscription d'un nouvel utilisateur
   */
  register(userData: Partial<User> & { password: string }): Observable<User> {
    const newUser = {
      prenom:   userData.prenom!,
      nom:      userData.nom!,
      email:    userData.email!,
      password: userData.password,
      role:     userData.role || 'client',
      avatar:   null,
      telephone: '',
      bio:      ''
    };
    return this.http.post<User>(`${this.usersUrl}`, newUser).pipe(
      map(saved => this.setSession('mock-jwt-token', saved)),
      catchError(err => throwError(() => new Error('Erreur lors de l\'inscription')))
    );
  }

  /**
   * Déconnexion : on vide le stockage local et on réinitialise l'utilisateur à null
   */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  // Méthodes utilitaires pour vérifier l'état ou le rôle de l'utilisateur
  getToken(): string | null { return localStorage.getItem('token'); }
  isLoggedIn(): boolean     { return !!this.getToken(); }
  getCurrentUser(): User | null { return this.currentUserSubject.value; }

  isAdmin():       boolean { return this.getCurrentUser()?.role === 'admin'; }
  isPrestataire(): boolean { return this.getCurrentUser()?.role === 'prestataire'; }
  isClient():      boolean { return this.getCurrentUser()?.role === 'client'; }

  /**
   * Mise à jour des informations du profil
   */
  updateUser(userData: Partial<User>): Observable<User> {
    const current = this.getCurrentUser();
    if (!current) return throwError(() => new Error('Utilisateur non connecté'));

    const updatedUser: User = { ...current, ...userData };

    return this.http.patch<User>(`${this.usersUrl}/${current.id}`, userData).pipe(
      tap(saved => this.setSession(this.getToken() || 'mock-token', { ...updatedUser, ...saved })),
      map(saved => ({ ...updatedUser, ...saved })),
      catchError(() => {
        this.setSession(this.getToken() || 'mock-token', updatedUser);
        return of(updatedUser);
      })
    );
  }

  /**
   * Suppression définitive du compte
   */
  deleteAccount(): Observable<void> {
    const current = this.getCurrentUser();
    if (!current) return throwError(() => new Error('Utilisateur non connecté'));

    return this.http.delete<void>(`${this.usersUrl}/${current.id}`).pipe(
      tap(() => this.logout()),
      catchError(() => {
        this.logout();
        return of(void 0);
      })
    );
  }
}