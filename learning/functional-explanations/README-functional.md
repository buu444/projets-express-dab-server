# Documentation Fonctionnelle - Express DAB Server

Ce document explique la logique métier, les fonctionnalités et l'architecture fonctionnelle du projet.

## 🌟 Logique Globale
L'application est un **Gestionnaire Financier Personnel** multi-utilisateurs. Elle permet de suivre ses finances, de prévoir ses dépenses, et de gérer son budget, tout en offrant une sécurité robuste (Auth, Audit).

L'architecture suit le modèle **MVC (Modèle-Vue-Contrôleur)** :
1.  **Modèle (Data/Modules)** : Gère les données brutes (JSON) et la logique pure (Algorithmes).
2.  **Vue (EJS)** : Affiche l'interface utilisateur.
3.  **Contrôleur** : Fait le lien, traite les requêtes HTTP, appelle les modules et rend les vues.

## 🚀 Fonctionnalités Existantes

### 1. Authentification & Sécurité
- **Inscription/Connexion** :
    - **Classique** : Email/Mot de passe.
    - **Google OAuth 2.0** : Connexion rapide et sécurisée sans mot de passe à retenir.
- **Sécurité** :
    - Mots de passe hashés (bcrypt).
    - Protection contre les attaques XSS/Headers (Helmet).
    - Sessions isolées et vérification stricte des tokens OAuth (State CSRF).
- **Gestion de Profil** : Modification autonome du nom et du mot de passe.

### 2. Gestion des Dépenses
- **Saisie** : Ajout manuel de dépenses (Montant, Description, Date).
- **Catégorisation IA** : Le système devine la catégorie (ex: "Uber" -> "Transport") grâce à un moteur de règles.
- **Export** : Téléchargement des données en CSV.

### 3. Budgets & Alertes
- **Définition** : L'utilisateur fixe un plafond par catégorie (ex: 300€ pour l'Alimentation).
- **Suivi** : Jauges visuelles (Vert/Orange/Rouge) indiquant la consommation du budget.
- **Reste à Vivre** : Calcul automatique du disponible global.

### 4. Distributeur de Billets (DAB)
- **Algorithme** : Calcule le nombre optimal de billets (10, 20, 50, etc.) pour un montant donné.
- **Historique** : Garde une trace des retraits effectués.

### 5. Prévisions & Simulation
- **Forecasting** : Estime les dépenses futures basées sur l'historique (Moyenne ou IA Python).
- **Simulateur** : Permet de créer des scénarios "What-If" (ex: "Et si je dépense 100€ de plus tous les mois ?") et de voir l'impact graphique.

### 6. Administration & Audit
- **Logs** : Enregistrement de toutes les actions critiques (Login, Ajout Dépense, Changement MDP) dans un fichier d'audit.
- **Vue Admin** : Interface dédiée pour consulter ces logs.

### 7. Intelligence Financière (Advisor)
- **Score de Santé** : Une note globale sur 100 calculée selon 4 critères :
  - *Respect du Budget* (40 pts)
  - *Taux d'Épargne* (30 pts)
  - *Usage du DAB* (10 pts)
  - *Stabilité des Dépenses* (20 pts)
- **Détection d'Anomalies** : L'IA surveille vos transactions et signale :
  - Les montants inhabituels (> 300€).
  - Les fréquences anormales (ex: > 10 transactions dans la même catégorie).
- **Corrélations Comportementales** : Croise vos données financières avec votre état mental (suivi via le module Tracking).
  - *Exemple* : Détecte si vos dépenses augmentent quand votre motivation baisse.
  - *Exemple* : Calcule le coût financier de vos rechutes (Tabac, etc.).

- **Score de Vie Global ⭐** :
  Synthèse de votre équilibre calculée selon la pondération suivante :
  - **40%** : Santé Financière (Budget, Épargne).
  - **30%** : Santé Mentale (Discipline, Énergie, Addictions).
  - **30%** : Productivité (Focus, Complétion de tâches).

