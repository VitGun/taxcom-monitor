#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="${APP_DIR:-/opt/taxcom-monitoring}"
SERVICE_NAME="${SERVICE_NAME:-taxcom-monitoring}"
APP_USER="${APP_USER:-taxcom}"
DB_NAME="${DB_NAME:-taxcom_monitoring}"
DB_USER="${DB_USER:-taxcom}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
APP_TZ="${APP_TZ:-Asia/Yekaterinburg}"
LAN_CIDR="${LAN_CIDR-192.168.0.0/16 10.0.0.0/8 172.16.0.0/12}"
SKIP_PACKAGES="${SKIP_PACKAGES:-0}"
DB_PASSWORD="${DB_PASSWORD:-}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

log() { printf '\033[1;34m[install]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[warning]\033[0m %s\n' "$*" >&2; }
die() { printf '\033[1;31m[error]\033[0m %s\n' "$*" >&2; exit 1; }

if [ "${EUID:-$(id -u)}" -ne 0 ]; then
  die "Запустите скрипт через sudo: sudo bash $0"
fi

if [ ! -d /run/systemd/system ]; then
  die "systemd не обнаружен. Скрипт рассчитан на Linux с systemd."
fi

[[ "$DB_NAME" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "Некорректное имя БД: $DB_NAME (латиница, цифры, _)"
[[ "$DB_USER" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "Некорректное имя пользователя БД: $DB_USER"
[[ "$APP_DIR" =~ ^[A-Za-z0-9_./-]+$ ]] || die "APP_DIR не должен содержать пробелы и спецсимволы: $APP_DIR"
[[ "$DB_PORT" =~ ^[0-9]+$ ]] || die "Некорректный DB_PORT: $DB_PORT"
case "$DB_HOST" in
  127.0.0.1|localhost) ;;
  *) die "Скрипт настраивает локальный PostgreSQL. Для внешнего DB_HOST настройте .env и базу вручную." ;;
esac

generate_password() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex 24
  else
    od -An -N24 -tx1 /dev/urandom | tr -d ' \n'
  fi
}

install_packages() {
  if [ "$SKIP_PACKAGES" = "1" ]; then
    log "Установка пакетов пропущена (SKIP_PACKAGES=1)"
    return 0
  fi

  if command -v apt-get >/dev/null 2>&1; then
    export DEBIAN_FRONTEND=noninteractive
    log "Установка системных пакетов (apt)..."
    if ! apt-get update -y; then
      warn "apt-get update завершился с ошибкой (возможно, сломан сторонний репозиторий). Продолжаю установку из доступных репозиториев."
    fi
    if ! apt-get install -y postgresql postgresql-client fonts-dejavu-core rsync curl openssl ca-certificates; then
      die "Не удалось установить системные пакеты. Исправьте сломанные репозитории (см. вывод apt выше) или установите зависимости вручную и запустите: sudo SKIP_PACKAGES=1 bash scripts/install-linux.sh"
    fi

    local current_major="0"
    if command -v node >/dev/null 2>&1; then
      current_major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
    fi
    if [ "${current_major:-0}" -lt 20 ]; then
      log "Установка Node.js 20 через NodeSource..."
      if ! curl -fsSL https://deb.nodesource.com/setup_20.x | bash -; then
        die "Не удалось подключить репозиторий NodeSource. Установите Node.js 20+ вручную и повторите с SKIP_PACKAGES=1."
      fi
      apt-get install -y nodejs || die "Не удалось установить Node.js 20+"
    fi
  elif command -v dnf >/dev/null 2>&1; then
    log "Установка системных пакетов (dnf)..."
    dnf install -y postgresql-server postgresql-contrib dejavu-sans-mono-fonts rsync curl openssl ca-certificates
    if [ -x /usr/bin/postgresql-setup ] && [ ! -d /var/lib/pgsql/data ]; then
      /usr/bin/postgresql-setup --initdb || true
    fi
    local current_major="0"
    if command -v node >/dev/null 2>&1; then
      current_major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
    fi
    if [ "${current_major:-0}" -lt 20 ]; then
      dnf module reset -y nodejs >/dev/null 2>&1 || true
      dnf module enable -y nodejs:20 >/dev/null 2>&1 || true
      dnf install -y nodejs npm
    fi
  else
    warn "Не удалось определить пакетный менеджер (apt/dnf). Установите Node.js 20+, PostgreSQL и fonts-dejavu-core вручную, затем повторите с SKIP_PACKAGES=1."
  fi
}

install_packages

command -v systemctl >/dev/null 2>&1 || die "systemctl не найден"
command -v node >/dev/null 2>&1 || die "Node.js не установлен. Установите Node.js 20+ и повторите."
command -v npm >/dev/null 2>&1 || die "npm не установлен."

NODE_BIN="$(command -v node)"
NPM_BIN="$(command -v npm)"
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 20 ] || die "Нужен Node.js 20+, установлен $(node -v). Установите Node.js 20+ и повторите."
command -v psql >/dev/null 2>&1 || die "psql не найден. Установите postgresql-client."
command -v pg_isready >/dev/null 2>&1 || die "pg_isready не найден. Установите postgresql-client."

