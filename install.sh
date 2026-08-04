#!/bin/bash

set -e

echo "🚀 Instalando Fleet Maintenance App (Smart Installer)"

# ========= FUNCIONES =========
function check_cmd() {
  command -v "$1" >/dev/null 2>&1
}

function detect_mysql_port() {
  for port in 3307 3306; do
    if nc -z 127.0.0.1 $port >/dev/null 2>&1; then
      echo $port
      return
    fi
  done
  echo "none"
}

# ========= VALIDACIONES =========
echo "🔍 Validando dependencias..."

if ! check_cmd brew; then
  echo "🍺 Instalando Homebrew..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
fi

if ! check_cmd node; then
  echo "⬢ Node no encontrado. Instala Node 18 LTS:"
  echo "brew install node@18"
  exit 1
fi

if ! check_cmd nc; then
  echo "📡 Instalando netcat..."
  brew install netcat
fi

MYSQL_PORT=$(detect_mysql_port)

if [ "$MYSQL_PORT" = "none" ]; then
  echo "❌ No se detectó MySQL en 3306 ni 3307"
  echo "Por favor inicia tu servidor MySQL local."
  exit 1
fi

echo "✅ MySQL detectado en puerto $MYSQL_PORT"

# ========= HOSTS =========
if ! grep -q "mantenimientos.local" /etc/hosts; then
  echo "📝 Agregando mantenimientos.local a /etc/hosts"
  echo "127.0.0.1 mantenimientos.local" | sudo tee -a /etc/hosts
fi

# ========= DB =========
echo "📊 Verificando base de datos local MySQL en puerto $MYSQL_PORT..."

if ! mysql -h127.0.0.1 -P${MYSQL_PORT} -uroot -e "SELECT 1;" 2>/dev/null; then
  echo "❌ No se puede conectar a MySQL local en puerto $MYSQL_PORT"
  echo "Por favor verifica que MySQL esté corriendo y que puedas conectarte sin contraseña o configura las credenciales."
  exit 1
fi

echo "✅ Conectado a MySQL local"
echo "📦 Creando base de datos 'mantenimiento' si no existe..."
mysql -h127.0.0.1 -P${MYSQL_PORT} -uroot -e "CREATE DATABASE IF NOT EXISTS mantenimiento;" 2>/dev/null || {
  echo "⚠️ No se pudo crear la base de datos. Asegúrate de tener permisos o créala manualmente."
}

# ========= BACKEND =========
cd backend

echo "⚙️ Configurando .env"
cat > .env <<EOF
DATABASE_URL="mysql://root@127.0.0.1:${MYSQL_PORT}/mantenimiento"
JWT_SECRET="supersecret"
EOF

echo "📦 Instalando dependencias backend"
npm install

echo "🧬 Ejecutando Prisma"
npx prisma generate
npx prisma db push

cd ..

# ========= FRONTEND =========
cd frontend
echo "📦 Instalando dependencias frontend"
npm install
cd ..

echo ""
echo "✅ Instalación completada con éxito"
echo "----------------------------------"
echo "Backend : http://localhost:3001"
echo "Frontend: http://mantenimientos.local:5173"
echo ""
echo "▶️ Ejecuta ./start.sh para levantar la app"
