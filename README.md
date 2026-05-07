# 🛍️ Fashion E-Commerce Platform

A production-grade, Amazon-inspired fashion e-commerce website with a complete backend, authentication, payment processing, and admin dashboard. Built with React, Express, MongoDB, and Paystack.

## 🚀 Features

### Core Features
- ✅ User registration, login, password reset (email verification)
- ✅ JWT authentication with refresh tokens
- ✅ Role-based access (Admin & Customer)
- ✅ Product catalog with advanced filtering & search
- ✅ Shopping cart with guest/user session persistence
- ✅ Checkout flow with Paystack payment integration
- ✅ Order management & history
- ✅ Wishlist & recently viewed products
- ✅ Product reviews & ratings
- ✅ Admin dashboard (product & order management)
- ✅ Coupon/discount codes
- ✅ Email notifications (order confirmations)
- ✅ Image uploads via Cloudinary

### Technical Features
- ✅ Rate limiting (brute-force protection)
- ✅ Security headers (Helmet.js)
- ✅ CORS configured
- ✅ Responsive design (mobile-first)
- ✅ Loading skeletons & toast notifications
- ✅ 404 error handling
- ✅ Global error handling

## 📋 Prerequisites

- **Node.js** ≥ 16.x
- **MongoDB** (Atlas free tier or local)
- **Paystack Account** (test mode)
- **Cloudinary Account** (free tier)
- **Email Service** (Gmail App Password or Nodemailer)

## 🔧 Installation & Setup

### 1. Clone Repository
```bash
git clone <repo-url>
cd e-commerce
```

### 2. Server Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your credentials
npm run seed  # Populate database with 20+ products
npm run dev   # Start server on http://localhost:5000
```

### 3. Client Setup
```bash
cd ../client
npm install
cp .env.example .env
# Edit .env with your backend URL
npm run dev   # Start frontend on http://localhost:5173
```

## 🔑 Environment Variables

### Server (.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fashion-db
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRY=7d
PAYSTACK_SECRET_KEY=your_paystack_secret_key_here
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
NODE_ENV=development
```

### Client (.env)
```env
VITE_API_URL=http://localhost:5000
VITE_PAYSTACK_PUBLIC_KEY=your_paystack_public_key_here
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User signup
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh-token` - Refresh JWT token
- `GET /api/auth/logout` - Logout & clear cookies

### Products
- `GET /api/products` - List products (with filters/search/pagination)
- `GET /api/products/:id` - Get product details

### Shopping Cart
- `POST /api/cart` - Add item to cart
- `GET /api/cart` - Get cart items
- `PUT /api/cart/:itemId` - Update item quantity
- `DELETE /api/cart/:itemId` - Remove item

### Orders
- `POST /api/orders/checkout` - Create order with Paystack payment
- `GET /api/orders/my-orders` - Get customer's orders

### Admin
- `GET /api/admin/orders` - View all orders
- `PATCH /api/admin/orders/:orderId` - Update order status
- `POST /api/admin/products` - Add new product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product

## 🧪 Test Credentials

### Admin Account
- Email: `admin@fashionstore.com`
- Password: `Admin123!`

### Demo Customer Account
- Email: `user@example.com`
- Password: `Password123!`

## 💳 Paystack Test Cards

| Card | Number | Exp | CVC |
|------|--------|-----|-----|
| Visa | 4242 4242 4242 4242 | Any future date | Any 3 digits |
| Fail | 4000 0000 0000 0002 | Any future date | Any 3 digits |

## 📁 Project Structure

```
e-commerce/
├── server/
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── Coupon.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   ├── controllers/
│   ├── utils/
│   ├── seeds/
│   └── server.js
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── redux/
│   │   ├── utils/
│   │   ├── styles/
│   │   └── App.jsx
│   └── index.html
└── README.md
```

## 🚀 Development

### Start Development Servers
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

### Build for Production
```bash
# Backend
cd server && npm run build

# Frontend
cd client && npm run build
```

## 🐳 Docker Deployment (Optional)

```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 🔐 Security Notes

- All passwords are hashed with bcrypt
- JWTs stored in httpOnly cookies
- Paystack keys use environment variables
- CORS restricted to frontend domain
- Rate limiting on auth endpoints
- Input validation on all endpoints

## 📧 Email Configuration

For Gmail:
1. Enable 2-factor authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use 16-character password in EMAIL_PASSWORD

## 🚢 Deployment

### Backend (Render/Cyclic)
1. Push code to GitHub
2. Connect repository to Render
3. Set environment variables in dashboard
4. Deploy

### Frontend (Vercel/Netlify)
1. Connect GitHub repository
2. Set `VITE_API_URL` to production backend URL
3. Deploy

## 📝 Database Models

### User
```javascript
{ name, email, passwordHash, addresses: [], wishlist: [], role, createdAt }
```

### Product
```javascript
{ name, slug, description, price, category, brand, sizes: [{ size, stock }], images: [], ratings: [], createdAt }
```

### Order
```javascript
{ userId, items: [], shippingAddress, totalAmount, status, paymentIntentId, createdAt }
```

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m "Add new feature"`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details

## 💬 Support

For issues and questions, please open an issue on GitHub or contact support@fashionstore.com

---

**Happy coding! 🚀**