mkdir -p "$APP_DIR"
APP_DIR="$(cd "$APP_DIR" && pwd)"

if ! id -u "$APP_USER" >/dev/null 2>&1; then
  NOLOGIN="$(command -v nologin || true)"
  [ -n "$NOLOGIN" ] || NOLOGIN="/bin/false"
  if getent group "$APP_USER" >/dev/null 2>&1; then
    useradd --system --gid "$APP_USER" --home-dir "$APP_DIR" --shell "$NOLOGIN" "$APP_USER"
  else
    useradd --system --home-dir "$APP_DIR" --shell "$NOLOGIN" --user-group "$APP_USER"
  fi
fi
APP_GROUP="$(id -gn "$APP_USER")"

if [ "$SOURCE_DIR" != "$APP_DIR" ]; then
  log "Копирование проекта в $APP_DIR..."
  if command -v rsync >/dev/null 2>&1; then
    rsync -a \
      --exclude 'node_modules' \
      --exclude '.git' \
      --exclude '.env' \
      --exclude '.pgdata' \
      --exclude '.office-verify' \
      --exclude '.multitool' \
      --exclude '*.log' \
      --exclude '*.pid' \
      --exclude 'test-server.*' \
      "$SOURCE_DIR"/ "$APP_DIR"/
  else
    cp -a "$SOURCE_DIR"/. "$APP_DIR"/
    rm -rf "$APP_DIR/node_modules" "$APP_DIR/.git" "$APP_DIR/.env" "$APP_DIR/.pgdata"
  fi
fi

if [ ! -f "$APP_DIR/.env" ]; then
  if [ -f "$SOURCE_DIR/.env" ] && [ "$SOURCE_DIR" != "$APP_DIR" ]; then
    install -m 600 -o "$APP_USER" -g "$APP_GROUP" "$SOURCE_DIR/.env" "$APP_DIR/.env"
  elif [ -f "$SOURCE_DIR/.env.example" ]; then
    install -m 600 -o "$APP_USER" -g "$APP_GROUP" "$SOURCE_DIR/.env.example" "$APP_DIR/.env"
    warn "Создан $APP_DIR/.env из .env.example — заполните TAXCOM_* и SMTP-параметры."
  else
    die "Не найден .env и .env.example. Создайте $APP_DIR/.env вручную."
  fi
fi

chown -R "$APP_USER:$APP_GROUP" "$APP_DIR"

get_env() {
  local file="$1" key="$2"
  grep -E "^${key}=" "$file" 2>/dev/null | tail -n 1 | cut -d= -f2- | tr -d '\r' || true
}

set_env() {
  local file="$1" key="$2" value="$3" tmp
  tmp="$(mktemp)"
  VALUE="$value" awk -v k="$key" '
    BEGIN { v = ENVIRON["VALUE"]; done = 0 }
    $0 ~ "^" k "=" { print k "=" v; done = 1; next }
    { print }
    END { if (!done) print k "=" v }
  ' "$file" > "$tmp"
  cat "$tmp" > "$file"
  rm -f "$tmp"
}

read_url_password() {
  node -e '
    try {
      const u = new URL(process.argv[1]);
      if ((u.hostname === "127.0.0.1" || u.hostname === "localhost") && u.username === process.argv[2]) {
        process.stdout.write(decodeURIComponent(u.password || ""));
      }
    } catch {}
  ' "$1" "$2" 2>/dev/null || true
}

