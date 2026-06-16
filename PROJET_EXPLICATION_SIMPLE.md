# 📱 SKILLINK - Explication Simple du Projet

## 🎯 C'est quoi Skillink ?

**Skillink** est une **plateforme web** qui connecte des **personnes qui ont besoin de services** avec des **professionnels qui offrent ces services**.

### Exemple concret :
- 🔧 Vous avez un robinet qui fuit ? → Trouvez un plombier près de chez vous
- 📚 Votre enfant a besoin de cours de maths ? → Trouvez un professeur
- 🍽️ Vous voulez un chef à domicile ? → Réservez un cuisinier professionnel

**En résumé** : C'est comme un "Airbnb" ou "Uber", mais pour tous types de services locaux !

---

## 👥 Qui utilise Skillink ?

### 1️⃣ **Les Clients** 🛍️
Ce sont les personnes qui **cherchent un service**.

**Ce qu'ils peuvent faire** :
- ✅ Chercher des services sur une carte interactive
- ✅ Filtrer par ville, catégorie, prix, et note
- ✅ Réserver un service en ligne
- ✅ Payer directement sur la plateforme
- ✅ Laisser des avis et des notes
- ✅ Contacter les prestataires par messagerie

### 2️⃣ **Les Prestataires** 💼
Ce sont les **professionnels qui offrent leurs services**.

**Ce qu'ils peuvent faire** :
- ✅ Créer un profil professionnel
- ✅ Publier leurs services (description, prix, disponibilité)
- ✅ Recevoir des réservations
- ✅ Confirmer ou annuler des demandes
- ✅ Suivre leurs revenus sur un tableau de bord
- ✅ Répondre aux messages des clients

### 3️⃣ **L'Administrateur** 👨‍💼
C'est la personne qui **gère la plateforme**.

**Ce qu'il peut faire** :
- ✅ Gérer les utilisateurs (clients et prestataires)
- ✅ Gérer les catégories de services
- ✅ Voir les statistiques de la plateforme
- ✅ Modérer les avis et les services

---

## 🛠️ Technologies utilisées (Expliquées simplement)

### 🎨 **Frontend** (Ce que vous voyez à l'écran)

| Technologie | C'est quoi ? | Pourquoi on l'utilise ? |
|-------------|--------------|-------------------------|
| **Angular 16** | Un framework JavaScript pour créer des sites web modernes | Pour créer une application rapide et interactive, comme une vraie application mobile |
| **TypeScript** | Une version améliorée de JavaScript | Pour écrire du code plus propre et éviter les bugs |
| **HTML/CSS** | Les langages de base du web | HTML = Structure de la page, CSS = Design et couleurs |
| **SCSS** | CSS amélioré | Pour écrire du CSS plus facilement et plus organisé |
| **Leaflet** | Bibliothèque de cartes interactives | Pour afficher la carte avec les services (comme Google Maps) |
| **Chart.js** | Bibliothèque de graphiques | Pour créer les graphiques de revenus et statistiques |

### 🗄️ **Backend** (Ce qui se passe derrière les coulisses)

| Technologie | C'est quoi ? | Pourquoi on l'utilise ? |
|-------------|--------------|-------------------------|
| **JSON Server** | Un serveur de données simple | Pour stocker et gérer les données (utilisateurs, services, réservations) |
| **Node.js** | Environnement pour exécuter du JavaScript côté serveur | Pour faire fonctionner JSON Server |
| **API REST** | Un moyen standard de communiquer entre le frontend et le backend | Pour envoyer et recevoir des données (comme demander la liste des services) |

### 🔗 **Autres outils**

| Technologie | C'est quoi ? | Pourquoi on l'utilise ? |
|-------------|--------------|-------------------------|
| **RxJS** | Bibliothèque pour gérer les événements en temps réel | Pour mettre à jour l'interface automatiquement (sans rafraîchir la page) |
| **Font Awesome** | Bibliothèque d'icônes | Pour afficher de jolies icônes (🔍 📅 💰 ⭐) |
| **Git** | Système de gestion de versions | Pour sauvegarder le code et travailler en équipe |

---

## 🏗️ Architecture du projet (Version simplifiée)

