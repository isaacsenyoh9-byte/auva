# API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication
Most endpoints require JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

Or token in httpOnly cookie (automatically sent by browser)

---

## Auth Endpoints

### 1. Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}

Response (201):
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "653f...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 2. Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!"
}

Response (200):
{
  "success": true,
  "message": "Logged in successfully",
  "user": {
    "id": "653f...",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "user"
  },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 3. Logout
```http
GET /auth/logout

Response (200):
{
  "success": true,
  "message": "Logged out successfully"
}
```

### 4. Get Profile
```http
GET /auth/profile
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "user": {
    "id": "653f...",
    "name": "John Doe",
    "email": "user@example.com",
    "phone": "1234567890",
    "role": "user",
    "addresses": [],
    "wishlist": [],
    "createdAt": "2026-04-20T10:00:00Z"
  }
}
```

### 5. Update Profile
```http
PUT /auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "phone": "9876543210"
}

Response (200):
{
  "success": true,
  "message": "Profile updated successfully",
  "user": { ... }
}
```

### 6. Add Address
```http
POST /auth/address
Authorization: Bearer <token>
Content-Type: application/json

{
  "street": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001",
  "country": "USA",
  "isDefault": true
}

Response (200):
{
  "success": true,
  "message": "Address added successfully",
  "addresses": [{ ... }]
}
```

### 7. Update Address
```http
PUT /auth/address/:addressId
Authorization: Bearer <token>
Content-Type: application/json

{
  "street": "456 Oak Ave",
  "city": "Boston",
  "state": "MA",
  "zipCode": "02101",
  "country": "USA",
  "isDefault": false
}

Response (200):
{
  "success": true,
  "message": "Address updated successfully",
  "addresses": [{ ... }]
}
```

### 8. Delete Address
```http
DELETE /auth/address/:addressId
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Address deleted successfully",
  "addresses": [{ ... }]
}
```

---

## Product Endpoints

### 1. Get Products (with filters)
```http
GET /products?category=Men&minPrice=20&maxPrice=100&sort=price-low&page=1

Query Parameters:
- category: all|Men|Women|Kids|Accessories
- brand: Brand name
- minPrice: Minimum price
- maxPrice: Maximum price
- search: Search term
- sort: relevance|price-low|price-high|rating|newest
- page: Page number (default 1)
- limit: Items per page (default 20)

Response (200):
{
  "success": true,
  "products": [
    {
      "_id": "653f...",
      "name": "Premium Cotton T-Shirt",
      "slug": "premium-cotton-t-shirt",
      "price": 29.99,
      "originalPrice": 39.99,
      "discount": 25,
      "category": "Men",
      "brand": "StyleCo",
      "mainImage": "https://...",
      "images": [{ url: "...", alt: "..." }],
      "sizes": [{ size: "M", stock: 15 }],
      "averageRating": 4.5,
      "totalReviews": 12
    }
  ],
  "pagination": {
    "total": 120,
    "page": 1,
    "limit": 20,
    "pages": 6
  }
}
```

### 2. Get Product by ID
```http
GET /products/653f...

Response (200):
{
  "success": true,
  "product": {
    "_id": "653f...",
    "name": "Premium Cotton T-Shirt",
    "description": "High-quality 100% cotton t-shirt...",
    "price": 29.99,
    "category": "Men",
    "brand": "StyleCo",
    "sizes": [
      { size: "S", stock: 15 },
      { size: "M", stock: 20 },
      { size: "L", stock: 18 }
    ],
    "images": [{ url: "...", alt: "Front view" }],
    "ratings": [
      {
        "userId": "...",
        "score": 5,
        "comment": "Great quality!",
        "createdAt": "2026-04-20T10:00:00Z"
      }
    ],
    "averageRating": 4.5,
    "totalReviews": 12
  }
}
```

### 3. Get Featured Products
```http
GET /products/featured

Response (200):
{
  "success": true,
  "products": [{ ... }, { ... }]
}
```

### 4. Add Product Review
```http
POST /products/:productId/review
Authorization: Bearer <token>
Content-Type: application/json

{
  "score": 5,
  "comment": "Excellent quality and fit!"
}

Response (200):
{
  "success": true,
  "message": "Review added successfully",
  "product": { ... }
}
```

---

## Cart Endpoints

### 1. Add to Cart
```http
POST /cart
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "653f...",
  "quantity": 2,
  "size": "M",
  "color": "Black"
}

Response (200):
{
  "success": true,
  "message": "Item added to cart",
  "cart": {
    "items": [...],
    "totalItems": 2,
    "totalPrice": 59.98
  }
}
```

### 2. Get Cart
```http
GET /cart
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "cart": {
    "items": [
      {
        "productId": "653f...",
        "quantity": 2,
        "size": "M",
        "color": "Black",
        "price": 29.99
      }
    ],
    "totalItems": 2,
    "totalPrice": 59.98
  }
}
```

### 3. Update Cart Item
```http
PUT /cart/:itemId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}

Response (200):
{
  "success": true,
  "message": "Cart item updated",
  "cart": { ... }
}
```

### 4. Remove from Cart
```http
DELETE /cart/:itemId
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Item removed from cart",
  "cart": { ... }
}
```

### 5. Clear Cart
```http
DELETE /cart
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Cart cleared"
}
```

---

## Order Endpoints

### 1. Create Order (Checkout)
```http
POST /orders/checkout
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "shippingMethod": "standard|express",
  "couponCode": "WELCOME20"
}

Response (200):
{
  "success": true,
  "message": "Payment intent created",
  "order": {
    "_id": "653f...",
    "userId": "653f...",
    "items": [...],
    "totalAmount": 150.50,
    "status": "pending",
    "paymentIntentId": "pi_..."
  },
  "clientSecret": "pi_...._secret_..."
}
```

### 2. Confirm Payment
```http
POST /orders/confirm-payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "653f...",
  "paymentIntentId": "pi_..."
}

Response (200):
{
  "success": true,
  "message": "Payment confirmed and order created",
  "order": {
    "_id": "653f...",
    "status": "confirmed",
    "paymentStatus": "completed"
  }
}
```

### 3. Get User Orders
```http
GET /orders/my-orders
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "orders": [
    {
      "_id": "653f...",
      "items": [...],
      "totalAmount": 150.50,
      "status": "delivered",
      "createdAt": "2026-04-20T10:00:00Z"
    }
  ]
}
```

### 4. Get Order Details
```http
GET /orders/:orderId
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "order": { ... }
}
```

### 5. Cancel Order
```http
PATCH /orders/:orderId/cancel
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Order cancelled successfully",
  "order": {
    "_id": "653f...",
    "status": "cancelled"
  }
}
```

---

## Admin Endpoints

All admin endpoints require admin authorization header.

### 1. Add Product
```http
POST /admin/products
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "New Product",
  "description": "Product description...",
  "price": 49.99,
  "category": "Men",
  "brand": "BrandName",
  "sizes": [
    { "size": "M", "stock": 20 },
    { "size": "L", "stock": 15 }
  ],
  "colors": ["Black", "White"],
  "mainImage": "https://...",
  "images": [{ "url": "https://...", "alt": "Front view" }]
}

Response (201):
{
  "success": true,
  "message": "Product added successfully",
  "product": { ... }
}
```

### 2. Update Product
```http
PUT /admin/products/:productId
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Updated Product Name",
  "price": 59.99,
  "discount": 10,
  "isFeatured": true
}

Response (200):
{
  "success": true,
  "message": "Product updated successfully",
  "product": { ... }
}
```

### 3. Delete Product
```http
DELETE /admin/products/:productId
Authorization: Bearer <admin_token>

Response (200):
{
  "success": true,
  "message": "Product deleted successfully"
}
```

### 4. Get All Orders
```http
GET /admin/orders?status=pending&page=1

Query Parameters:
- status: pending|confirmed|shipped|delivered|cancelled
- page: Page number
- limit: Items per page

Response (200):
{
  "success": true,
  "orders": [...],
  "pagination": { ... }
}
```

### 5. Update Order Status
```http
PATCH /admin/orders/:orderId
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "shipped"
}

Response (200):
{
  "success": true,
  "message": "Order status updated",
  "order": { ... }
}
```

### 6. Get Admin Stats
```http
GET /admin/stats
Authorization: Bearer <admin_token>

Response (200):
{
  "success": true,
  "stats": {
    "totalProducts": 150,
    "totalOrders": 450,
    "totalUsers": 320,
    "totalRevenue": 45000.50
  },
  "recentOrders": [...],
  "lowStockProducts": [...]
}
```

### 7. Create Coupon
```http
POST /admin/coupons
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "code": "SUMMER20",
  "discountType": "percentage",
  "discountValue": 20,
  "minOrderValue": 50,
  "expiresAt": "2026-05-20T00:00:00Z"
}

Response (201):
{
  "success": true,
  "message": "Coupon created successfully",
  "coupon": { ... }
}
```

### 8. Get All Coupons
```http
GET /admin/coupons
Authorization: Bearer <admin_token>

Response (200):
{
  "success": true,
  "coupons": [...]
}
```

### 9. Update Coupon
```http
PUT /admin/coupons/:couponId
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "isActive": false,
  "discountValue": 25
}

Response (200):
{
  "success": true,
  "message": "Coupon updated",
  "coupon": { ... }
}
```

### 10. Get All Users
```http
GET /admin/users?page=1

Response (200):
{
  "success": true,
  "users": [...],
  "pagination": { ... }
}
```

### 11. Deactivate User
```http
PATCH /admin/users/:userId/deactivate
Authorization: Bearer <admin_token>

Response (200):
{
  "success": true,
  "message": "User deactivated",
  "user": { ... }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description here"
}
```

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (no token)
- `403` - Forbidden (insufficient permission)
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `429` - Too Many Requests (rate limited)
- `500` - Server Error

---

## Rate Limiting

- **Login attempts**: 5 per 15 minutes per IP
- **Registration**: 3 per hour per IP
- **General requests**: 100 per 15 minutes per IP

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1650000000
```

---

## Authentication

### Token Format
```
JWT Header: Authorization: Bearer <token>
Cookie: token=<token> (httpOnly)
```

### Token Expiry
- Access Token: 7 days
- Refresh Token: 30 days

### Refresh Token
When access token expires, use refresh token to get new token:
```http
POST /auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

## Testing with Curl

### Example: Get Products
```bash
curl -X GET "http://localhost:5000/api/products?category=Men&sort=price-low" \
  -H "Content-Type: application/json"
```

### Example: Login
```bash
curl -X POST "http://localhost:5000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'
```

### Example: Protected Route
```bash
curl -X GET "http://localhost:5000/api/auth/profile" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Testing with Postman

1. Import this documentation
2. Create environment variables:
   - `baseUrl` = http://localhost:5000/api
   - `token` = (get from login response)
3. Use bearer token in Authorization tab
4. Test each endpoint

---

**API Documentation Version**: 1.0  
**Last Updated**: April 2026
