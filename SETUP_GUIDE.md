# Complete E-Commerce Platform Setup Guide

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Node.js ≥ 16.x
- MongoDB (Atlas or local)
- Git

### Step 1: Clone/Open Project
```bash
# Navigate to the project directory
cd e-commerce
```

### Step 2: Backend Setup
```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials:
# - MongoDB connection string
# - JWT secret
# - Paystack keys (optional for testing)
# - Email credentials

# Seed database with demo data
npm run seed

# Start development server
npm run dev
# Server runs on http://localhost:5000
```

### Step 3: Frontend Setup
```bash
cd ../client

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env:
# VITE_API_URL=http://localhost:5000
# VITE_PAYSTACK_PUBLIC_KEY=your_paystack_public_key

# Start development server
npm run dev
# Client runs on http://localhost:5173
```

---

## 🔐 Environment Variables

### Server (.env)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fashion-db

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long
JWT_EXPIRY=7d
JWT_REFRESH_EXPIRY=30d

# Paystack Payment
PAYSTACK_SECRET_KEY=your_paystack_secret_key_here

# Cloudinary (File Uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Service
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password

# CORS
FRONTEND_URL=http://localhost:5173
```

### Client (.env)

```env
VITE_API_URL=http://localhost:5000
VITE_PAYSTACK_PUBLIC_KEY=your_paystack_public_key_here
```

---

## 📋 Default Test Credentials

### Admin Account
- **Email**: admin@fashionstore.com
- **Password**: Admin123!
- **Access**: Full admin dashboard access

### Demo Customer
- **Email**: user@example.com
- **Password**: Password123!
- **Access**: Regular customer features

### Paystack Test Card
- **Number**: 4242 4242 4242 4242
- **Expiry**: Any future date (MM/YY)
- **CVC**: Any 3 digits

---

## 🏗️ Project Structure

```
e-commerce/
├── server/                    # Express.js Backend
│   ├── config/
│   │   └── database.js       # MongoDB connection
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Cart.js
│   │   └── Coupon.js
│   ├── controllers/          # Business logic
│   ├── routes/               # API endpoints
│   ├── middleware/           # Auth, errors, rate limiting
│   ├── utils/                # Helpers
│   ├── seeds/                # Database seeders
│   └── server.js             # Entry point
│
├── client/                    # React.js Frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── redux/            # State management
│   │   ├── utils/            # API client, helpers
│   │   ├── styles/           # CSS files
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── index.html
│
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register          - Create new account
POST   /api/auth/login             - User login
GET    /api/auth/logout            - User logout
GET    /api/auth/profile           - Get user profile
PUT    /api/auth/profile           - Update profile
POST   /api/auth/address           - Add address
PUT    /api/auth/address/:id       - Update address
DELETE /api/auth/address/:id       - Delete address
```

### Products
```
GET    /api/products               - List products (with filters)
GET    /api/products/:id           - Get product details
GET    /api/products/slug/:slug    - Get by slug
GET    /api/products/featured      - Get featured products
POST   /api/products/:id/review    - Add review (auth required)
```

### Cart
```
POST   /api/cart                   - Add to cart
GET    /api/cart                   - Get cart items
PUT    /api/cart/:itemId           - Update quantity
DELETE /api/cart/:itemId           - Remove item
DELETE /api/cart                   - Clear cart
```

### Orders
```
POST   /api/orders/checkout        - Create order (auth required)
POST   /api/orders/confirm-payment - Confirm payment
GET    /api/orders/my-orders       - Get user's orders
GET    /api/orders/:orderId        - Get order details
PATCH  /api/orders/:orderId/cancel - Cancel order
```

### Admin
```
POST   /api/admin/products         - Add product (admin)
PUT    /api/admin/products/:id     - Update product (admin)
DELETE /api/admin/products/:id     - Delete product (admin)
GET    /api/admin/orders           - Get all orders (admin)
PATCH  /api/admin/orders/:id       - Update order status (admin)
GET    /api/admin/stats            - Dashboard stats (admin)
GET    /api/admin/users            - Get all users (admin)
POST   /api/admin/coupons          - Create coupon (admin)
GET    /api/admin/coupons          - Get coupons (admin)
```

---

## 🧪 Testing

### Test Scenarios

1. **User Registration & Login**
   - Register with new email
   - Login with credentials
   - Verify JWT token in localStorage

2. **Shopping Flow**
   - Browse products with filters
   - Add items to cart
   - Update quantities
   - Apply coupon code
   - Proceed to checkout

3. **Checkout**
   - Fill shipping address
   - Select shipping method
   - Review order summary
   - Process payment with Paystack test card

4. **Admin Features**
   - Login as admin
   - View dashboard stats
   - View all orders
   - Update order status
   - Create/manage coupons

---

## 🚢 Deployment

### Backend (Render.com)

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Render**
   - Sign up at render.com
   - Create new Web Service
   - Connect GitHub repository
   - Set Build Command: `npm install`
   - Set Start Command: `npm start`
   - Add environment variables

3. **Add MongoDB Atlas**
   - Create cluster at mongodb.com
   - Copy connection string
   - Add to Render environment

### Frontend (Vercel)

1. **Connect Repository**
   - Sign up at vercel.com
   - Import GitHub project
   - Select `client` as root directory

2. **Environment Variables**
   - `VITE_API_URL` = your backend URL
   - `VITE_PAYSTACK_PUBLIC_KEY` = your Paystack key

3. **Deploy**
   - Vercel auto-deploys on push

---

## 🔐 Security Checklist

- [ ] Change JWT_SECRET to strong random value
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS in production
- [ ] Set secure CORS policies
- [ ] Validate all user inputs
- [ ] Use HTTPS-only cookies
- [ ] Enable rate limiting
- [ ] Hash passwords with bcrypt
- [ ] Keep dependencies updated

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Check MONGODB_URI in .env
Verify MongoDB cluster IP whitelist
Ensure credentials are correct
```

### CORS Error
```
Check FRONTEND_URL in server .env
Verify client API_URL matches server
```

### Port Already in Use
```bash
# Find process using port
lsof -i :5000  # on macOS/Linux
netstat -ano | findstr :5000  # on Windows

# Kill process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows
```

### Module Not Found
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📱 Features Implemented

### Frontend
- ✅ Responsive design (mobile-first)
- ✅ Product browsing with filters
- ✅ Shopping cart management
- ✅ User authentication
- ✅ Order checkout
- ✅ Admin dashboard
- ✅ Loading skeletons
- ✅ Toast notifications
- ✅ Dark mode ready

### Backend
- ✅ JWT authentication
- ✅ Password hashing
- ✅ Rate limiting
- ✅ CORS & security headers
- ✅ Paystack integration
- ✅ Email notifications
- ✅ Product filtering
- ✅ Cart management
- ✅ Order processing
- ✅ Admin operations

---

## 📞 Support

For issues or questions:
- Check README.md
- Review error logs
- Check server console output
- Verify environment variables

---

## 📄 License

MIT License - feel free to use for personal and commercial projects

---

**Happy shopping! 🛍️**
