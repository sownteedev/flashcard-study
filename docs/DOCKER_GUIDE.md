# 🐳 Docker Deployment Guide

## 📋 Yêu Cầu

- Docker Desktop hoặc Docker Engine (>= 20.10)
- Docker Compose (>= 2.0)
- 4GB RAM trống
- 10GB disk space

---

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone <repository-url>
cd smartcards
```

### 2. Chạy Với Docker Compose

```bash
# Build và start tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f

# Check status
docker-compose ps
```

### 3. Truy Cập Ứng Dụng

- **Frontend:** http://localhost
- **Backend API:** http://localhost:5000
- **MySQL:** localhost:3307

### 4. Seed Sample Data (Optional)

```bash
# Copy seed file vào container
docker cp database/seeds/sample_data.sql smartcards-mysql:/tmp/

# Execute seed
docker exec -i smartcards-mysql mysql -usmartcards_user -psmarticards_pass smartcards < /tmp/sample_data.sql
```

---

## 🛠️ Các Lệnh Hữu Ích

### Start/Stop Services

```bash
# Start tất cả
docker-compose up -d

# Stop tất cả
docker-compose down

# Stop và xóa volumes (careful!)
docker-compose down -v

# Restart service cụ thể
docker-compose restart backend
```

### View Logs

```bash
# Tất cả services
docker-compose logs -f

# Service cụ thể
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql

# Last 100 lines
docker-compose logs --tail=100
```

### Rebuild Services

```bash
# Rebuild tất cả
docker-compose build

# Rebuild service cụ thể
docker-compose build backend

# Rebuild và restart
docker-compose up -d --build
```

### Execute Commands in Container

```bash
# Backend
docker exec -it smartcards-backend sh
docker exec -it smartcards-backend npm run dev

# MySQL
docker exec -it smartcards-mysql mysql -uroot -proot123
docker exec -it smartcards-mysql mysql -usmartcards_user -psmarticards_pass smartcards

# Frontend
docker exec -it smartcards-frontend sh
```

---

## 📊 Services Details

### MySQL (Database)

- **Image:** mysql:8.0
- **Port:** 3307 (host) → 3306 (container)
- **Credentials:**
  - Root: root / root123
  - User: smartcards_user / smartcards_pass
- **Volume:** mysql_data (persistent)

### Backend (Express API)

- **Base Image:** node:18-alpine
- **Port:** 5000
- **Volumes:**
  - ./backend/uploads → /app/uploads
  - ./backend/logs → /app/logs
- **Health Check:** GET /health

### Frontend (React + Nginx)

- **Base Image:** nginx:alpine
- **Port:** 80
- **Build:** Multi-stage (Node builder + Nginx)

---

## 🔧 Configuration

### Environment Variables

Edit `docker-compose.yml` để thay đổi:

```yaml
environment:
  MYSQL_ROOT_PASSWORD: your_password
  JWT_SECRET: your_secret_key
  CORS_ORIGIN: http://yourdomain.com
```

### Custom API URL (Frontend)

```bash
# Rebuild với custom API URL
docker-compose build --build-arg VITE_API_URL=http://api.yourdomain.com frontend
docker-compose up -d
```

---

## 📦 Volumes

### Persistent Data

```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect smartcards_mysql_data

# Backup database
docker exec smartcards-mysql mysqldump -uroot -proot123 smartcards > backup.sql

# Restore database
docker exec -i smartcards-mysql mysql -uroot -proot123 smartcards < backup.sql
```

### Remove Volumes (Careful!)

```bash
# Stop và xóa tất cả (bao gồm data!)
docker-compose down -v
```

---

## 🔍 Monitoring & Debugging

### Check Service Health

```bash
# All services
docker-compose ps

# Health check status
docker inspect smartcards-backend | grep Health -A 10
```

### Resource Usage

```bash
# Real-time stats
docker stats

# Container info
docker inspect smartcards-backend
```

### Network

```bash
# List networks
docker network ls

# Inspect network
docker network inspect smartcards_smartcards-network

# Test connectivity
docker exec smartcards-backend ping mysql
```

---

## 🚀 Production Deployment

### 1. Update Credentials

```yaml
# docker-compose.yml
environment:
  MYSQL_ROOT_PASSWORD: <strong-password>
  JWT_SECRET: <random-64-char-string>
```

### 2. Use Environment File

Create `.env`:

```env
MYSQL_ROOT_PASSWORD=strong_password
MYSQL_DATABASE=smartcards
JWT_SECRET=random_secret_key
```

Update `docker-compose.yml`:

```yaml
services:
  mysql:
    env_file: .env
```

### 3. Enable SSL/HTTPS

Use reverse proxy (nginx, traefik) hoặc:

```bash
# Add Certbot container
docker-compose -f docker-compose.yml -f docker-compose.ssl.yml up -d
```

### 4. Scale Services

```bash
# Scale backend
docker-compose up -d --scale backend=3

# Add load balancer
```

---

## 🐛 Troubleshooting

### MySQL Connection Failed

```bash
# Check MySQL is running
docker-compose ps mysql

# Check logs
docker-compose logs mysql

# Wait for MySQL to be ready
docker-compose logs backend | grep "MySQL connected"
```

### Backend Can't Connect to MySQL

```bash
# Check network
docker network inspect smartcards_smartcards-network

# Test connection
docker exec smartcards-backend ping mysql

# Check environment variables
docker exec smartcards-backend env | grep DB_
```

### Frontend Can't Reach Backend

```bash
# Check CORS origin
docker exec smartcards-backend env | grep CORS_ORIGIN

# Test API
curl http://localhost:5000/health

# Check nginx config
docker exec smartcards-frontend cat /etc/nginx/conf.d/default.conf
```

### Port Already in Use

```bash
# Check what's using port
# Windows
netstat -ano | findstr :80
netstat -ano | findstr :5000

# Kill process or change port in docker-compose.yml
ports:
  - "8080:80"  # Use port 8080 instead
```

### Container Keeps Restarting

```bash
# Check logs
docker logs smartcards-backend

# Remove restart policy temporarily
docker update --restart=no smartcards-backend

# Debug interactively
docker run -it --rm smartcards-backend sh
```

---

## 🧹 Cleanup

### Stop Everything

```bash
docker-compose down
```

### Remove Images

```bash
docker-compose down --rmi all
```

### Full Cleanup (Careful!)

```bash
# Stop all
docker-compose down -v

# Remove images
docker rmi smartcards-backend smartcards-frontend

# Remove volumes
docker volume rm smartcards_mysql_data

# Prune unused
docker system prune -a
```

---

## 📈 Performance Tuning

### MySQL

```yaml
mysql:
  command: --max_connections=200 --innodb_buffer_pool_size=512M
```

### Backend

```yaml
backend:
  deploy:
    resources:
      limits:
        cpus: '1'
        memory: 512M
```

### Frontend (Nginx)

Edit `nginx.conf`:

```nginx
worker_processes auto;
worker_connections 1024;
```

---

## 🔐 Security Best Practices

1. ✅ Đổi default passwords
2. ✅ Use environment files (.env)
3. ✅ Don't commit .env to git
4. ✅ Use secrets management (Docker Swarm/Kubernetes)
5. ✅ Enable HTTPS
6. ✅ Limit container resources
7. ✅ Run as non-root user
8. ✅ Regular updates

---

## 📞 Support

Nếu gặp vấn đề:
1. Check logs: `docker-compose logs -f`
2. Check health: `docker-compose ps`
3. Restart: `docker-compose restart`
4. Rebuild: `docker-compose up -d --build`

---

**Happy Dockerizing! 🐳🚀**

