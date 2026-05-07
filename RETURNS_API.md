# Auva Returns/RMA API Documentation

## Returns Endpoints

All user returns endpoints require authentication.

### 1. Request a Return
```http
POST /returns/request
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "653f...",
  "items": [
    {
      "productId": "653f...",
      "quantity": 1,
      "reason": "defective|not_as_described|wrong_item|damaged|changed_mind|size_issue|color_mismatch|other",
      "description": "Item has a hole in the seam",
      "image": "https://..." (optional)
    }
  ],
  "customerNotes": "Please refund ASAP"
}

Response (201):
{
  "success": true,
  "message": "Return request submitted successfully",
  "return": {
    "_id": "653f...",
    "orderId": "653f...",
    "userId": "653f...",
    "items": [...],
    "status": "requested",
    "refundAmount": 29.99,
    "refundStatus": "pending",
    "requestDate": "2026-04-20T10:00:00Z"
  }
}
```

### 2. Get User's Returns
```http
GET /returns/my-returns
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "returns": [
    {
      "_id": "653f...",
      "orderId": { ... },
      "items": [...],
      "status": "approved",
      "refundAmount": 29.99,
      "refundStatus": "processed",
      "trackingNumber": "1Z999AA10123456784",
      "returnShippingLabel": "https://...",
      "requestDate": "2026-04-20T10:00:00Z",
      "approvalDate": "2026-04-21T10:00:00Z",
      "refundDate": "2026-04-25T10:00:00Z"
    }
  ]
}
```

### 3. Get Return Details
```http
GET /returns/:returnId
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "return": { ... (detailed return object) ... }
}
```

---

## Admin Returns Endpoints

All admin endpoints require admin authorization.

### 1. Get All Returns
```http
GET /returns/admin/all?status=requested&page=1
Authorization: Bearer <admin_token>

Query Parameters:
- status: requested|approved|rejected|shipped|received|refunded
- page: Page number (default 1)

Response (200):
{
  "success": true,
  "returns": [
    {
      "_id": "653f...",
      "orderId": { ... },
      "userId": { 
        "name": "John Doe",
        "email": "john@example.com"
      },
      "items": [...],
      "status": "requested",
      "refundAmount": 29.99,
      "requestDate": "2026-04-20T10:00:00Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "total": 87
  }
}
```

### 2. Approve Return
```http
PATCH /returns/:returnId/approve
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "trackingNumber": "1Z999AA10123456784",
  "returnShippingLabel": "https://example.com/label.pdf",
  "adminNotes": "Return approved. Please ship back within 14 days."
}

Response (200):
{
  "success": true,
  "message": "Return approved",
  "return": {
    "_id": "653f...",
    "status": "approved",
    "trackingNumber": "1Z999AA10123456784",
    "approvalDate": "2026-04-21T10:00:00Z"
  }
}
```

### 3. Reject Return
```http
PATCH /returns/:returnId/reject
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "adminNotes": "Item shows signs of wear beyond normal use"
}

Response (200):
{
  "success": true,
  "message": "Return rejected",
  "return": {
    "_id": "653f...",
    "status": "rejected",
    "adminNotes": "Item shows signs of wear beyond normal use"
  }
}
```

### 4. Mark Return as Shipped
```http
PATCH /returns/:returnId/shipped
Authorization: Bearer <admin_token>

Response (200):
{
  "success": true,
  "message": "Return marked as shipped",
  "return": {
    "_id": "653f...",
    "status": "shipped",
    "shippedDate": "2026-04-23T10:00:00Z"
  }
}
```

### 5. Receive Return & Process Refund
```http
PATCH /returns/:returnId/receive
Authorization: Bearer <admin_token>

Response (200):
{
  "success": true,
  "message": "Return received and refund processed",
  "return": {
    "_id": "653f...",
    "status": "received",
    "refundStatus": "processed",
    "receivedDate": "2026-04-25T10:00:00Z",
    "refundDate": "2026-04-25T10:00:00Z"
  }
}
```

---

## Return Status Flow

```
requested → approved → shipped → received → refunded
              ↓
            rejected
```

### Status Descriptions:
- **requested**: Return request submitted, awaiting admin review
- **approved**: Return approved, customer receives shipping label
- **rejected**: Return declined by admin
- **shipped**: Customer has shipped the item back
- **received**: Warehouse has received the returned item
- **refunded**: Refund has been processed to customer's account

### Refund Status:
- **pending**: Refund processing in progress
- **processed**: Refund successfully sent to customer
- **failed**: Refund processing failed (manual review needed)

---

## Return Reasons

Customers can select from these predefined return reasons:
- `defective` - Item is broken or not working
- `not_as_described` - Item doesn't match the product description
- `wrong_item` - Wrong item was shipped
- `damaged` - Item arrived damaged
- `changed_mind` - Changed mind about the purchase
- `size_issue` - Item doesn't fit properly
- `color_mismatch` - Color is different than expected
- `other` - Other reason (customer can provide details)

---

## Return Policy

- **Return Window**: 30 days from order date
- **Condition**: Items must be in original condition with tags attached
- **Refund Processing**: 5-7 business days after warehouse receives item
- **Refund Method**: Original payment method
