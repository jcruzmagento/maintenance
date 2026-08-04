#!/bin/bash
set -e

echo "🔄 Ejecutando migraciones de Prisma..."
cd backend
npx prisma migrate deploy
echo "✅ Migraciones completadas"
cd ..
