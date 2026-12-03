# Dockerfile para la aplicación N-Capas
# Uso: docker build -t app-tareas . && docker run -p 3000:3000 --env-file .env app-tareas

FROM node:18-alpine

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de configuración
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production

# Copiar código fuente
COPY src ./src
COPY public ./public

# Exponer puerto
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["npm", "start"]

# Labels (metadatos)
LABEL maintainer="tu-email@example.com"
LABEL description="Aplicación Gestor de Tareas con Arquitectura N-Capas"
LABEL version="1.0.0"