```
┌─────────────────────────────────────────────────────────────┐
│                    NAVIGATEUR WEB                           │
│  (Chrome, Firefox, Safari...)                               │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │         ANGULAR (Frontend)                          │  │
│  │                                                     │  │
│  │  📄 Pages :                                         │  │
│  │    - Accueil                                        │  │
│  │    - Explorer (Carte des services)                  │  │
│  │    - Mon profil                                     │  │
│  │    - Mes réservations                               │  │
│  │    - Tableau de bord (prestataire)                  │  │
│  │    - Messagerie                                     │  │
│  │    - Admin                                          │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ▲
                            │ Requêtes HTTP (API REST)
                            │ (GET, POST, PUT, DELETE)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                JSON SERVER (Backend)                        │
│  Port: 3000                                                 │
│                                                             │
│  📊 Endpoints :                                             │
│    - /users      → Liste des utilisateurs                   │
│    - /services   → Liste des services                       │
│    - /bookings   → Liste des réservations                   │
│    - /messages   → Messagerie                               │
│    - /categories → Catégories                               │
│                                                             │
│  💾 Stockage : db.json (fichier JSON)                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Structure des fichiers (Simplifié)

```
Skillink/
│
├── 📂 src/                    ← Code source de l'application
│   ├── 📂 app/                ← Application Angular
│   │   ├── 📂 pages/          ← Les pages du site
│   │   │   ├── home/          ← Page d'accueil
│   │   │   ├── explorer/      ← Page de recherche + carte
│   │   │   ├── dashboard/     ← Tableau de bord prestataire
│   │   │   ├── profile/       ← Page profil utilisateur
│   │   │   └── ...
│   │   │
│   │   ├── 📂 core/           ← Logique centrale
│   │   │   ├── models/        ← Structures de données (User, Service, etc.)
│   │   │   └── services/      ← Communication avec le backend
│   │   │
│   │   └── 📂 shared/         ← Composants réutilisables
│   │
│   └── 📂 assets/             ← Images, icônes, styles
│
├── 📄 db.json                 ← Base de données (format JSON)
├── 📄 package.json            ← Liste des dépendances du projet
└── 📄 angular.json            ← Configuration Angular

```

---

## 🔄 Comment ça marche ? (Flux de données)

### Exemple : Un client réserve un service

```
1. CLIENT
   └─> Ouvre la page "Explorer"
       └─> Cherche "Plomberie" à "Tunis"

2. FRONTEND (Angular)
   └─> Envoie une requête au backend
       GET http://localhost:3000/services

3. BACKEND (JSON Server)
   └─> Lit le fichier db.json
       └─> Retourne la liste des services

4. FRONTEND (Angular)
   └─> Reçoit les données
       └─> Filtre les services (Plomberie + Tunis)
       └─> Affiche les résultats sur la carte

5. CLIENT
   └─> Clique sur "Réserver"
       └─> Remplit le formulaire (date, heure)
       └─> Valide

6. FRONTEND (Angular)
   └─> Envoie une requête au backend
       POST http://localhost:3000/bookings
       Body: { clientId, serviceId, date, time, status: "En attente" }

7. BACKEND (JSON Server)
   └─> Enregistre la réservation dans db.json

8. FRONTEND (Angular)
   └─> Affiche un message de confirmation
       └─> Redirige vers "Mes réservations"

9. PRESTATAIRE
   └─> Reçoit une notification
       └─> Peut confirmer ou annuler la réservation
```

---

## 🎨 Fonctionnalités principales

### 1. **Carte interactive** 🗺️
- Affiche tous les services sur une carte (Leaflet)
- Marqueurs cliquables avec popup d'information
- Filtrage par ville → La carte se recentre automatiquement

### 2. **Système de filtres** 🔍
- Recherche par mot-clé
- Filtre par ville, catégorie, prix, note
- Filtre par disponibilité (maintenant, cette semaine, ce weekend)

### 3. **Réservation en ligne** 📅
- Formulaire de réservation simple
- Calcul automatique du prix total
- Confirmation instantanée

### 4. **Tableau de bord prestataire** 📊
- Statistiques en temps réel (revenus, réservations, note moyenne)
- Graphiques Chart.js (revenus mensuels, répartition des activités)
- Mise à jour automatique (RxJS) quand on confirme une réservation

### 5. **Messagerie intégrée** 💬
- Communication directe entre clients et prestataires
- Notifications en temps réel
- Historique des conversations

### 6. **Système d'avis** ⭐
- Les clients peuvent noter les prestataires (1 à 5 étoiles)
- Laisser un commentaire
- Calcul automatique de la note moyenne

### 7. **Panel Admin** 👨‍💼
- Gestion des utilisateurs
- Gestion des catégories de services
- Statistiques globales de la plateforme

---

## 🚀 Comment lancer le projet ?

### Prérequis
- ✅ Node.js installé
- ✅ npm (gestionnaire de paquets)
- ✅ json-server installé globalement

### Commandes

```bash
# 1. Lancer le backend (port 3000)
json-server --watch db.json --port 3000

