# Stage 1: Build React app
FROM node:18-alpine AS builder

WORKDIR /app

# Copier les dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm ci

# Copier le code source
COPY . .

# Builder l'app React
RUN npm run build

# Stage 2: Production - servir l'app avec Express
FROM node:18-alpine

WORKDIR /app

# Copier package.json
COPY package*.json ./

# Installer seulement les dépendances de production
RUN npm ci --only=production

# Copier le serveur Express
COPY server.js ./

# Copier la base de données
COPY database/ ./database/

# Copier l'app React buildée depuis le builder
COPY --from=builder /app/build ./public

# Exposer le port
EXPOSE 3001

# Démarrer l'app
CMD ["node", "server.js"]