if [ -z "$DB_PASSWORD" ]; then
  OLD_DB_URL="$(get_env "$APP_DIR/.env" DATABASE_URL)"
  if [ -n "$OLD_DB_URL" ]; then
    DB_PASSWORD="$(read_url_password "$OLD_DB_URL" "$DB_USER")"
  fi
fi
if [ -z "$DB_PASSWORD" ]; then
  DB_PASSWORD="$(generate_password)"
fi
case "$DB_PASSWORD" in
  *"'"*) die "DB_PASSWORD не должен содержать одинарную кавычку. Используйте пароль без кавычек или задайте его в .env вручную." ;;
esac

if command -v runuser >/dev/null 2>&1; then
  PG_RUN=(runuser -u postgres --)
  APP_RUN=(runuser -u "$APP_USER" --)
elif command -v sudo >/dev/null 2>&1; then
  PG_RUN=(sudo -u postgres)
  APP_RUN=(sudo -u "$APP_USER")
else
  die "Не найден runuser/sudo для запуска команд от других пользователей."
fi

POSTGRES_UNIT="$(systemctl list-unit-files --type=service --no-legend 2>/dev/null | awk '$1 ~ /^postgresql(@.*)?\.service$/ {print $1; exit}' || true)"
[ -n "$POSTGRES_UNIT" ] || POSTGRES_UNIT="postgresql.service"

if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" >/dev/null 2>&1; then
  log "Запуск PostgreSQL ($POSTGRES_UNIT)..."
  systemctl enable --now "$POSTGRES_UNIT" >/dev/null 2>&1 || true
fi
for _ in $(seq 1 30); do
  if pg_isready -h "$DB_HOST" -p "$DB_PORT" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
pg_isready -h "$DB_HOST" -p "$DB_PORT" >/dev/null 2>&1 || die "PostgreSQL не отвечает на ${DB_HOST}:${DB_PORT}. Проверьте службу PostgreSQL."

log "Подготовка базы данных $DB_NAME и роли $DB_USER..."
if "${PG_RUN[@]}" psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" | grep -q '^1$'; then
  "${PG_RUN[@]}" psql -v ON_ERROR_STOP=1 -c "ALTER ROLE \"${DB_USER}\" WITH LOGIN PASSWORD '${DB_PASSWORD}';" >/dev/null
else
  "${PG_RUN[@]}" psql -v ON_ERROR_STOP=1 -c "CREATE ROLE \"${DB_USER}\" LOGIN PASSWORD '${DB_PASSWORD}';" >/dev/null
fi

if ! "${PG_RUN[@]}" psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q '^1$'; then
  "${PG_RUN[@]}" createdb -O "$DB_USER" "$DB_NAME"
fi
"${PG_RUN[@]}" psql -v ON_ERROR_STOP=1 -c "ALTER DATABASE \"${DB_NAME}\" OWNER TO \"${DB_USER}\";" >/dev/null

ENCODED_PASSWORD="$(node -e 'process.stdout.write(encodeURIComponent(process.argv[1]))' "$DB_PASSWORD")"
DATABASE_URL="postgresql://${DB_USER}:${ENCODED_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}"
PORT_VALUE="$(get_env "$APP_DIR/.env" PORT)"
[[ "$PORT_VALUE" =~ ^[0-9]+$ ]] || PORT_VALUE="45781"
CURRENT_HOST="$(get_env "$APP_DIR/.env" HOST)"
CURRENT_LAN_ONLY="$(get_env "$APP_DIR/.env" LAN_ONLY)"
CURRENT_PUBLIC_URL="$(get_env "$APP_DIR/.env" APP_PUBLIC_URL)"

set_env "$APP_DIR/.env" DATABASE_URL "$DATABASE_URL"
[ -n "$CURRENT_HOST" ] || set_env "$APP_DIR/.env" HOST "0.0.0.0"
[ -n "$CURRENT_LAN_ONLY" ] || set_env "$APP_DIR/.env" LAN_ONLY "true"
if [ -z "$CURRENT_PUBLIC_URL" ] || [[ "$CURRENT_PUBLIC_URL" == *"localhost"* ]]; then
  LAN_IP="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
  set_env "$APP_DIR/.env" APP_PUBLIC_URL "http://${LAN_IP:-localhost}:${PORT_VALUE}"
fi
chown "$APP_USER:$APP_GROUP" "$APP_DIR/.env"
chmod 600 "$APP_DIR/.env"