# 2. Lancer le frontend (port 4200)
npm start

# 3. Ouvrir le navigateur
http://localhost:4200
```

---

## 💡 Points forts du projet

### 1. **Architecture moderne** 🏗️
- Frontend et Backend séparés (architecture découplée)
- API REST standard
- Code organisé et modulaire

### 2. **Interface utilisateur intuitive** 🎨
- Design moderne et responsive (fonctionne sur mobile)
- Navigation fluide (Single Page Application)
- Expérience utilisateur optimisée

### 3. **Temps réel** ⚡
- Mise à jour automatique du tableau de bord
- Pas besoin de rafraîchir la page
- Notifications instantanées

### 4. **Géolocalisation** 📍
- Carte interactive avec Leaflet
- Recherche par proximité
- Affichage des distances

### 5. **Gestion complète** 🛠️
- Système de réservation
- Gestion des paiements (prix)
- Système d'avis et de notation
- Messagerie intégrée

---

## 📊 Technologies en chiffres

| Technologie | Version | Utilisation |
|-------------|---------|-------------|
| Angular     | 16.2    | Framework frontend principal |
| TypeScript  | 5.1     | Langage de programmation |
| Node.js     | -       | Environnement d'exécution |
| Leaflet     | 1.9.4   | Cartes interactives |
| Chart.js    | 4.5.1   | Graphiques et statistiques |
| RxJS        | 7.8     | Programmation réactive |

---

## 🎓 Ce que vous apprenez avec ce projet

1. ✅ **Développement Frontend** avec Angular
2. ✅ **API REST** et communication client-serveur
3. ✅ **Gestion d'état** avec RxJS
4. ✅ **Cartes interactives** avec Leaflet
5. ✅ **Visualisation de données** avec Chart.js
6. ✅ **Authentification** et gestion des rôles
7. ✅ **Design responsive** et UX moderne
8. ✅ **Architecture MVC** (Model-View-Controller)

---

## 🌟 Résumé en 3 points

1. **Skillink** = Plateforme de mise en relation entre clients et prestataires de services
2. **Technologies** = Angular (frontend) + JSON Server (backend) + Leaflet (carte)
3. **Fonctionnalités** = Recherche de services, réservation en ligne, tableau de bord, messagerie

---

## 📞 Use Cases (Cas d'utilisation)

### Scénario 1 : Client cherche un plombier
```
Client → Ouvre Skillink
       → Cherche "Plomberie" à "Tunis"
       → Voit 1 résultat : Ali Ben Salem (50 DT/heure, note 4.8⭐)
       → Clique sur "Réserver"
       → Choisit date et heure
       → Confirme → Réservation créée ✅
```

### Scénario 2 : Prestataire confirme une réservation
```
Prestataire → Se connecte au tableau de bord
            → Voit "0 DT de revenus ce mois"
            → Va dans "Mes réservations"
            → Voit 1 réservation "En attente" de 55 DT
            → Clique sur "Confirmer"
            → Retourne au tableau de bord
            → Voit "55 DT de revenus ce mois" ✅ (mis à jour automatiquement)
```

### Scénario 3 : Admin gère la plateforme
```
Admin → Se connecte au panel admin
      → Voit les statistiques : 12 utilisateurs, 7 services, 4 réservations
      → Crée une nouvelle catégorie "Cours de sport"
      → Ajoute une icône
      → Sauvegarde → Catégorie créée ✅
```

---

**🎉 Skillink : Simple, moderne, et efficace !**
