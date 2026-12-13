# Etapa 1: Compilar el frontend React
FROM node:22-alpine AS frontend

ENV VITE_API_URL=https://libroverso-backend.onrender.com/api/v1
ENV VITE_BACKEND_URL=https://libroverso-backend.onrender.com

WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ ./
RUN npm run build

# Etapa 2: Preparar Laravel y Apache
FROM php:8.2-apache

RUN apt-get update && apt-get install -y \
    libpq-dev \
    libonig-dev \
    libzip-dev \
    unzip \
    && docker-php-ext-install pdo_mysql pdo_pgsql mbstring bcmath zip \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

# Copiar el frontend compilado a la carpeta pública de Laravel
COPY --from=frontend /app/frontend/dist/ /var/www/html/public/

# Configurar Apache para servir Laravel desde public
RUN sed -ri 's!/var/www/html!/var/www/html/public!g' \
    /etc/apache2/sites-available/000-default.conf

RUN printf '<Directory /var/www/html/public>\n\
    AllowOverride All\n\
    Require all granted\n\
</Directory>\n' >> /etc/apache2/apache2.conf

# Configurar Apache para Render
RUN sed -i 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf \
    && sed -i 's/:80>/:10000>/' /etc/apache2/sites-available/000-default.conf

# Crear carpetas necesarias para Laravel
RUN mkdir -p bootstrap/cache \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/testing \
    storage/framework/views \
    storage/logs

RUN composer install --no-dev --optimize-autoloader --no-interaction

RUN php artisan route:list --path=sanctum -v

RUN chown -R www-data:www-data storage bootstrap/cache

EXPOSE 10000

CMD ["sh", "-c", "php artisan migrate --force -vvv 2>&1 || exit 1; if [ \"$RUN_SEEDERS\" = \"true\" ]; then php artisan db:seed --force -vvv 2>&1 || exit 1; fi; exec apache2-foreground"]