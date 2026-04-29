# MongoDB Setup Guide for MailGuard

## Quick Start

### 1. Get MongoDB Atlas Connection String

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (free tier available)
4. Go to "Database" → Click "Connect"
5. Choose "Connect your application"
6. Copy the connection string (it looks like: `mongodb+srv://username:password@cluster.mongodb.net/dbname`)

### 2. Set Environment Variables

Create or update your `.env.local` file:

```bash
# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mailguard?retryWrites=true&w=majority

# JWT Secret (use a strong random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Optional: Additional security settings
NODE_ENV=development
```

### 3. Database Schema

The system automatically creates two main collections:

#### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  fullName: String,
  passwordHash: String,
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date,
  profileImage: String (optional),
  preferences: {
    emailNotifications: Boolean,
    darkMode: Boolean
  }
}
```

#### Analyses Collection
```javascript
{
  _id: ObjectId,
  userId: String (references users._id),
  emailContent: String,
  subject: String,
  sender: String,
  classification: 'LEGITIMATE' | 'SUSPICIOUS' | 'PHISHING',
  confidence: Number (0-100),
  riskScore: Number (0-100),
  riskFactors: [String],
  analysis: String,
  links: Array,
  phishingRiskScore: Number,
  suspiciousLinkCount: Number,
  criticalLinkCount: Number,
  contentAnalysis: {
    urgencyIndicators: [String],
    spoofingIndicators: [String],
    paymentRequestIndicators: [String],
    impersonationIndicators: [String]
  },
  createdAt: Date,
  updatedAt: Date,
  starred: Boolean,
  tags: [String]
}
```

## API Endpoints

### Authentication

**Register User**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "fullName": "John Doe"
}
```

Response:
```json
{
  "userId": "objectid...",
  "email": "user@example.com",
  "fullName": "John Doe",
  "token": "jwt-token-here"
}
```

**Login User**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

### Analysis

**Save Email Analysis**
```bash
POST /api/analysis/save
Authorization: Bearer jwt-token
Content-Type: application/json

{
  "emailContent": "Email body here...",
  "subject": "Email subject",
  "sender": "sender@example.com",
  "classification": "PHISHING",
  "confidence": 85,
  "riskScore": 85,
  "riskFactors": ["Multiple suspicious indicators"],
  "analysis": "Analysis summary",
  "links": [],
  "phishingRiskScore": 85,
  "suspiciousLinkCount": 2,
  "criticalLinkCount": 0,
  "contentAnalysis": {
    "urgencyIndicators": ["urgent", "act now"],
    "spoofingIndicators": ["verify account"],
    "paymentRequestIndicators": ["payment"],
    "impersonationIndicators": []
  },
  "tags": ["suspicious", "banking"]
}
```

**Get User Analysis History**
```bash
GET /api/analysis/history?limit=50
Authorization: Bearer jwt-token
```

Response:
```json
{
  "success": true,
  "analyses": [
    { /* analysis objects */ }
  ],
  "stats": {
    "totalAnalyses": 42,
    "phishingDetected": 8,
    "suspiciousDetected": 5,
    "legitimateDetected": 29,
    "averageRiskScore": 35
  }
}
```

## Data Flow

1. **User Registration** → Data saved to `users` collection
2. **User Login** → JWT token generated, last login updated
3. **Email Analysis** → Analysis result created
4. **Save Analysis** → Result saved to `analyses` collection with userId
5. **View History** → User retrieves their analyses from `analyses` collection

## Security Best Practices

1. **Password Hashing**: All passwords hashed with bcryptjs (10 salt rounds)
2. **JWT Authentication**: Tokens expire in 7 days
3. **Email Validation**: Standard email format checking
4. **MongoDB Security**: Use strong connection string with authentication
5. **Data Isolation**: Each user only sees their own analyses

## Troubleshooting

**Error: MONGODB_URI not set**
- Make sure `.env.local` file exists with MONGODB_URI set

**Error: User already exists**
- Email already registered, use login instead

**Error: Unauthorized - invalid or missing token**
- Include valid JWT token in Authorization header: `Bearer {token}`

**Error: Connection timeout**
- Check MongoDB Atlas connection string
- Verify IP whitelist in MongoDB Atlas settings

## Example Usage Flow

```
1. Register: POST /api/auth/register
   → Get token

2. Analyze email using /api/analyze
   → Get analysis result

3. Save analysis: POST /api/analysis/save
   → Include Authorization header with token

4. View history: GET /api/analysis/history
   → Include Authorization header with token
   → Get all user's analyses with stats
```

## Production Deployment

1. Set strong JWT_SECRET environment variable
2. Use MongoDB Atlas with IP whitelist
3. Enable MongoDB authentication
4. Use HTTPS for all endpoints
5. Implement rate limiting on auth endpoints
6. Regular backup of MongoDB database
