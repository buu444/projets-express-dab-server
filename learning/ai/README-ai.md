# Documentation IA - Intégration Google & Architecture Dual-Mode 🧠

## 1. Vue Globale
Ce projet intègre une couche d'abstraction intelligente pour interagir avec les services Google (Calendar, Drive) de manière robuste. L'objectif est double :
1.  **Fonctionnalité** : Permettre à l'utilisateur de synchroniser sa vie financière et productive.
2.  **Pédagogie** : Démontrer une architecture capable de fonctionner sans dépendance externe critique (Mocking).

### Pourquoi connecter Calendar et Drive ?
- **Calendar** : Transforme les tâches abstraites ("Faire le budget") en blocs de temps concrets, améliorant le taux de réalisation (Productivité).
- **Drive** : Sécurise les données financières (Excel) dans le cloud personnel de l'utilisateur, garantissant la pérennité hors de l'application.

---

## 2. OAuth Étendu & Architecture

### Flux Réel vs Simulé
Nous avons implémenté un **Factory Pattern** (`services/googleClient.js`) qui délivre soit un client réel, soit un mock, de manière transparente pour les contrôleurs.

| Mode | Déclencheur | Comportement |
| :--- | :--- | :--- |
| **Réel** | Clés API valides dans `.env` | Authentification via Google Identity, tokens réels. |
| **Simulation** | Clés manquantes ou placeholder | Authentification interne, tokens fictifs, stockage local JSON. |

### Scopes & Sécurité
Nous respectons le principe du moindre privilège :
- `calendar.events` : Uniquement création d'événements (pas de lecture/suppression de l'existant).
- `drive.file` : Uniquement accès aux fichiers créés par l'application (pas de lecture globale du Drive).

---

## 3. Intégration Calendar

### Fonctionnement
L'utilisateur peut transformer une Tâche en Événement.
- **Réel** : Appel API `POST https://www.googleapis.com/calendar/v3/calendars/primary/events`.
- **Simulation** : Écriture dans `data/mock_google/calendar.json`.

Un délai artificiel est ajouté en mode simulation pour reproduire la latence réseau et tester la résilience de l'UI (spinners, timeouts).

---

## 4. Intégration Drive

### Export Excel
L'application génère un fichier `.xlsx` en mémoire (Buffer) grâce à la librairie `exceljs`. Ce fichier n'est jamais stocké sur le disque du serveur (sécurité & performance), mais streamé directement vers l'API.

- **Nommage** : `Rapport_Financier_YYYY-MM-DD.xlsx` pour une gestion automatique des versions.
- **Organisation** : En mode réel, les fichiers atterrissent à la racine (ou dans un dossier App spécifique selon les droits). En simulation, ils sont stockés dans `data/mock_google/`.

---

## 5. Limites & Évolutions

### Révocation & Sécurité
Actuellement, si un token expire, l'utilisateur doit se reconnecter. Une évolution consisterait à gérer le `refresh_token` pour une connexion persistante.

### IA & Automatisation
À l'avenir, cette architecture permettrait d'injecter une IA (Gemini) :
- "Analyse mon Drive pour trouver mes factures" (Nécessite scope lecture).
- "Planifie ma semaine de révision" (Algorithme d'optimisation Calendar).

### Passage en Production
Pour passer en production, aucune ligne de code métier ne doit changer. Seules les variables d'environnement (`GOOGLE_CLIENT_ID`, etc.) doivent être mises à jour. C'est la force de l'architecture **Hexagonale** (Ports & Adapters) mise en place ici.