if ! grep -Eq '^TAXCOM_(LOGIN|INTEGRATION_TOKEN)=.+' "$APP_DIR/.env"; then
  warn "В $APP_DIR/.env не заполнены TAXCOM_INTEGRATOR_ID / TAXCOM_LOGIN / TAXCOM_PASSWORD (или TAXCOM_INTEGRATION_TOKEN). Синхронизация с ОФД не заработает до заполнения."
fi

log "Установка npm-зависимостей (registry.npmjs.org)..."
if [ -f "$APP_DIR/package-lock.json" ]; then
  NPM_ACTION="ci --omit=dev --no-audit --no-fund --loglevel=http"
else
  NPM_ACTION="install --omit=dev --no-audit --no-fund --loglevel=http"
fi
if ! "${APP_RUN[@]}" env HOME="$APP_DIR" PATH="$(dirname "$NODE_BIN"):$(dirname "$NPM_BIN"):$PATH" npm_config_registry="https://registry.npmjs.org/" bash -c "cd '$APP_DIR' && '$NPM_BIN' $NPM_ACTION"; then
  die "Не удалось установить npm-зависимости. Проверьте доступность https://registry.npmjs.org/ с сервера и повторите установку."
fi

log "Применение миграций..."
"${APP_RUN[@]}" env HOME="$APP_DIR" "$NODE_BIN" "$APP_DIR/src/migrate.js"

log "Создание systemd-сервиса ${SERVICE_NAME}.service..."
cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=Taxcom Monitoring KKT
After=network-online.target ${POSTGRES_UNIT}
Wants=network-online.target ${POSTGRES_UNIT}

[Service]
Type=simple
User=${APP_USER}
Group=${APP_GROUP}
WorkingDirectory=${APP_DIR}
Environment=NODE_ENV=production
Environment=TZ=${APP_TZ}
ExecStart=${NODE_BIN} ${APP_DIR}/src/server.js
Restart=always
RestartSec=5
TimeoutStopSec=20
KillSignal=SIGTERM

NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

StandardOutput=journal
StandardError=journal
SyslogIdentifier=${SERVICE_NAME}

[Install]
WantedBy=multi-user.target
EOF

if [ -n "${LAN_CIDR// /}" ] && command -v ufw >/dev/null 2>&1; then
  if ufw status 2>/dev/null | grep -q "Status: active"; then
    for cidr in $LAN_CIDR; do
      ufw allow from "$cidr" to any port "$PORT_VALUE" proto tcp >/dev/null
    done
    log "UFW: порт ${PORT_VALUE} открыт для ${LAN_CIDR}"
  else
    warn "UFW установлен, но не активен. Откройте порт ${PORT_VALUE} только для локальной сети вручную."
  fi
else
  warn "UFW не настроен. Не открывайте порт ${PORT_VALUE} для всего интернета; разрешите только подсети LAN."
fi

systemctl daemon-reload
systemctl enable "$SERVICE_NAME" >/dev/null 2>&1 || true
systemctl restart "$SERVICE_NAME"

HEALTH_OK=0
for _ in $(seq 1 20); do
  if command -v curl >/dev/null 2>&1 && curl -fsS "http://127.0.0.1:${PORT_VALUE}/api/health" >/dev/null 2>&1; then
    HEALTH_OK=1
    break
  fi
  sleep 1
done

if [ "$HEALTH_OK" -ne 1 ]; then
  warn "Сервис не ответил на /api/health. Последние строки журнала:"
  journalctl -u "$SERVICE_NAME" -n 50 --no-pager 2>/dev/null || true
  die "Приложение не запустилось. Проверьте journalctl -u ${SERVICE_NAME} -f"
fi

cat <<EOF

Готово.

Сервис:        ${SERVICE_NAME}.service
Каталог:       ${APP_DIR}
База данных:   postgresql://${DB_USER}:***@${DB_HOST}:${DB_PORT}/${DB_NAME}
Приложение:    http://<IP-сервера>:${PORT_VALUE}
Проверка:      curl http://127.0.0.1:${PORT_VALUE}/api/health
Логи:          journalctl -u ${SERVICE_NAME} -f
Файл настроек: ${APP_DIR}/.env
Управление:    systemctl status|restart|stop ${SERVICE_NAME}

Если нужно, заполните в ${APP_DIR}/.env параметры TAXCOM_* и SMTP (или настройте SMTP в веб-интерфейсе).
EOF