### 8. Suivi Comportemental (Tracking)
- **Journal de Bord** : Check-in quotidien de votre état (Énergie, Motivation, Discipline, Humeur).
- **Addictions (Granulaire)** : 
  - *Tabac* : Nombre de cigarettes.
  - *PMO* : Fréquence quotidienne (0 = jour propre, 1 = écart, 2+ = binge).
  - *Écrans* : Temps en minutes (impact si > 4h).
- **Streaks** : Compteur de jours consécutifs sans rechute (PMO = 0, Tabac = 0).
- **Score Mental** : Note sur 100 reflétant votre discipline et constance.

### 9. Analytique Avancée & Prédiction
- **Modèle Prédictif (White-box)** :
  - *Hypothèse* : Vos actions d'hier (J-1) influencent votre état d'aujourd'hui (J).
  - *Règle Énergie* : Si Énergie Hier < 4, prédiction = Faible (Inertie de fatigue).
  - *Règle PMO (Granulaire)* :
    - 0x : Aucun impact.
    - 1x : Motivation -1 (écart mineur).
    - 2x+ : Motivation -3, Énergie -2 (brain fog, crash dopaminergique).
  - *Règle Écrans* : Si > 4h, Énergie -2 (fatigue mentale).
  - *Règle Discipline* : Si Discipline maintenue (Streak), bonus de momentum (+1).
- **Interface Dynamique** : Mises à jour en temps réel sans rechargement de page.

## ⚖️ Limites Éthiques & Précautions
1.  **Pas de Diagnostic Médical** : Ce système est un outil d'auto-réflexion (Quantified Self). Les scores "Anxieux" ou "Déprimé" sont des tags basés sur vos propres logs, pas des diagnostics cliniques.
2.  **Respect de la Vie Privée** : Les données sensibles (addictions) sont stockées localement (JSON) et ne quittent pas votre serveur.
3.  **Human in the Loop** : L'IA propose une estimation, mais c'est toujours VOUS qui validez la réalité via le check-in quotidien.

## 🧩 Rôles des Modules

- **Predictor** : Le Devin. Utilise l'historique pour estimer l'état futur selon des règles explicites.
- **Tracking Controller** : Le Coach. Gère le journal de bord et les addictions.
- **Advisor** : Le Consultant. Analyse les données brutes pour en extraire du sens (Score, Alertes, Corrélations).
- **Auth Controller** : Gardien de la porte. Gère qui entre.
- **Dashboard Controller** : Le Chef d'orchestre. Il ne gère pas de données propres, mais interroge tous les autres modules (Expenses, Budget, Forecast) pour construire une vue synthétique.
- **Logger** : Le Greffier. Note tout ce qui se passe pour la postérité.
- **Categorizer** : Le Bibliothécaire. Range automatiquement les livres (dépenses) dans les bons rayons.

## ⚠️ Limites Actuelles

1.  **Stockage JSON** : Les données sont stockées dans des fichiers JSON plats.
    - *Limite* : Performance dégradée avec beaucoup de données (plusieurs milliers d'utilisateurs/dépenses).
    - *Évolution* : Migrer vers une vraie base de données (SQLite, MongoDB, PostgreSQL).

2.  **Prévision IA** : Actuellement basique (Moyenne) ou nécessite un micro-service Python externe.
    - *Limite* : L'IA Python est un processus séparé à gérer.

3.  **Interface** : Rendue côté serveur (SSR avec EJS).
    - *Limite* : Moins réactif qu'une Single Page Application (React/Vue). Rechargement de page nécessaire à chaque action.

4.  **Exports** : PDF généré via capture d'écran client (html2canvas).
    - *Limite* : Qualité d'impression moyenne, pas de texte sélectionnable.

## 🔮 Pistes d'Extension
- **API REST** : Exposer les controllers via une API JSON pour une appli mobile.
- **Notifications** : Système d'alertes par email ou push.
- **Investissements** : Nouveau module pour suivre les placements.
