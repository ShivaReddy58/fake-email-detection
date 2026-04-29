# MailGuard - Quick Start Guide

## What's New

✓ **Fixed**: Confidence percentage (now 0-100%, not 9300%)
✓ **Enhanced**: Email message analysis with balanced scoring
✓ **Perfected**: URL detection with 10+ phishing indicators
✓ **Added**: MongoDB integration for user & analysis data
✓ **Added**: JWT authentication & user management
✓ **Added**: Per-user analysis history & statistics

## Installation

### 1. Install Dependencies
```bash
npm install mongodb bcryptjs jsonwebtoken
```

### 2. Setup MongoDB
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create free cluster
- Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/mailguard`

### 3. Configure Environment
Create `.env.local`:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/mailguard
JWT_SECRET=your-random-secret-key-here
```

### 4. Run the App
```bash
npm run dev
```

## How It Works Now

### User Journey
1. **Register** → Email & password stored in MongoDB
2. **Login** → Receive JWT token (valid 7 days)
3. **Analyze Email** → Get classification & risk score (0-100)
4. **Save Analysis** → Stored in MongoDB linked to user
5. **View History** → All analyses with statistics

### Scoring System (0-100 Scale)
- **0-40**: ✅ Likely Legitimate
- **40-70**: ⚠️ Suspicious
- **70-100**: ❌ Likely Phishing

### URL Analysis Now Detects
- Direct IP addresses (e.g., 192.168.1.1)
- Domain spoofing (paypa1 → paypal)
- Internationalized domains (potential homograph attacks)
- Display text mismatches (href ≠ visible link text)
- Suspicious query parameters
- Unusual ports and protocols
- URL encoding obfuscation

### Email Message Analysis
- Urgency language ("urgent", "act now", etc.)
- Payment requests ("credit card", "billing", etc.)
- Spoofing attempts ("verify", "confirm", etc.)
- Impersonation patterns ("dear customer", etc.)
- Suspicious phrases (regex-based patterns)

## API Quick Reference

### Endpoints (All secured except /api/analyze)

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/auth/register` | POST | No | Create user account |
| `/api/auth/login` | POST | No | Login, get JWT token |
| `/api/analyze` | POST | No | Analyze email content |
| `/api/analysis/save` | POST | Yes* | Save analysis to user |
| `/api/analysis/history` | GET | Yes* | Get user's analyses |

*Pass token: `Authorization: Bearer {token}`

### Register
```bash
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "fullName": "John Doe"
}
```
Returns: `{userId, email, fullName, token}`

### Login
```bash
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```
Returns: `{token, user: {id, email, fullName}}`

### Analyze Email
```bash
POST /api/analyze
{
  "email_content": "Your email text here..."
}
```
Returns: Analysis with classification (0-100 scale)

### Save Analysis (Authenticated)
```bash
POST /api/analysis/save
Headers: Authorization: Bearer {token}
{
  "emailContent": "...",
  "classification": "PHISHING",
  "confidence": 85,
  "riskScore": 85,
  "riskFactors": [...],
  "analysis": "...",
  "links": [],
  "phishingRiskScore": 85,
  "suspiciousLinkCount": 2,
  "criticalLinkCount": 0,
  "contentAnalysis": {...},
  "tags": ["banking", "urgent"]
}
```

### Get Analysis History
```bash
GET /api/analysis/history?limit=50
Headers: Authorization: Bearer {token}
```
Returns: `{analyses: [...], stats: {totalAnalyses, phishingDetected, ...}}`

## Database Structure

### Users Collection
```javascript
{
  _id: ObjectId,
  email: string (unique),
  fullName: string,
  passwordHash: string,
  createdAt: Date,
  preferences: {
    emailNotifications: boolean,
    darkMode: boolean
  }
}
```

### Analyses Collection
```javascript
{
  _id: ObjectId,
  userId: string,          // Links to users._id
  emailContent: string,
  classification: string,  // LEGITIMATE | SUSPICIOUS | PHISHING
  confidence: number,      // 0-100
  riskScore: number,       // 0-100
  riskFactors: string[],
  analysis: string,
  links: object[],
  phishingRiskScore: number,
  createdAt: Date
}
```

## Example Usage

### 1. Create Account & Login
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123","fullName":"Test"}'

# Login (get token)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123"}'
```

### 2. Analyze Email
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"email_content":"Click here to verify your account urgently!!"}'
```

### 3. Save Analysis (with token)
```bash
TOKEN="your-jwt-token-here"
curl -X POST http://localhost:3000/api/analysis/save \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "emailContent":"...",
    "classification":"PHISHING",
    "confidence":85,
    "riskScore":85,
    "riskFactors":["urgency keywords"],
    "analysis":"strong phishing",
    "links":[],
    "phishingRiskScore":85,
    "suspiciousLinkCount":0,
    "criticalLinkCount":0,
    "contentAnalysis":{
      "urgencyIndicators":["urgent","immediately"],
      "spoofingIndicators":["verify"],
      "paymentRequestIndicators":[],
      "impersonationIndicators":[]
    }
  }'
```

### 4. Get User's Analysis History
```bash
TOKEN="your-jwt-token-here"
curl -X GET "http://localhost:3000/api/analysis/history?limit=50" \
  -H "Authorization: Bearer $TOKEN"
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "MONGODB_URI not set" | Add to `.env.local`: `MONGODB_URI=...` |
| "User already exists" | Use login instead of register |
| "Unauthorized" | Include valid JWT in Authorization header |
| "Connection timeout" | Check MongoDB Atlas IP whitelist |
| Confidence showing 9300% | Should be fixed - clear cache & reload |

## Key Files Modified/Created

- ✅ `/components/results-display.tsx` - Fixed confidence display
- ✅ `/app/api/analyze/route.ts` - Fixed scoring (0-100)
- ✅ `/lib/link-analyzer.ts` - Enhanced URL detection
- ✅ `/lib/models/user.ts` - New MongoDB models
- ✅ `/app/api/auth/register/route.ts` - User registration
- ✅ `/app/api/auth/login/route.ts` - User login
- ✅ `/app/api/analysis/save/route.ts` - Save analysis
- ✅ `/app/api/analysis/history/route.ts` - Get analyses

## Next: Production Deployment

1. Update JWT_SECRET to strong random value
2. Enable MongoDB Atlas authentication
3. Setup IP whitelist in MongoDB Atlas
4. Deploy to Vercel
5. Configure environment variables in Vercel
6. Test all endpoints in production

---

**Need help?** Read `/MONGODB_SETUP_GUIDE.md` for detailed setup instructions.
