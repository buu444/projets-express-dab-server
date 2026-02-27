# Intégration IA Générative (Gemini) - Architecture "Human-in-the-Loop" 🤖

## 1. Philosophie : L'IA comme Assistant, pas Décideur
Dans ce projet, l'IA (Google Gemini) est utilisée pour **analyser** et **suggérer**, mais jamais pour agir unilatéralement. 
Nous suivons le pattern de conception **"Human-in-the-Loop"** (HITL) : l'humain reste au centre de la boucle de décision.

### Pourquoi ?
- **Sécurité** : Éviter que l'IA ne supprime des données ou n'effectue des virements par erreur.
- **Confiance** : L'utilisateur voit exactement ce que l'IA a compris avant de valider.
- **Déterminisme** : Les LLM (Large Language Models) peuvent "halluciner". Le formatage JSON forcé réduit ce risque, et la validation humaine l'annule.

---

## 2. Flux Technique

1.  **Entrée Utilisateur (Prompt)**
    *   *Exemple : "Je dépense trop en Uber."*
    
2.  **Traitement IA (`geminiService.js`)**
    *   Un **System Prompt** strict instruit Gemini de n'agir qu'en expert financier et de ne répondre qu'en **JSON**.
    *   *Prompt Système : "You must ONLY output valid JSON. No markdown..."*

3.  **Sortie Structurée (JSON)**
    *   L'IA génère une suggestion d'action :
    ```json
    { 
      "action": "create_rule", 
      "keyword": "Uber", 
      "category": "Transport", 
      "reason": "Categorizing 'Uber' as 'Transport' will help..." 
    }
    ```

4.  **Affichage Conditionnel (Vue)**
    *   Le contrôleur reçoit le JSON et affiche une "Carte de Suggestion".
    *   L'utilisateur voit les détails (Action: Créer Règle, Mot-clé: Uber).

5.  **Exécution (Action Humaine)**
    *   L'utilisateur clique sur "Valider".
    *   Le contrôleur exécute enfin l'action réelle (modification de la base de données).

---

## 3. Modes de Fonctionnement

### Mode Réel
- Utilise l'API Google Gemini (`@google/generative-ai` library).
- Nécessite une clé API (`GEMINI_API_KEY`).
- Analyse sémantique réelle (comprend les nuances, les fautes de frappe).

### Mode Simulation (Mock)
- Activé automatiquement si la clé API est absente.
- Utilise une logique heuristique (If keyword 'uber' -> Suggest Rule).
- Permet de tester l'UI et le flux complet sans coût ni connexion internet.

---

## 4. Prompts & Parsing
Le **Prompt Engineering** est crucial ici. Nous forçons le modèle à agir comme une "Fonction" (Function Calling simulé) plutôt que comme un chatbot bavard.
Cela garantit que notre backend Node.js peut toujours parser la réponse (`JSON.parse()`) sans erreur de syntaxe.
