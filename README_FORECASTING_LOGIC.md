# Documentation : Logique de Prévision & Évolution IA

> [!NOTE]
> **Statut : ÉVOLUTION IA TERMINÉE**  
> L'application utilise désormais le micro-service Python (FastAPI) pour ses calculs.

Ce document explique le fonctionnement actuel du moteur de prévision et explore les possibilités d'intégration d'un modèle d'Intelligence Artificielle en Python.

## 1. Logique Actuelle (Approche Déterministe)

Le module actuel (`modules/forecasting.js`) utilise une méthode mathématique **déterministe** basée sur la moyenne historique. Voici les étapes :

### Étape A : Analyse de l'Historique
- On identifie la première et la dernière dépense pour calculer la **période de couverture** (en mois).
- On calcule le **total dépensé** par catégorie.

### Étape B : Calcul de la Moyenne Mensuelle
- Formule : `Moyenne Mensuelle = Total Catégorie / Nombre de Mois Total`.
- Cela donne une image lissée de votre comportement financier habituel.

### Étape C : Projection Scénarisée
On multiplie cette moyenne par la durée choisie (3, 6 ou 12 mois) et on applique un coefficient selon le scénario :
- **Standard** : Coefficient `1.0` (On suppose que le futur sera identique au passé).
- **Inflation** : Coefficient `1.1` (On simule une hausse de +10% des prix/habitudes).
- **Économie** : Coefficient `0.9` (On simule une baisse d'activité de -10%).

> **Limite** : Cette méthode ne prend pas en compte les variations saisonnières (ex: chauffage en hiver, vacances en été) ni les dépenses exceptionnelles.

---

## 2. Évolution avec un Modèle d'IA (Python)

Pour passer à un niveau "Master Professionnel", on peut remplacer cette logique simple par un modèle de **Série Temporelle (Time Series)** en Python.

### Pourquoi Python ?
Python possède l'écosystème le plus riche pour la science des données :
- **Pandas** : Pour manipuler les dates et les montants.
- **Scikit-Learn** : Pour les régressions linéaires.
- **Prophet (Meta)** ou **ARIMA** : Pour détecter automatiquement la saisonnalité (ex: "l'utilisateur dépense toujours plus en Décembre").

### Architecture suggérée
Pour intégrer de l'IA Python dans ce projet Node.js/Express :

1.  **Micro-service Python** : Un petit serveur (Flask ou FastAPI) contenant le modèle prédictif.
2.  **Modèle Prophet** : 
    ```python
    from prophet import Prophet
    import pandas as pd

    # On prépare les données (Date, Montant)
    df = pd.DataFrame(expenses)
    m = Prophet(yearly_seasonality=True)
    m.fit(df)

    # On prédit les 6 prochains mois
    future = m.make_future_dataframe(periods=6, freq='M')
    forecast = m.predict(future)
    ```
3.  **Communication** : Express appelle le serveur Python par une requête HTTP pour récupérer les chiffres précis.

### Avantages de l'IA
- **Détection des tendances** : L'IA voit si vos dépenses augmentent de mois en mois.
- **Saisonnalité** : Elle prédit les pics de dépenses selon les mois de l'année.
- **Précision** : Moins d'erreurs dues aux "valeurs extrêmes" (dépenses géantes isolées).

---

## 3. Comparaison

| Caractéristique | Logique Actuelle (JS) | Logique IA (Python) |
| :--- | :--- | :--- |
| **Complexité** | Basse (Moyenne simple) | Haute (Statistique/ML) |
| **Maintenance** | Facile (Code JS pur) | Moyenne (Deux serveurs) |
| **Précision** | Modérée | Excellente |
| **Saisonnalité** | Non gérée | Gérée automatiquement |

---
*Ce document fait partie de l'extension Master Level de l'application Express DAB.*
