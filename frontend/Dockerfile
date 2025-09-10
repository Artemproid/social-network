FROM node:18

# Рабочая директория
WORKDIR /app

# Устанавливаем переменные окружения для корректной работы hot-reload в контейнере
ENV CHOKIDAR_USEPOLLING=true
ENV CI=false
ENV NODE_OPTIONS=--openssl-legacy-provider

# Копируем package.json и lock для установки зависимостей
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install --no-progress --loglevel=error

# Копируем остальной код
COPY . .

# Разрешаем запись в кеш webpack
RUN mkdir -p /app/node_modules/.cache && chmod -R 777 /app/node_modules/.cache && chmod -R 777 /app

# Открываем порт
EXPOSE 3000

# Запускаем dev-сервер (root по умолчанию в node образе)
CMD ["npm", "start"] 