# 🌐 Social Network - Современная социальная сеть

Полнофункциональная социальная сеть с чатами, премиум-функциями и AI-интеграцией.

## 📋 Описание проекта

**Social Network** — это современное веб-приложение для общения с поддержкой:
- Реального времени через WebSocket
- Приватных и общих чатов
- Премиум подписки с расширенными возможностями
- AI-генерации контента (ASCII-арт, стилизация текста)
- Мультимедийных сообщений (изображения, видео, аудио)
- Различных стилей сообщений (обычные, системные, ASCII-арт)

---

## 🛠️ Технологический стек

### **Backend**
- **Python 3.9+** - основной язык
- **FastAPI** - веб-фреймворк
- **SQLAlchemy** - ORM для работы с базой данных
- **Alembic** - миграции базы данных
- **PostgreSQL** - основная база данных
- **Redis** - кеширование и сессии
- **WebSocket** - real-time коммуникация
- **Stripe** - обработка платежей
- **Transformers/PyTorch** - AI/ML модели
- **Docker** - контейнеризация

### **Frontend**
- **React 18** - UI библиотека
- **React Router v6** - маршрутизация
- **React Bootstrap** - UI компоненты
- **Axios** - HTTP клиент
- **WebSocket API** - real-time соединения
- **CSS3** - стилизация
- **Bootstrap 5** - CSS фреймворк

### **DevOps & Deployment**
- **Docker & Docker Compose** - контейнеризация
- **Nginx** - веб-сервер (в продакшене)
- **PostgreSQL** - база данных
- **Redis** - кеш и сессии

---

## ✨ Основные функции

### **Аутентификация и пользователи**
- ✅ Регистрация и авторизация
- ✅ JWT токены
- ✅ Профили пользователей
- ✅ Поиск пользователей

### **Чаты и сообщения**
- ✅ Общий чат для всех пользователей
- ✅ Приватные чаты между пользователями
- ✅ Real-time сообщения через WebSocket
- ✅ Статусы онлайн/офлайн
- ✅ Индикаторы "печатает..."
- ✅ Редактирование и удаление сообщений
- ✅ Различные типы сообщений

### **Мультимедиа**
- ✅ Загрузка изображений
- ✅ Загрузка видео
- ✅ Загрузка аудио файлов
- ✅ Превью медиа контента

### **Premium функции**
- ✅ Подписка через Stripe
- ✅ ASCII-арт генератор (AI)
- ✅ Стилизация сообщений (пиратский, рыцарский, роботический стили)
- ✅ Расширенные типы сообщений

### **AI интеграция**
- ✅ Трансформация текста в различные стили
- ✅ ASCII-арт генерация
- ✅ Умная обработка сообщений

---

## 🚀 Быстрый старт

### **Предварительные требования**
- Docker и Docker Compose
- Git

### **Запуск через Docker**

1. **Клонирование репозитория**
```bash
git clone <repository-url>
cd social-network
```

2. **Создание .env файла**
```bash
# Backend
cp backend/.env.example backend/.env
```

3. **Настройка переменных окружения**
```env
# Database
DATABASE_URL=postgresql://postgres:password@db:5432/social_network

# Redis
REDIS_URL=redis://redis:6379

# JWT
SECRET_KEY=your-super-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID=price_...

# CORS
CORS_ORIGINS=http://localhost:3000,http://frontend:3000
```

4. **Запуск приложения**
```bash
docker-compose up --build
```

5. **Доступ к приложению**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

---

## 📁 Структура проекта

```
social-network/
├── backend/                    # Backend приложение
│   ├── app/
│   │   ├── api/               # API endpoints
│   │   │   ├── api_v1/
│   │   │   │   ├── endpoints/ # Роуты API
│   │   │   │   └── api.py     # Главный API роутер
│   │   │   └── deps.py        # Зависимости
│   │   ├── core/              # Основная конфигурация
│   │   │   ├── security.py    # JWT и безопасность
│   │   │   ├── redis_client.py# Redis клиент
│   │   │   └── websocket.py   # WebSocket менеджер
│   │   ├── crud/              # CRUD операции
│   │   ├── db/                # База данных
│   │   ├── models/            # SQLAlchemy модели
│   │   ├── schemas/           # Pydantic схемы
│   │   └── services/          # Бизнес логика
│   ├── alembic/               # Миграции БД
│   ├── requirements.txt       # Python зависимости
│   └── Dockerfile            # Docker образ backend
├── frontend/                  # React приложение
│   ├── src/
│   │   ├── components/        # React компоненты
│   │   │   ├── Auth/         # Аутентификация
│   │   │   ├── Chat/         # Чат компоненты
│   │   │   ├── Layout/       # Макет приложения
│   │   │   └── Payment/      # Платежи
│   │   ├── services/         # API сервисы
│   │   ├── hooks/            # React хуки
│   │   └── utils/            # Утилиты
│   ├── package.json          # Node.js зависимости
│   └── Dockerfile           # Docker образ frontend
├── docker-compose.yml        # Docker Compose конфигурация
└── README.md                # Этот файл
```

---

