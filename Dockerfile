# Utiliser une image Node officielle
FROM node:18-slim

# Créer le répertoire de travail
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm install --production

# Copier le reste du code
COPY . .

# Exposer le port de l'application
EXPOSE 8080

# Commande de démarrage
CMD ["npm", "start"]
