# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js tailwind.config.js postcss.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

# Stage 2: Django + Gunicorn + WhiteNoise serving API and built SPA
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY travel_budget_backend ./travel_budget_backend
COPY --from=frontend /app/dist ./dist

RUN python travel_budget_backend/manage.py collectstatic --no-input

EXPOSE 8000
CMD ["sh", "-c", "cd travel_budget_backend && python manage.py migrate --no-input && gunicorn travel_budget_backend.wsgi:application --bind 0.0.0.0:${PORT:-8000}"]
