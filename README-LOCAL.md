# Локальный запуск Verge

## 1. Требования

- Docker Desktop должен быть запущен.
- В корне проекта должен лежать файл `.env` с переменными подключения к базе данных.
- Для доверенного HTTPS-сертификата нужен `mkcert`.

## 2. Сертификаты (Windows PowerShell)

Из корневой папки проекта выполните:

```powershell
.\deploy\generate-certs.ps1
```

Скрипт создаст сертификат для `localhost`, `verge.localhost`, `127.0.0.1` и `::1`, а также установит локальный корневой сертификат mkcert в доверенные сертификаты Windows.

## 3. Запуск Docker

Из корневой папки проекта:

```powershell
docker compose -f deploy/docker-compose.yml up -d --build
```

Существующие сервисы `backend` и `nginx` сохраняются. Не используйте `docker compose down -v`: эта команда удаляет тома Docker.

## 4. Адреса сайта

- `http://localhost` — локальный сайт без HTTPS.
- `https://localhost` — локальный сайт с сертификатом после запуска скрипта mkcert.
- `https://verge.localhost` — HTTPS-адрес проекта.

## 5. Проверка

```powershell
docker compose -f deploy/docker-compose.yml ps
docker compose -f deploy/docker-compose.yml logs -f backend nginx
```

Проверка сервера: `http://localhost/health` — должен вернуться JSON со статусом `ok`.

Tailwind CSS собирается из `css/styles.tailwind` в `public/css/styles.css` при сборке Docker-образа и при запуске `npm start`.
