# MongoDB Setup Guide for MailGuard

## Prerequisites

- Node.js 16+ installed
- npm or yarn
- MongoDB Atlas account (free tier available)

## Step 1: Create MongoDB Atlas Account

1. Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new project called "MailGuard"
4. Create a cluster (choose the free tier "M0")
5. Wait for the cluster to deploy (usually 5-10 minutes)

## Step 2: Create Database User

1. In MongoDB Atlas, go to "Database Access"
2. Click "Add New Database User"
3. Create username and password (save these securely)
4. Grant user the role "Atlas admin" (for development)
5. Click "Create Database User"

## Step 3: Get Connection String

1. Go to "Clusters" → Click "Connect"
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<username>` and `<password>` with your database user credentials

## Step 4: Set Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Open `.env.local` and update:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-key-change-this
   ```

## Step 5: Install Dependencies

```bash
npm install bcryptjs jsonwebtoken mongodb
```

## Step 6: Test the Connection

Start the development server:
```bash
npm run dev
```

The app should connect to MongoDB on startup. Check the console for "[v0] Connected to MongoDB" message.

## API Endpoints

### User Authentication

**Register:**
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "fullName": "John Doe"
}
```

**Login:**
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

### Email Analysis

**Analyze Email:**
```
POST /api/analyze
Content-Type: application/json

{
  "email_content": "From: sender@example.com\nSubject: Test\n\nEmail body..."
}
```

## Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  email: String,
  fullName: String,
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date,
  preferences: {
    theme: String,
    notifications: Boolean
  },
  analysisStats: {
    totalAnalyzed: Number,
    spamDetected: Number,
    phishingDetected: Number
  }
}
```

### Analysis History Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  email_content: String,
  result: Object,
  createdAt: Date
}
```

## Troubleshooting

### Connection Failed
- Check MongoDB Atlas is running
- Verify username/password are correct
- Ensure IP is whitelisted in MongoDB Atlas security settings

### Password Validation Fails
- Password must be at least 8 characters
- Must include: uppercase, lowercase, number, special character

### Token Expiration
- Tokens expire after 7 days
- User must login again to get a new token

## Features Enabled

✅ User registration with MongoDB
✅ Secure password hashing (bcrypt)
✅ JWT authentication
✅ Email analysis with link detection
✅ Phishing link detection
✅ Analysis history storage
✅ User preferences storage
