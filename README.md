# 🚀 Express DAB & Life Manager - Master Edition

Bienvenue dans l'application de gestion de vie ultime, combinant finance, bien-être et intelligence artificielle.

## 🌟 Vue d'ensemble

Ce projet est une plateforme holistique permettant de piloter ses finances via un **DAB intelligent** et un **Expense Manager**, tout en suivant sa santé mentale et sa productivité pour calculer un **Score de Vie Global**.

---

## 🛠️ Stack Technique & Architecture

L'application repose sur une architecture multi-services moderne :

- **Backend Principal (Node.js)** : Serveur Express en MVC pour la gestion des utilisateurs, des sessions et du rendu EJS.
- **Service Prédictif (Python)** : API FastAPI spécialisée dans l'analyse de séries temporelles (modèle **Holt-Winters**) pour les prévisions financières.
- **Intelligence Artificielle** : Intégration de l'API **OpenAI (GPT-3.5/4)** pour un coaching étudiant personnalisé.
- **Visualisations** : Tableaux de bord interactifs propulsés par **D3.js** et Chart.js.
- **DevOps** : Entièrement conteneurisé avec **Docker** et **Docker-compose**.

---

## ✨ Fonctionnalités Avancées

### 🤖 Assistant Coach (OpenAI)

Un assistant contextuel capable de générer des plans d'action structurés (Recettes, Sport, État d'esprit) en format JSON robuste.

### 🏦 Smart Cash DAB

Algorithme de distribution de billets optimisé (minimisation de la liasse ou maximisation de la monnaie) avec pilotage des stocks en temps réel.

### 📈 Analyse de Corrélations D3.js

Visualisation dynamique permettant de croiser les données de bien-être (sommeil, moral) avec les comportements financiers.

### 📱 Interface Glassmorphism

Design premium Mobile-First utilisant des effets de flou et de transparence pour une expérience immersive.

---

## 🚀 Installation et Utilisation

### Mode Standard

1. `npm install`
2. Configurez votre `.env` avec `OPENAI_API_KEY`.
3. `npm start`
4. Accès : `http://localhost:8080` (Compte : `admin` / `admin`)

### Mode Docker (Recommandé)

```bash
docker-compose up --build
```

---

## 📂 Structure du Code

- `/ai_service` : Codes Python de prévision.
- `/services` : Connecteurs API (OpenAI).
- `/public/js` : Scripts D3.js et logique frontend.
- `/views` : Templates EJS responsives.

> Développé avec rigueur pour répondre aux standards d'ingénierie logicielle "Master Level".
