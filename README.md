# Звездочёт — планировщик астрономических наблюдений

Каталог из 110 объектов Мессье, личные телескопы пользователя и «ночи наблюдений».
Приложение рассчитывает шансы увидеть каждый объект и симулирует результаты наблюдения.

**Стек:** React 18, React Router 6, Context API, Firebase Auth, Cloud Firestore, Vite, vite-plugin-pwa (Workbox).

## Быстрый старт

```bash
npm install
cp .env.example .env   # вставьте ключи Firebase
npm run dev
```

### Настройка Firebase (≈5 минут)
1. Откройте https://console.firebase.google.com и нажмите **Add project**.
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** (production mode, любой регион).
4. **Firestore → Rules**: вставьте содержимое `firestore.rules` и нажмите **Publish**.
5. **Project settings → Your apps → Web (</>)**: зарегистрируйте приложение и скопируйте конфиг в `.env`.
6. После деплоя добавьте домен (например, `xxx.vercel.app`) в **Authentication → Settings → Authorized domains**.

## Деплой

**Vercel:** импортируйте репозиторий, Framework — Vite, добавьте переменные `VITE_FIREBASE_*`
в Environment Variables. Файл `vercel.json` уже настраивает SPA-маршрутизацию.

**Firebase Hosting:**
```bash
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting,firestore:rules
```

## Структура

```
src/
  pages/          каждая страница — отдельный файл (13 страниц, 12 из них lazy)
  components/     layout, ui, catalog, sky, equipment, sessions
  hooks/          useDebounce, useFetch, useCatalogParams, useFavorites,
                  useTelescopes, useSessions, useOnlineStatus, useDocumentTitle
  context/        Auth, Favorites, Preferences, Toast
  services/       catalogApi (Fake API), firebase, auth, user, telescope, session,
                  favorites, observationEngine, statsService, validation, storage, models
  styles/         base, layout, components, pages
scripts/generate-data.mjs   генерация public/api/objects.json (npm run data)
```

## Сущности и бизнес-логика

| Ресурс | Где хранится | Операции |
|---|---|---|
| **Объекты Мессье** (110 шт.) | `public/api/objects.json` + Fake API | список с поиском, 6 фильтрами, сортировкой по 5 полям, пагинацией; детали по id |
| **Телескопы** | `users/{uid}/telescopes` | полный CRUD с валидацией |
| **Ночи наблюдений** | `users/{uid}/sessions` | планирование (объекты + телескоп + условия) → прогноз → «провести наблюдение» → результаты сохраняются и попадают в дашборд |
| **Избранное** | `users/{uid}/favorites` или localStorage (гость) | добавить, удалить, заметка; после входа гостевое избранное переносится в аккаунт |

Прогноз видимости: проницающая сила `2,7 + 5·lg(D)` минус засветка (Бортль), Луна и низкая высота;
для протяжённых объектов добавляется поправка на поверхностную яркость (`services/observationEngine.js`).

## Соответствие требованиям

- **Маршрутизация:** вложенные маршруты (`/catalog/:objectId`, `/sessions/:sessionId`), общие layout'ы
  (`MainLayout`, `AccountLayout`), защищённые маршруты, страница 404, `React.lazy` + `Suspense`.
- **API:** Fake API возвращает Promise со случайной задержкой, поддерживает отмену (`AbortSignal`),
  query-параметры `q, type, season, con, difficulty, maxMag, nakedEye, sort, order, page, size`,
  кэширует ответы. Обрабатываются ошибки, пустые результаты и неверные id (400/404).
- **Устаревшие ответы:** `useFetch` хранит id запроса и отменяет предыдущий — ответ, пришедший позже, игнорируется.
- **Поиск:** debounce 450 мс, состояние синхронизировано с URL через `useSearchParams`
  (переживает перезагрузку и навигацию «назад/вперёд»), повторных запросов при тех же параметрах нет.
- **Авторизация:** Firebase Auth, проверка email, подтверждение пароля, сложность пароля
  (8+ символов, цифра, спецсимвол), постоянная сессия, данные защищены правилами Firestore.
- **PWA:** манифест, иконки, Service Worker, precache оболочки приложения, `NetworkFirst` для каталога,
  `CacheFirst` для изображений, офлайн-кэш Firestore, индикатор онлайн/офлайн, страница `/offline`.
- **Дашборд:** 6 показателей (прогресс марафона, успешность, часы, ночи, инструменты, самый тусклый трофей),
  3 диаграммы, фильтр периода, клик по типу открывает каталог с этим фильтром.
- **Гостевые настройки:** красный ночной режим и размер страницы хранятся локально.

Проверка офлайна: `npm run build && npm run preview`, затем в DevTools → Network → Offline.
