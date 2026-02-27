# 🧪 Guide de Tests Manuels - FinanceOS

Ce document liste les scénarios de tests manuels à effectuer pour valider le bon fonctionnement de l'application **FinanceOS**.

## 1. Landing Page & Navigation
- **Accès** : Ouvrir `http://localhost:8080/`.
- **Vérification** :
  - [ ] Le titre est bien "FinanceOS".
  - [ ] Pas de badge "Gemini" (retiré en phase 16).
  - [ ] Le bouton "Connexion" redirige vers `/login`.
  - [ ] Le lien "Projet Académique" redirige vers `/about`.

## 2. Authentification (Mock)
- **Inscription** :
  - Aller sur `/register`.
  - Créer un compte (ex: `test@test.com` / `password`).
  - Vérifier la redirection vers le Dashboard.
- **Connexion** :
  - Se déconnecter.
  - Se reconnecter avec les identifiants créés.

## 3. Dashboard (`/dashboard`)
- **Widgets** : Vérifier la présence des cartes (Comptes, Budgets, Épargne).
- **Export Drive** :
  - Cliquer sur le bouton "Exporter vers Drive".
  - Vérifier le message de succès (Mode Mock : "Simulation d'upload...").

## 4. Assistant IA (`/ai`)
- **Accès** : Via le menu "Assistant IA".
- **Interaction** :
  - Taper : "Je veux épargner pour un voyage".
  - Cliquer sur "Demander à l'IA".
- **Validation (Human-in-the-Loop)** :
  - [ ] Une carte de suggestion apparaît.
  - [ ] Cliquer sur "Valider cette action".
  - [ ] Vérifier que l'action est confirmée (Message flash vert).

## 5. Simulateur DAB (`/dab`)
- **Test Simple** :
  - Entrer un montant (ex: `130`).
  - Valider.
  - Vérifier la distribution (ex: 1x100, 1x20, 1x10).
- **Cas d'erreur** :
  - Entrer un montant invalide (ex: `-50`).
  - Vérifier le message d'erreur.

## 6. Budgets (`/budgets`)
- **Création** :
  - Ajouter un budget "Alimentation" de 500€.
  - Vérifier qu'il apparaît dans la liste avec une jauge vide.

## 7. Google Calendar (Mock)
- **Action** :
  - Aller dans "Tâches" (`/tasks`).
  - Créer une tâche avec une date.
  - Cliquer sur "Ajouter au Calendrier".
- **Vérification** :
  - Vérifier le fichier de logs `data/mock_google/calendar.json` (si en mode mock).
  - Vérifier le message de confirmation dans l'UI.

---

**Note** : En mode "Mock" (par défaut si pas de clés API), toutes les interactions externes (Google, Gemini) sont simulées pour garantir la stabilité de la démo.
