FROM node:20-alpine

WORKDIR /app

# Copiar TODOS los archivos
COPY . .

# Instalar dependencias
RUN cd backend && npm install && npx prisma generate && cd ..
RUN cd frontend && npm install && cd ..

# Hacer scripts ejecutables
RUN chmod +x migrate.sh start.sh

EXPOSE 80

# Ejecutar: migraciones → backend → frontend
CMD ["sh", "-c", "./migrate.sh && cd backend && npm run dev & sleep 2 && cd /app/frontend && npm run dev"]
