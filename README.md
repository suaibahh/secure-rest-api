# Secure REST API with HTTPS and JWT

Secure REST API menggunakan Node.js dengan autentikasi JWT, HTTPS, dan berbagai fitur keamanan untuk deployment di platform cloud gratis seperti Railway.app atau Render.com.

## ✨ Fitur

- 🔐 **JWT Authentication** - Token-based authentication
- 🔒 **HTTPS Support** - Automatic SSL/TLS encryption
- 🛡️ **Security Headers** - Menggunakan Helmet
- ⚡ **Rate Limiting** - Mencegah brute force attacks
- ✅ **Input Validation** - Menggunakan express-validator
- 🔑 **Password Hashing** - Menggunakan bcryptjs
- 🌐 **CORS Protection** - Cross-Origin Resource Sharing configuration

## 📦 Instalasi

1. Clone repository
```bash
git clone <repository-url>
cd secure-api-jwt
```

2. Install dependencies
```bash
npm install
```

3. Setup environment variables
```bash
cp .env.example .env
# Edit .env file dengan konfigurasi yang sesuai
```

4. Jalankan server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🚀 Endpoints

### Public Endpoints

#### 1. Register User
```http
POST /api/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### 2. Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "johndoe",
      "email": "john@example.com"
    }
  }
}
```

#### 3. Health Check
```http
GET /api/health
```

### Protected Endpoints (Requires JWT Token)

Headers diperlukan:
```http
Authorization: Bearer <your-token>
```

#### 1. Get Profile
```http
GET /api/profile
Authorization: Bearer <token>
```

#### 2. Get All Products
```http
GET /api/products
Authorization: Bearer <token>
```

#### 3. Get Single Product
```http
GET /api/products/:id
Authorization: Bearer <token>
```

#### 4. Create Product
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Monitor",
  "price": 2500000,
  "stock": 15
}
```

#### 5. Update Product
```http
PUT /api/products/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 14000000,
  "stock": 8
}
```

#### 6. Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer <token>
```

## 🌐 Deployment ke Platform Cloud Gratis

### Railway.app (Recommended)

1. Buat akun di [railway.app](https://railway.app)
2. Hubungkan dengan GitHub
3. Push code ke GitHub repository
4. Di Railway: **New Project → Deploy from GitHub**
5. Tambahkan Environment Variables di Railway dashboard:
   - `JWT_SECRET` - Secret key untuk JWT (generate random string)
   - `JWT_EXPIRE` - Token expiration (default: 24h)
   - `NODE_ENV` - Set ke `production`
6. Railway otomatis menyediakan HTTPS
7. API akan tersedia di: `https://your-app.up.railway.app`

### Render.com

1. Buat akun di [render.com](https://render.com)
2. New → **Web Service**
3. Connect GitHub repository
4. Konfigurasi:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Tambahkan Environment Variables:
   - `JWT_SECRET`
   - `JWT_EXPIRE`
   - `NODE_ENV=production`
6. Deploy
7. API akan tersedia di: `https://your-app.onrender.com`

## 🔧 Environment Variables

```env
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=24h
NODE_ENV=production
```

**PENTING**: 
- Ganti `JWT_SECRET` dengan random string yang kuat di production
- Gunakan panjang minimal 32 karakter
- Jangan commit file `.env` ke repository

## 🛡️ Security Features

1. **HTTPS** - Automatic SSL/TLS encryption di Railway/Render
2. **JWT Authentication** - Token-based auth dengan expiration
3. **Password Hashing** - bcryptjs dengan salt rounds 10
4. **Rate Limiting** - Mencegah brute force (100 req/15min untuk umum, 5 req/15min untuk login)
5. **Helmet** - Security headers (XSS, HSTS, dll)
6. **CORS** - Cross-Origin Resource Sharing protection
7. **Input Validation** - Express-validator untuk data validation
8. **Error Handling** - Global error handler

## 📝 Testing dengan Postman/Thunder Client

### 1. Register User
```json
POST http://localhost:3000/api/register
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "test123"
}
```

### 2. Login & Copy Token
```json
POST http://localhost:3000/api/login
{
  "email": "test@example.com",
  "password": "test123"
}
```

### 3. Get Products (dengan token)
```json
GET http://localhost:3000/api/products
Headers: Authorization: Bearer <token-dari-login>
```

## 🎯 Teknologi yang Digunakan

- **Express.js** - Web framework
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security headers
- **CORS** - Cross-Origin Resource Sharing
- **express-rate-limit** - Rate limiting
- **express-validator** - Input validation

## 📄 License

MIT

## 👤 Author

Created for Cloud Networking and Cyber Security assignment


