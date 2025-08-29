.PHONY: up down build logs sh-backend sh-frontend

# Menjalankan semua layanan di latar belakang
up:
	@echo "Starting all services..."
	docker compose --file infra/docker-compose.yml up -d

# Menghentikan semua layanan
down:
	@echo "Stopping all services..."
	docker compose --file infra/docker-compose.yml down

# Membangun ulang image
build:
	@echo "Building images..."
	docker compose --file infra/docker-compose.yml build

# Melihat log dari semua layanan
logs:
	@echo "Tailing logs..."
	docker compose --file infra/docker-compose.yml logs -f

# Masuk ke shell container backend
sh-backend:
	@echo "Entering backend container shell..."
	docker compose --file infra/docker-compose.yml exec backend /bin/sh

# Masuk ke shell container frontend
sh-frontend:
	@echo "Entering frontend container shell..."
	docker compose --file infra/docker-compose.yml exec frontend /bin/sh
