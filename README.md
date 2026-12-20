# DE-LIMA // DEV - Fullstack IT-блог и новостной портал

Одностраничное веб-приложение (SPA) на React и REST API на Node.js для публикации технических статей, обсуждения материалов и модерации контента.

## Реализованная функциональность
- **Авторизация и безопасность:** регистрация и вход по e-mail, хеширование паролей (`bcryptjs`), `accessToken` + `refreshToken` (`httpOnly` cookie), автообновление через Axios-интерцептор.
- **CRUD публикаций:** создание, просмотр ленты и статьи, редактирование и удаление с проверкой прав автора и администратора.
- **Личный кабинет:** статистика просмотров и лайков, вкладки «Мои статьи», «Избранное» и настройки профиля (смена имени и пароля).
- **Поиск, фильтрация и пагинация:** серверная пагинация, поиск, фильтрация по категориям и сортировка.
- **Дополнительные фичи:** панель модерации `/admin` (роли `USER`/`ADMIN`), загрузка обложек через `multer`, комментарии, лайки, закладки, тёмная/светлая тема (`localStorage`), коллекция `postman_collection.json`.

## Стек технологий
- **Frontend:** React, Vite, React Router, Zustand, Tailwind CSS, Axios.
- **Backend:** Node.js, Express, Prisma ORM, SQLite (готово к переключению на PostgreSQL), Zod, JWT, Multer, Bcryptjs.

## Схема базы данных (ER-диаграмма)
```mermaid
erDiagram
    USER ||--o{ POST : writes
    USER ||--o{ COMMENT : writes
    USER ||--o{ LIKE : gives
    USER ||--o{ BOOKMARK : saves
    CATEGORY ||--o{ POST : contains
    POST ||--o{ COMMENT : has
    POST ||--o{ LIKE : receives
    POST ||--o{ BOOKMARK : saved_in

    USER {
        int id PK
        string email UK
        string name
        string passwordHash
        string role
    }
    CATEGORY {
        int id PK
        string name UK
    }
    POST {
        int id PK
        string title
        string content
        string imageUrl
        int views
        int authorId FK
        int categoryId FK
    }
    COMMENT {
        int id PK
        string text
        int authorId FK
        int postId FK
    }
```

## Инструкция по запуску
1. **Backend:** `cd backend && npm install && npx prisma db push && npx prisma db seed && npm run dev`
2. **Frontend:** `cd frontend && npm install && npm run dev`
3. **Тестовый админ:** `demo@devpulse.ru` / `123456`