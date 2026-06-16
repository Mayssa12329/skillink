# 📘 Documentation Frontend Skillink : Architecture & Fonctionnement

Ce document explique en détail l'architecture du frontend du projet **Skillink**, développé avec **Angular 16**. Il est conçu pour vous aider à comprendre chaque partie du code et à répondre aux questions du jury.

---

## 1. 🏗️ Architecture Globale : SPA & Angular

Le projet utilise une architecture **SPA (Single Page Application)**.
- **Le concept** : Contrairement aux sites classiques, la page ne se recharge jamais complètement. Seuls les composants nécessaires sont mis à jour dynamiquement.
- **Framework** : Angular, un framework "opinionated" (structuré) basé sur TypeScript.
- **Pattern** : **Component-Based Architecture**. L'application est un arbre de composants réutilisables.

### Flux de données (Data Flow)
1. **Template (HTML)** : Définit la vue.
2. **Component (TS)** : Gère la logique de la vue et les données.
3. **Service (TS)** : Gère les appels API et le partage de données entre composants.
4. **Modèles (Interfaces)** : Définissent la structure des objets (User, Service, etc.).

---

## 2. 📂 Structure des Dossiers (File by File)

### `src/app/core/` (Le cœur du système)
C'est ici que l'on place les éléments qui ne sont instanciés **qu'une seule fois** (Singleton).
- **`guards/`** : Fichiers qui protègent les routes (ex: `AuthGuard` empêche un utilisateur non connecté d'accéder au dashboard).
- **`interceptors/`** : `auth.interceptor.ts` intercepte chaque requête HTTP pour ajouter automatiquement le token JWT dans les headers.
- **`services/`** :
  - `auth.service.ts` : Gère la connexion, l'inscription et l'état de l'utilisateur actuel (`BehaviorSubject`).
  - `service.service.ts` : Gère le CRUD des services proposés sur la plateforme.
- **`models/`** : Interfaces TypeScript (ex: `user.model.ts`) pour garantir le typage et éviter les erreurs.

### `src/app/shared/` (Éléments réutilisables)
Contient ce qui est utilisé partout dans l'application.
- **`navbar/` & `footer/`** : Les composants de navigation présents sur toutes les pages.
- **`shared.module.ts`** : Regroupe et exporte les modules communs (CommonModule, FormsModule) pour éviter de les importer 10 fois.

### `src/app/pages/` (Les vues principales)
Chaque dossier correspond à une route (URL) spécifique.
- `home/` : Page d'accueil.
- `explorer/` : Recherche de services.
- `login/` / `register/` : Formulaires d'authentification.
- `profil/` : Gestion du compte utilisateur.

### `src/app/admin/` (Module d'administration)
Un module séparé (Lazy-loaded) pour les administrateurs.
- `categories/` : Gestion des catégories de services.
- `users/` : Gestion des utilisateurs et de leurs rôles.

---

## 3. 🔑 Mots-clés et Concepts Techniques

| Mot-clé | Explication Simple |
| :--- | :--- |
| **TypeScript** | Version de JavaScript "robuste" qui ajoute des types (String, Number) pour éviter les bugs. |
| **Observable (RxJS)** | Un flux de données asynchrone. On "s'abonne" (`subscribe`) pour recevoir les données quand elles arrivent (ex: réponse API). |
| **BehaviorSubject** | Un type d'Observable qui garde en mémoire la dernière valeur envoyée (très utile pour l'utilisateur connecté). |
| **Injection de Dépendance** | Le fait de passer un service au constructeur d'un composant (ex: `constructor(private auth: AuthService)`) pour pouvoir l'utiliser. |
| **Interpolation `{{ }}`** | Afficher une variable TypeScript directement dans le code HTML. |
| **Directives (`*ngIf`, `*ngFor`)** | `*ngIf` affiche un élément seulement si une condition est vraie. `*ngFor` répète un élément pour chaque item d'une liste. |
| **Reactive Forms** | Méthode pour gérer les formulaires de manière programmatique et valider les données en temps réel. |

---

## 4. ⚙️ Fonctionnalités Clés expliquées

### 🔐 Authentification (AuthService)
L'application utilise un **Token JWT** (ici simulé). 
1. L'utilisateur se connecte.
2. Le service enregistre le token et les infos utilisateur dans le `localStorage`.
3. Le `currentUserSubject` (BehaviorSubject) prévient toute l'application que l'utilisateur est connecté.
4. La Navbar change automatiquement pour afficher le profil au lieu de "Connexion".

### 🛡️ Sécurité des Routes (Guards)
Si vous essayez d'aller sur `/admin` sans être admin, le `AdminGuard` vérifie votre rôle dans le `AuthService`. Si vous n'avez pas les droits, il vous redirige vers l'accueil.

### 🔌 Communication avec le Backend (HttpClient)
Toutes les données viennent d'un serveur (ou `db.json`). Angular utilise le module `HttpClient` pour faire des requêtes `GET`, `POST`, `PATCH` ou `DELETE`.

---

## 5. 🎤 Questions Possibles du Jury & Réponses

**Q : Pourquoi avoir utilisé Angular plutôt que du HTML/JS classique ?**
> **R :** Angular permet de créer une application modulaire et scalable. Grâce au système de composants et à l'injection de dépendances, le code est plus facile à maintenir, à tester et à faire évoluer.

**Q : C'est quoi un "Lazy Loading" (utilisé pour le module Admin) ?**
> **R :** C'est une technique d'optimisation. Le code de la partie Admin n'est chargé par le navigateur que si l'utilisateur clique vraiment sur le lien Admin. Cela rend le chargement initial de l'application plus rapide.

**Q : Comment gérez-vous l'état de l'utilisateur (savoir s'il est connecté) ?**
> **R :** J'utilise un `BehaviorSubject` dans le `AuthService`. C'est un service partagé (Singleton) qui diffuse l'état de l'utilisateur à tous les composants (comme la Navbar) en temps réel.

**Q : À quoi sert l'intercepteur HTTP dans votre projet ?**
> **R :** Il sert à centraliser la logique d'envoi du token de sécurité. Au lieu d'ajouter manuellement le token à chaque appel API, l'intercepteur le fait automatiquement pour nous sur chaque requête sortante.

---

*Document préparé pour la soutenance Skillink. Bonne chance !* 🚀
