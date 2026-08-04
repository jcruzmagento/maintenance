FROM node:20-alpine

WORKDIR /app

# Copiar todos los archivos
COPY . .

# Instalar dependencias
RUN cd backend && npm install && npx prisma generate && cd ..
RUN cd frontend && npm install && cd ..

# Hacer scripts ejecutables si existen
RUN if [ -f migrate.sh ]; then chmod +x migrate.sh; fi
RUN if [ -f start.sh ]; then chmod +x start.sh; fi

EXPOSE 80

# Ejecutar: primero backend, luego frontend
CMD ["sh", "-c", "cd backend && npm run dev & sleep 2 && cd /app/frontend && npm run dev"]
