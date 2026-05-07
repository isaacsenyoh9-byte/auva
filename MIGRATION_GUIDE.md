# Migration Guide: Paystack to Paystack

## Overview
This project has been migrated from Paystack payment integration to Paystack payment gateway.

## What Changed

### 1. Removed Files/Unused Code
- ❌ `/server/utils/paystackUtils.js` - **DEPRECATED** (no longer needed)
  - Use `paystackUtils.js` instead
- ❌ `/server/utils/paystackUtils.js` - **DEPRECATED** (no longer needed)
  
### 2. New Files Added
- ✅ `/server/utils/paystackUtils.js` - Paystack integration utilities
- ✅ `/server/models/Return.js` - Returns/RMA system
- ✅ `/server/controllers/returnController.js` - Return request handling
- ✅ `/server/routes/returnRoutes.js` - Return API routes
- ✅ `/client/src/pages/Returns.jsx` - Frontend returns page

### 3. Package Changes

#### Server (`/server/package.json`)
```diff
- "paystack": "^14.0.0"
```
(axios is already included)

#### Client (`/client/package.json`)
```diff
- "@paystack/react-paystack-js": "^2.4.0"
- "@paystack/paystack-js": "^1.46.0"
```

### 4. Environment Variables

#### Server (`.env` / `docker-compose.yml`)
```diff
# Before (Paystack)
- PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key_here
- PAYSTACK_WEBHOOK_SECRET=whsec_test_your_webhook_secret

# After (Paystack)
+ PAYSTACK_SECRET_KEY=your_paystack_secret_key_here
```

#### Client (`.env`)
```diff
# Before
- VITE_PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key_here

# After
+ VITE_PAYSTACK_PUBLIC_KEY=your_paystack_public_key_here
```

### 5. Controller Changes

#### `/server/controllers/orderController.js`
```diff
- import { createPaymentIntent } from '../utils/paystackUtils.js';
+ import { verifyPayment } from '../utils/paystackUtils.js';
```

### 6. API Endpoints Added

New endpoints for Returns/RMA system:
```
POST   /api/returns/request          - User requests a return
GET    /api/returns/my-returns       - User views their returns
GET    /api/returns/:returnId        - Get return details
GET    /api/returns/admin/all        - Admin views all returns
PATCH  /api/returns/:returnId/approve - Admin approves return
PATCH  /api/returns/:returnId/reject  - Admin rejects return
PATCH  /api/returns/:returnId/shipped - Admin marks shipped
PATCH  /api/returns/:returnId/receive - Admin receives item & processes refund
```

### 7. Email Templates

New email functions in `/server/utils/emailService.js`:
```javascript
sendReturnConfirmation(email, returnData)      - Return request confirmation
sendReturnStatusUpdate(email, returnData, status) - Return status updates
```

### 8. Frontend Routes

New route added to `/client/src/App.jsx`:
```javascript
<Route path="/returns" element={<Returns />} />
```

---

## Migration Checklist

- [x] Remove Paystack imports from orderController
- [x] Remove Paystack from package.json
- [x] Create Paystack utilities
- [x] Update environment variables
- [x] Update docker-compose.yml
- [x] Add Returns model
- [x] Add Returns controller
- [x] Add Returns routes
- [x] Create Returns frontend page
- [x] Add Returns routes to App.jsx
- [x] Update email service with return emails
- [x] Update documentation
- [x] Update copilot-instructions.md

---

## Testing

### Backend Testing
1. Start server: `cd server && npm run dev`
2. Test return endpoints with Postman or curl
3. Verify Paystack payment initialization
4. Test refund processing

### Frontend Testing
1. Start client: `cd client && npm run dev`
2. Navigate to `/returns` page
3. Create a test return request
4. Check admin dashboard for pending returns
5. Approve/reject returns and verify emails

### Paystack Setup
1. Get Paystack API keys from https://dashboard.paystack.com
2. Add keys to `.env` file
3. Use test cards or Paystack sandbox credentials

---

## Key Differences: Paystack vs Paystack

| Feature | Paystack | Paystack |
|---------|--------|--------------|
| **Payment Methods** | Cards, Bank Transfers | Cards, Mobile Money, USSD, Bank Transfers |
| **Regions** | Global | Africa-focused |
| **Currencies** | Multiple | Multiple |
| **Documentation** | Extensive | Good |
| **Integration** | Complex webhooks | Straightforward API |
| **Refunds** | Via webhook | Manual API call |

---

## NEW FEATURE: Returns/RMA System

### Features
✅ Customers can request returns within 30 days of order  
✅ Track return status in real-time  
✅ Automatic refund processing when admin receives item  
✅ Return reasons with detailed descriptions  
✅ Admin dashboard for managing returns  
✅ Email notifications for all status changes  
✅ Stock restoration when item is received  

### Return Workflow
1. **Customer initiates return** - Provides reason and description
2. **Admin reviews** - Approves or rejects with notes
3. **Customer ships item** - Using provided return label
4. **Admin receives** - Verifies condition, processes refund
5. **Refund issued** - Automatically credited to original payment method

---

## Files to Archive/Delete

These files are no longer used and can be removed:
- `/server/utils/paystackUtils.js` ⚠️ DEPRECATED

---

## Documentation Updates

New/Updated Documentation:
- ✅ `/RETURNS_API.md` - Complete Returns API documentation
- ✅ `/.github/copilot-instructions.md` - Updated tech stack
- ✅ `/docker-compose.yml` - Updated environment variables
- ✅ `.env` files - Updated payment provider keys

---

## Support

For issues with:
- **Paystack Integration**: Check `paystackUtils.js` for error handling
- **Returns System**: Refer to `RETURNS_API.md` for endpoint details
- **Email Notifications**: Check `emailService.js` for email templates

---

## Version Info
- **Migration Date**: May 1, 2026
- **Paystack Removed**: ✅
- **Paystack Added**: ✅
- **Returns System Added**: ✅
- **Breaking Changes**: None (payment flow remains similar)
