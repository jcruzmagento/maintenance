FROM node:20-alpine

WORKDIR /app

# Copiar todos los archivos
COPY . .

# Instalar dependencias del backend y frontend
RUN cd backend && npm install && npx prisma generate && cd ..
RUN cd frontend && npm install && cd ..

# Hacer el script ejecutable
RUN chmod +x start.sh

# Exponer puerto 80 (se redirigirá a 3001 donde corre Express)
EXPOSE 80

# Iniciar la aplicación
CMD ["sh", "-c", "cd backend && npm run dev &\n sleep 2 && cd /app/frontend && npm run dev -- --host 0.0.0.0 --port 80"]
