import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: 'admin' | 'prestataire' | 'client';
  avatar?: string | null;
  telephone?: string;
  bio?: string;
}

export interface Service {
  id: number;
  titre: string;
  description: string;
  prix: number;
  unite: string;
  categorie: string;
  ville: string;
  prestataireId: number;
  noteMoyenne: number;
  nbAvis: number;
  disponibilite: string;
  image: string;
}

export interface Category {
  id?: number;
  name: string;
  description?: string;
  icon?: string;
}

/**
 * SERVICE D'ADMINISTRATION
 * Ce service centralise toutes les opérations réservées aux administrateurs :
 * gestion des utilisateurs (rôles), des services et des catégories de la plateforme.
 */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private base = '/api';

  constructor(private http: HttpClient) {}

  /**
   * Récupère la liste complète des utilisateurs de la plateforme
   */
  getUsers():    Observable<User[]>    { return this.http.get<User[]>(`${this.base}/users`); }

  /**
   * Récupère la liste complète des annonces de services
   */
  getServices(): Observable<Service[]> { return this.http.get<Service[]>(`${this.base}/services`); }

  /**
   * Récupère toutes les catégories de services disponibles
   */
  getCategories():               Observable<Category[]> { return this.http.get<Category[]>(`${this.base}/categories`); }

  /**
   * Ajoute une nouvelle catégorie de service
   */
  createCategory(cat: Category): Observable<Category>   { return this.http.post<Category>(`${this.base}/categories`, cat); }

  /**
   * Supprime une catégorie de service par son identifiant
   */
  deleteCategory(id: number):    Observable<void>       { return this.http.delete<void>(`${this.base}/categories/${id}`); }

  /**
   * Modifie le rôle d'un utilisateur (ex: promouvoir en prestataire ou rétrograder en client)
   */
  updateUserRole(userId: number | string, role: 'prestataire' | 'client'): Observable<User> {
    return this.http.patch<User>(`${this.base}/users/${userId}`, { role });
  }
}