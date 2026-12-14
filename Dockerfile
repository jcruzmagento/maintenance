FROM node:20-alpine

# Prisma necesita OpenSSL en Alpine
RUN apk add --no-cache openssl

WORKDIR /app

# Copiar todos los archivos
COPY . .

# Instalar dependencias
RUN cd backend && npm install && npx prisma generate && cd ..
RUN cd frontend && npm install && cd ..

# Hacer scripts ejecutables si existen
RUN if [ -f migrate.sh ]; then chmod +x migrate.sh; fi
RUN if [ -f start.sh ]; then chmod +x start.sh; fi

# Compilar el frontend; el backend lo sirve junto con /api en un solo puerto
RUN cd frontend && npm run build

ENV NODE_ENV=production
ENV PORT=80
EXPOSE 80

CMD ["npm", "--prefix", "backend", "start"]
