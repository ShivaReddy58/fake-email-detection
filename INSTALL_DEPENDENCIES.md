# Required Dependencies

Install these packages to enable all features:

## Installation

```bash
npm install bcryptjs jsonwebtoken mongodb
```

Or with yarn:
```bash
yarn add bcryptjs jsonwebtoken mongodb
```

## Package Details

### bcryptjs
- **Purpose:** Password hashing for secure authentication
- **Version:** Latest
- **Usage:** Hashes user passwords before storing in MongoDB
- **Security:** 10 salt rounds (industry standard)

### jsonwebtoken
- **Purpose:** JWT token creation and verification
- **Version:** Latest
- **Usage:** Creates signed tokens for user sessions
- **Features:** 7-day expiration, RS256 signing

### mongodb
- **Purpose:** MongoDB driver for Node.js
- **Version:** Latest
- **Usage:** Connects to MongoDB Atlas and manages database operations
- **Features:** Connection pooling, automatic reconnection

## Verify Installation

After installing, verify with:

```bash
npm list bcryptjs jsonwebtoken mongodb
```

Output should show:
```
├── bcryptjs@x.x.x
├── jsonwebtoken@x.x.x
└── mongodb@x.x.x
```

## Type Definitions

TypeScript type definitions are automatically included with these packages.

If you need separate types:
```bash
npm install --save-dev @types/jsonwebtoken
```

(bcryptjs and mongodb include their own type definitions)

## Troubleshooting

### "Cannot find module 'bcryptjs'"
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### MongoDB connection fails
- Ensure MongoDB URI is correct in `.env.local`
- Check MongoDB Atlas network access settings
- Verify username and password in connection string

### JWT token errors
- Ensure JWT_SECRET is set in `.env.local`
- Check token hasn't expired (7 days)
- Verify token format in localStorage

## Environment Variables Required

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-key-change-this
NODE_ENV=development
```
