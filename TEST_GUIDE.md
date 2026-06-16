# 🧪 Guide de test - Mise à jour dynamique du tableau de bord

## 🎯 Objectif du test
Vérifier que le tableau de bord se met automatiquement à jour lorsqu'un prestataire confirme une réservation.

---

## 📋 Prérequis

✅ Backend lancé : `json-server --watch db.json --port 3000`  
✅ Frontend lancé : `npm start` sur `http://localhost:4200`  
✅ Navigateur ouvert (Chrome recommandé)

---

## 🔐 Étape 1 : Connexion prestataire

1. Ouvrir `http://localhost:4200/login`
2. Utiliser les identifiants suivants :
   - **Email** : `ali@example.com`
   - **Mot de passe** : `password123`
3. Cliquer sur "Se connecter"

> **Compte de test** : Ali Ben Salem (Prestataire - Plomberie)

---

## 📊 Étape 2 : Observer le tableau de bord initial

1. Aller sur `http://localhost:4200/dashboard`
2. **Noter les statistiques actuelles** :
   - Revenus ce mois : _____ DT
   - Réservations ce mois : _____
   - Note moyenne : _____

3. **Observer les graphiques** :
   - Graphique linéaire (revenus mensuels)
   - Camembert (répartition des réservations)
   - Donut (fidélisation clients)

4. **Prendre une capture d'écran** (optionnel) pour comparer après

---

## 🔄 Étape 3 : Confirmer une réservation

### Option A : Ouvrir dans un nouvel onglet (recommandé)

1. **Clic droit** sur "Mes réservations" dans le menu → "Ouvrir dans un nouvel onglet"
2. Dans le nouvel onglet, chercher une réservation avec le statut **"En attente"**
3. Cliquer sur le bouton **"Confirmer"** 
4. **Retourner immédiatement** à l'onglet du tableau de bord

### Option B : Navigation normale

1. Cliquer sur "Mes réservations" dans le menu
2. Chercher une réservation avec le statut **"En attente"**
3. Cliquer sur **"Confirmer"**
4. Retourner au tableau de bord via le menu

---

## ✨ Étape 4 : Vérifier la mise à jour automatique

### Ce qui DOIT se mettre à jour automatiquement :

✅ **Compteur "Revenus ce mois"** → Augmente du montant de la réservation  
✅ **Graphique en camembert** → Barre "Confirmé" augmente, "En attente" diminue  
✅ **Graphique linéaire** → Point du mois actuel augmente (si applicable)  
✅ **Notifications** → Nouvelle notification peut apparaître  

### Timing attendu :
- ⚡ **Immédiat** (< 1 seconde après le retour au dashboard)
- 🔄 **Aucun rechargement de page nécessaire**

---

## 🐛 En cas de problème

### Le dashboard ne se met pas à jour ?

1. **Vérifier la console** (F12 → Console)
   - Rechercher des erreurs JavaScript
   - Vérifier que `bookingStatusChanged$` est bien déclenché

2. **Vérifier le backend**
   - Terminal json-server doit afficher : `PATCH /bookings/:id`
   - Status doit être 200 (succès)

3. **Rafraîchir manuellement**
   - F5 sur le dashboard
   - Les nouvelles données doivent apparaître

### Les réservations n'apparaissent pas ?

- Vérifier que le compte prestataire a bien des services créés
- Vérifier que des clients ont effectué des réservations
- Consulter `db.json` → section `bookings`

---

## 📸 Captures d'écran recommandées

Pour la présentation LinkedIn, capturez :

1. **Dashboard initial** (avant confirmation)
2. **Page "Mes réservations"** avec une réservation "En attente"
3. **Dashboard après confirmation** (montrer l'augmentation)
4. **Graphique avant/après** (montage côte à côte)

---

## 🎬 Scénario de démonstration vidéo (optionnel)

1. **Intro** : "Voici le tableau de bord d'un prestataire"
2. **Navigation** : "Je vais confirmer une réservation en attente"
3. **Action** : Cliquer sur "Confirmer"
4. **Retour** : Revenir au dashboard
5. **Effet visuel** : Montrer les chiffres qui changent
6. **Conclusion** : "Les données se mettent à jour en temps réel !"

Durée idéale : 30-45 secondes

---

## ✅ Checklist de validation

- [ ] Backend et frontend lancés
- [ ] Connexion avec compte prestataire réussie
- [ ] Tableau de bord affiché avec statistiques
- [ ] Au moins 1 réservation "En attente" existe
- [ ] Confirmation de réservation effectuée
- [ ] Dashboard mis à jour automatiquement
- [ ] Aucune erreur dans la console
- [ ] Graphiques recalculés correctement

---

## 📊 Données de test disponibles

### Prestataires dans db.json :

| ID | Nom              | Email                | Service principal          |
|----|------------------|----------------------|----------------------------|
| 2  | Ali Ben Salem    | ali@example.com      | Plomberie                  |
| 4  | Sonia Mansour    | sonia@example.com    | Cours de mathématiques     |
| 5  | Karim Zghal      | karim@example.com    | Chef à domicile            |
| 9  | Sami Karray      | sami@example.com     | Informatique               |

### Réservations de test :

Consulter la section `bookings` dans `db.json` pour voir les réservations existantes avec différents statuts.

---

🎉 **Bonne chance avec vos tests !**
