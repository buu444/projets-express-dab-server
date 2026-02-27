# Documentation du Code - Express DAB Server

Ce document détaille la structure technique du projet, fichier par fichier.

## 📂 Racine du Projet

- **`app.js`** : Point d'entrée de l'application. Initialise Express, configure les middlewares (Session, Helmet, EJS), connecte les routes et lance le serveur sur le port 8080.
- **`package.json`** : Définit les dépendances du projet (express, ejs, bcryptjs, etc.) et les scripts (start).

## 📂 Controllers (`/controllers`)
Les contrôleurs gèrent la logique métier entre les routes et les données.

- **`mainController.js`** : Gère la page d'accueil (`/`) et les erreurs 404.
- **`authController.js`** : Gère l'authentification (Login, Logout, Register). Vérifie les hashs bcrypt.
- **`dabController.js`** : Logique du Distributeur de Billets. Calcule la répartition optimale des billets.
- **`expenseController.js`** : Gestion des dépenses (Ajout, Liste, Export CSV). Interagit avec `categorizer.js` pour l'auto-catégorisation.
- **`budgetController.js`** : Gestion des budgets mensuels par catégorie.
- **`rulesController.js`** : Gestion des règles personnalisées de catégorisation.
- **`simulationController.js`** : Gère les scénarios de simulation financière.
- **`dashboardController.js`** : Agrège les données (Dépenses, Budgets, Forecast) pour afficher les KPIs et graphiques.
- **`forecastingController.js`** : Gère les prévisions financières (via module JS ou service Python).
- **`profileController.js`** : Gère l'édition du profil utilisateur (Nom, Mot de passe).
- **`adminController.js`** : Gère les fonctionnalités admin (Consultation des logs d'audit).
- **`trackingController.js`** : Gestion du suivi comportemental (Check-in quotidien, Prédictions).
- **`tasksController.js`** : CRUD des tâches de productivité + Time logging.
- **`oauthController.js`** : Gère l'authentification Google OAuth 2.0 (Flow manuel : Redirect -> Code -> Token -> User).

## 📂 Modules (`/modules`)
Bibliothèques internes réutilisables contenant la logique pure.

- **`expenses.js`** : CRUD pour les dépenses (lecture/écriture dans `expenses.xlsx` ou JSON).
- **`dab.js`** : Algorithme de calcul pour la distribution de billets.
- **`history.js`** : Gestion de l'historique des retraits DAB.
- **`categorizer.js`** : Moteur de prédiction de catégorie basé sur des mots-clés.
- **`forecasting.js`** : Logique de prévision (Moyenne mobile ou appel API Python).
- **`simulation.js`** : Moteur de simulation (Projection de solde avec scénarios).
- **`logger.js`** : Système de logging centralisé (écrit dans `audit.json`).
- **`advisor.js`** : Intelligence financière (Score de santé, détection d'anomalies, corrélations, **Score de Vie Global**).
- **`predictor.js`** : Modèle prédictif "White-box" pour l'état mental (Énergie, Motivation).
- **`productivity.js`** : Calcul des KPIs de productivité (Focus, Complétion, Régularité).

## 📂 Data (`/data`)
 stockage des données au format JSON (Base de données fichier).

- **`users.json`** : Liste des utilisateurs (Login, Hash MDP, Rôle).
- **`audit.json`** : Logs de sécurité et d'actions critiques.
- **`budgets.json`** : Allocations budgétaires par utilisateur et catégorie.
- **`categories.json`** : Liste statique des catégories de dépenses.
- **`category_rules.json`** : Règles de mappage (Mot-clé -> Catégorie).
- **`history.json`** : Historique des retraits DAB.
- **`tracking.json`** : Logs quotidiens de bien-être (Énergie, Motivation, Addictions).
- **`tasks.json`** : Tâches de productivité (Titre, Priorité, Deadline, Statut).
- **`time_logs.json`** : Logs de temps passé sur chaque tâche.
- **`expenses.xlsx`** : (Legacy) Stockage des dépenses (migré ou utilisé parallèlement).

## 📂 Views (`/views`)
Templates EJS pour le rendu HTML.

- **Structure** :
  - **`partials/`** : Fragments réutilisables (`header.ejs` pour la nav, `footer.ejs`).
  - **`dashboard/`** : Vue principale avec graphiques et KPIs.
  - **`expenses/`** : Formulaires d'ajout et tableaux de liste.
  - **`budgets/`** : Jauges de budget et formulaires de définition.
  - **`simulation/`** : Interface du simulateur.
  - **`admin/`** : Visualisation des logs.
  - **`profile/`** : Édition de compte.
  - **`tracking/`** : Journal de bord comportemental.
  - **`tasks/`** : Gestion des tâches et time tracking.
  - **`register.ejs`, `login.ejs`** : Pages d'auth.

## 📂 Middleware (`/middleware`)
- **`auth.js`** : Vérifie si un utilisateur est connecté avant d'accéder à une route privée.
- **`global.js`** : Middleware global (variables locales pour les vues, flash messages).

## 📂 Routes (`/routes`)
- **`index.js`** : Routeur principal, délègue aux contrôleurs ou sous-routeurs.
- **`admin.js`** : Routes protégées pour l'administration.
- **`expenses.js`** : Routes dédiées aux dépenses (optionnel si intégré dans index).

## 🔐 Sécurité & Authentification
Le projet supporte deux méthodes de connexion :
1.  **Classique** : Email/Mot de passe (stocké haché avec bcrypt).
2.  **OAuth 2.0 (Google)** :
    - Flux "Authorization Code" implémenté manuellement via `oauthController`.
    - Protection CSRF via paramètre `state`.
    - Minimisation des données : Seuls l'email, le nom et l'avatar sont récupérés.
    - Séparation des rôles : Tout utilisateur Google est "user" par défaut (pas d'admin automatique).

## 📂 Services
- **`ai_service/`** : Dossier contenant le micro-service Python (FastAPI) pour les prévisions avancées.
