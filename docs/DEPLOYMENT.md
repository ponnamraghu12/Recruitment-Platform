 # Deployment Guide - Job Platform MVP

This guide covers different deployment strategies for the Job Platform MVP, from simple shared hosting to cloud platforms.

## Deployment Options

### 1. Local Production Setup
### 2. Shared Hosting (cPanel/Plesk)
### 3. VPS/Cloud Server (Ubuntu/CentOS)
### 4. Cloud Platforms (Heroku, Railway, Render)
### 5. Containerized Deployment (Docker)

---

## 1. Local Production Setup

For testing production builds locally:

### 1.1 Backend Production Build

```bash
cd backend
npm run build  # If you have a build script
NODE_ENV=production npm start
```

### 1.2 Frontend Production Build

```bash
cd frontend
npm run build
npm install -g serve
serve -s build -l 3000
```

### 1.3 Environment Variables

Update `.env` files for production:

**Backend `.env`:**
```env
NODE_ENV=production
PORT=5000
DB_HOST=localhost
DB_NAME=job_platform_db
JWT_SECRET=your_production_jwt_secret_here
FRONTEND_URL=http://localhost:3000
```

**Frontend `.env`:**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 2. Shared Hosting Deployment

For cPanel or similar shared hosting environments:

### 2.1 Prerequisites

- cPanel with Node.js support
- MySQL database access
- File manager or FTP access

### 2.2 Database Setup

1. Create MySQL database via cPanel
2. Import migration files:
   - Go to phpMyAdmin
   - Select your database
   - Import each migration file in order

### 2.3 Backend Deployment

1. **Create Node.js App in cPanel:**
   - Go to "Node.js Apps"
   - Create new app with Node.js version 16+
   - Set startup file to `server.js`

2. **Upload Backend Files:**
   ```
   public_html/backend/
   ├── src/
   ├── uploads/
   ├── package.json
   ├── server.js
   └── .env
   ```

3. **Install Dependencies:**
   ```bash
   cd public_html/backend
   npm install --production
   ```

4. **Configure Environment:**
   ```env
   NODE_ENV=production
   PORT=3000  # Use cPanel assigned port
   DB_HOST=localhost
   DB_NAME=your_cpanel_db_name
   DB_USER=your_cpanel_db_user
   DB_PASSWORD=your_cpanel_db_password
   JWT_SECRET=your_production_secret
   FRONTEND_URL=https://yourdomain.com
   ```

### 2.4 Frontend Deployment

1. **Build React App:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Upload Build Files:**
   - Copy contents of `build/` folder to `public_html/`
   - Update `REACT_APP_API_URL` to point to your domain

3. **Configure .htaccess:**
   ```apache
   RewriteEngine On
   RewriteBase /
   RewriteRule ^index\.html$ - [L]
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteRule . /index.html [L]
   ```

---

## 3. VPS/Cloud Server Deployment

For Ubuntu/CentOS servers:

### 3.1 Server Prerequisites

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MySQL
sudo apt install mysql-server -y

# Install Nginx
sudo apt install nginx -y

# Install PM2 (Process Manager)
sudo npm install -g pm2
```

### 3.2 Database Setup

```bash
# Secure MySQL installation
sudo mysql_secure_installation

# Create database
sudo mysql -u root -p
```

```sql
CREATE DATABASE job_platform_db;
CREATE USER 'job_platform_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON job_platform_db.* TO 'job_platform_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

```bash
# Import migrations
mysql -u job_platform_user -p job_platform_db < database/migrations/001_create_users.sql
mysql -u job_platform_user -p job_platform_db < database/migrations/002_create_jobseekers.sql
mysql -u job_platform_user -p job_platform_db < database/migrations/003_create_recruiters.sql
mysql -u job_platform_user -p job_platform_db < database/migrations/004_create_resumes.sql
```

### 3.3 Backend Deployment

```bash
# Create app directory
sudo mkdir -p /var/www/job-platform
sudo chown $USER:$USER /var/www/job-platform

# Upload/clone backend code
cd /var/www/job-platform
# Copy your backend files here

# Install dependencies
npm install --production

# Create production environment file
nano .env
```

**Production .env:**
```env
NODE_ENV=production
PORT=5000
DB_HOST=localhost
DB_NAME=job_platform_db
DB_USER=job_platform_user
DB_PASSWORD=secure_password
JWT_SECRET=very_long_random_production_secret
FRONTEND_URL=https://yourdomain.com
```

```bash
# Start with PM2
pm2 start server.js --name "job-platform-api"
pm2 startup
pm2 save
```

### 3.4 Frontend Deployment

```bash
# Build frontend locally and upload, or:
cd frontend
npm install
npm run build

# Copy build files to nginx directory
sudo cp -r build/* /var/www/html/
```

