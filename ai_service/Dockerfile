# Utiliser une image Python légère
FROM python:3.9-slim

# Créer le répertoire de travail
WORKDIR /app

# Copier les fichiers de dépendances (si présents ou les lister)
# Pour ce projet, nous installons directement les paquets nécessaires
RUN pip install --no-cache-dir fastapi uvicorn pandas statsmodels pydantic

# Copier le code du service
COPY . .

# Exposer le port de l'API
EXPOSE 5000

# Commande de démarrage
CMD ["python", "main.py"]
