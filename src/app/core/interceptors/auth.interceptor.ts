import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * INTERCEPTEUR HTTP
 * Ce fichier intercepte TOUTES les requêtes qui sortent de l'application vers le serveur.
 * Il sert principalement à injecter le Token d'authentification automatiquement dans les headers.
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  /**
   * Méthode qui intercepte la requête
   */
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // 1. On récupère le token depuis le service Auth
    const token = this.authService.getToken();

    // 2. Si un token existe, on clone la requête pour y ajouter le header Authorization
    if (token) {
      const cloned = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
      // 3. On envoie la requête modifiée
      return next.handle(cloned);
    }
    
    // Si pas de token, on envoie la requête telle quelle
    return next.handle(req);
  }
}