### 3.5 Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/job-platform
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Frontend
    location / {
        root /var/www/html;
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # File uploads
    location /uploads {
        root /var/www/job-platform;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/job-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 3.6 SSL Certificate (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 4. Cloud Platform Deployment

### 4.1 Heroku Deployment

**Backend on Heroku:**

1. **Prepare Backend:**
   ```bash
   cd backend
   # Create Procfile
   echo "web: node server.js" > Procfile
   
   # Update package.json
   "scripts": {
     "start": "node server.js"
   }
   ```

2. **Deploy to Heroku:**
   ```bash
   heroku create job-platform-api
   heroku addons:create cleardb:ignite  # MySQL addon
   
   # Get database URL
   heroku config:get CLEARDB_DATABASE_URL
   
   # Set environment variables
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your_secret
   heroku config:set DATABASE_URL=mysql://...
   
   git push heroku main
   ```

**Frontend on Netlify:**

1. **Build and Deploy:**
   ```bash
   cd frontend
   npm run build
   
   # Upload build folder to Netlify
   # Or connect GitHub repo for auto-deployment
   ```

2. **Environment Variables in Netlify:**
   ```
   REACT_APP_API_URL=https://job-platform-api.herokuapp.com/api
   ```

### 4.2 Railway Deployment

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### 4.3 Render Deployment

1. Connect GitHub repository
2. Configure build commands:
   - Backend: `npm install`
   - Frontend: `npm install && npm run build`
3. Set environment variables in dashboard

---

## 5. Docker Production Deployment

### 5.1 Production Docker Compose

```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
      - ./database/migrations:/docker-entrypoint-initdb.d
    ports:
      - "3306:3306"
    restart: unless-stopped

  backend:
    build: ./backend
    environment:
      NODE_ENV: production
      DB_HOST: mysql
      DB_NAME: ${MYSQL_DATABASE}
      DB_USER: ${MYSQL_USER}
      DB_PASSWORD: ${MYSQL_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
    volumes:
      - ./backend/uploads:/app/uploads
    ports:
      - "5000:5000"
    depends_on:
      - mysql
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  mysql_data:
```

### 5.2 Production Dockerfiles

**Backend Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

**Frontend Dockerfile:**
```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 6. Monitoring and Maintenance

### 6.1 Health Monitoring

**Backend Health Endpoint:**
```javascript
// Add to routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

**Monitoring Tools:**
- **Uptime Robot**: Free uptime monitoring
- **New Relic**: Application performance monitoring
- **PM2 Monitoring**: Built-in process monitoring

### 6.2 Backup Strategy

**Database Backups:**
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u job_platform_user -p job_platform_db > backup_$DATE.sql
```

**File Backups:**
```bash
# Backup uploads directory
tar -czf uploads_backup_$DATE.tar.gz uploads/
```

### 6.3 Log Management

**PM2 Logs:**
```bash
pm2 logs job-platform-api
pm2 logs --lines 200
```

**Nginx Logs:**
```bash
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

---

## 7. Security Checklist

### 7.1 Production Security

- [ ] Change all default passwords
- [ ] Use strong JWT secrets
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Validate all inputs
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Enable database query logging
- [ ] Set up fail2ban for SSH protection

### 7.2 Environment Variables Security

Never commit these to version control:
```env
# Use strong, unique values for production
JWT_SECRET=very_long_random_string_at_least_32_characters
DB_PASSWORD=complex_database_password
MYSQL_ROOT_PASSWORD=strong_root_password
```

---

## 8. Performance Optimization

### 8.1 Backend Optimization

- Enable gzip compression
- Use connection pooling for database
- Implement Redis for caching
- Optimize database queries
- Use CDN for file uploads

### 8.2 Frontend Optimization

- Build optimization (webpack bundle analyzer)
- Image optimization
- Code splitting
- Lazy loading
- Service workers for caching

---

## 9. Troubleshooting Production Issues

### 9.1 Common Production Problems

**Application Won't Start:**
```bash
# Check PM2 status
pm2 status
pm2 logs job-platform-api

# Check port availability
netstat -tulpn | grep :5000
```

**Database Connection Issues:**
```bash
# Test database connection
mysql -u job_platform_user -p -h localhost job_platform_db

# Check MySQL service
systemctl status mysql
```

**Nginx Configuration Issues:**
```bash
# Test configuration
sudo nginx -t

# Check logs
tail -f /var/log/nginx/error.log
```

### 9.2 Performance Issues

**High Memory Usage:**
```bash
# Monitor processes
htop
pm2 monit

# Check database performance
SHOW FULL PROCESSLIST;
```

**Slow API Responses:**
```bash
# Check database slow query log
tail -f /var/log/mysql/slow-query.log

# Monitor API response times
# Use tools like New Relic or built-in logging
```

---

## 10. Scaling Considerations

### 10.1 Horizontal Scaling

- Load balancer setup (Nginx, HAProxy)
- Database replication
- File storage solutions (AWS S3, CloudFront)
- Container orchestration (Kubernetes)

### 10.2 Vertical Scaling

- Increase server resources
- Database optimization
- Caching strategies
- CDN implementation

This deployment guide should help you deploy the Job Platform MVP to various environments. Choose the deployment method that best fits your needs and budget.
