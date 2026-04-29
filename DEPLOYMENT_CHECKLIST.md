# MailGuard Deployment Checklist

## Pre-Deployment Verification

### Environment Setup
- [ ] Node.js v18+ installed
- [ ] npm/yarn package manager ready
- [ ] MongoDB Atlas account created (free tier)
- [ ] `.env.local` file configured with:
  - [ ] `MONGODB_URI` pointing to your MongoDB cluster
  - [ ] `JWT_SECRET` with strong random string (32+ chars)

### Dependencies Installed
```bash
npm install
```
- [ ] mongodb package installed
- [ ] bcryptjs package installed
- [ ] jsonwebtoken package installed
- [ ] All other dependencies resolved

### File Structure Verification

#### Core Application Files
- [ ] `/app/page.tsx` - Home page
- [ ] `/app/layout.tsx` - Root layout
- [ ] `/app/globals.css` - Global styles (with fixes)

#### Authentication
- [ ] `/app/login/page.tsx` - Login page
- [ ] `/app/signup/page.tsx` - Registration (with fullName)
- [ ] `/hooks/use-auth.tsx` - Auth context with MongoDB integration
- [ ] `/app/api/auth/register/route.ts` - Register API
- [ ] `/app/api/auth/login/route.ts` - Login API

#### Email Analysis
- [ ] `/app/api/analyze/route.ts` - Analysis endpoint (enhanced)
- [ ] `/lib/link-analyzer.ts` - URL analysis (enhanced)
- [ ] `/components/mail-analyzer.tsx` - Main analyzer (updated)

#### Features
- [ ] `/app/dashboard/page.tsx` - Dashboard
- [ ] `/app/history/page.tsx` - Analysis history
- [ ] `/app/profile/page.tsx` - User profile
- [ ] `/app/settings/page.tsx` - User settings

#### Navigation & Components
- [ ] `/components/navigation.tsx` - Enhanced navigation
- [ ] `/components/results-display.tsx` - Results display
- [ ] `/components/error-boundary.tsx` - Error boundary

### Code Quality Checks

#### No Build Errors
```bash
npm run build
```
- [ ] Build completes successfully
- [ ] No TypeScript errors
- [ ] No CSS errors (safe-px issue fixed)
- [ ] No import errors

#### API Endpoints Working
- [ ] `POST /api/analyze` responds correctly
- [ ] `POST /api/auth/register` creates users
- [ ] `POST /api/auth/login` returns JWT tokens
- [ ] Error handling returns proper JSON

#### Frontend Integration
- [ ] Mail analyzer calls `/api/analyze` (not localhost:5000)
- [ ] Auth context uses `/api/auth/register` and `/api/auth/login`
- [ ] User signup includes fullName field
- [ ] User profile displays name and email

### Analysis Engine Verification

#### URL Detection
- [ ] Extracts standard HTTPS URLs
- [ ] Extracts www URLs
- [ ] Extracts email addresses
- [ ] Removes duplicates
- [ ] Test with sample email containing multiple URLs

#### Risk Scoring
- [ ] IP address detection (0.0.0.0 format) = 45 points
- [ ] Domain spoofing detection (paypa1.com) = 40 points
- [ ] IDN attacks (xn-- prefix) = 35 points
- [ ] Non-HTTPS URLs = 15-40 points
- [ ] Display text mismatch = 35 points

#### Content Analysis
- [ ] Urgency detection (urgent, immediately, act now)
- [ ] Payment keywords detection
- [ ] Spoofing indicators detection
- [ ] Impersonation patterns detection
- [ ] Suspicious phrase matching

#### Classification Logic
- [ ] LEGITIMATE: 0-40 risk score
- [ ] SUSPICIOUS: 40-70 risk score
- [ ] PHISHING: 70-100 risk score
- [ ] Confidence calculation correct

### Security Verification

#### Authentication Security
- [ ] Passwords hashed with bcryptjs
- [ ] JWT tokens generated and validated
- [ ] User data stored in MongoDB securely
- [ ] No passwords logged in console

#### Input Validation
- [ ] Email format validation
- [ ] Password strength requirements (8+ chars)
- [ ] Email content length validation (20+ chars)
- [ ] URL format validation

#### Error Handling
- [ ] API errors return proper JSON
- [ ] Frontend shows user-friendly error messages
- [ ] No sensitive data in error messages
- [ ] Failed requests logged securely

### Database Verification

#### MongoDB Connection
- [ ] Connection string correct in `.env.local`
- [ ] Test connection before deployment
- [ ] Collections auto-created on first use
- [ ] Indexes optimized for queries

#### Data Schema
- [ ] Users collection stores: email, passwordHash, fullName, createdAt
- [ ] Optional: Analyses collection for history
- [ ] Data validation on insert/update
- [ ] Proper error handling for DB failures

### Performance Testing

#### Load Testing
- [ ] Email analysis completes in <200ms
- [ ] Multiple analyses don't slow down app
- [ ] Memory usage stable over time
- [ ] No memory leaks detected

#### Mobile Testing
- [ ] App responsive on mobile (< 480px)
- [ ] Touch interactions work properly
- [ ] Navigation drawer functions correctly
- [ ] Forms are mobile-friendly

#### Browser Compatibility
- [ ] Chrome/Edge (latest 2 versions)
- [ ] Firefox (latest 2 versions)
- [ ] Safari (latest 2 versions)
- [ ] Mobile Safari

### Documentation Review
- [ ] FINAL_IMPLEMENTATION_SUMMARY.md read
- [ ] ADVANCED_EMAIL_ANALYSIS.md explains analysis system
- [ ] ANALYSIS_REFERENCE.md provides quick reference
- [ ] All documentation is current and accurate

## Deployment Steps

### 1. Prepare for Production
```bash
# Verify build
npm run build

# Test in production mode
npm run start
```
- [ ] Build successful
- [ ] No runtime errors
- [ ] All features work

### 2. Environment Setup
- [ ] Create MongoDB Atlas cluster (free tier)
- [ ] Copy connection string to `.env.local`
- [ ] Generate random JWT_SECRET (32+ characters)
- [ ] Verify `.env.local` NOT in git (check .gitignore)

### 3. Deploy to Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```
- [ ] Project deployed successfully
- [ ] Environment variables set in Vercel dashboard
- [ ] All API routes working
- [ ] Database connection verified

### 4. Post-Deployment Verification
- [ ] Visit deployed URL
- [ ] Test registration with new account
- [ ] Test login with created account
- [ ] Analyze sample email
- [ ] Verify links are detected correctly
- [ ] Check analysis result is accurate

### 5. Monitor for Issues
- [ ] Check error logs (Vercel dashboard)
- [ ] Monitor API response times
- [ ] Check database performance
- [ ] Monitor user activity

## Testing Scenarios

### Test Case 1: Legitimate Email
```
From: noreply@github.com
Subject: New Repository
Body: Check out my new repo: https://github.com/user/repo

Expected: LEGITIMATE classification
Risk Score: <40
```

### Test Case 2: Phishing Email
```
From: bank-security@suspicious.com
Subject: URGENT: Verify Your Account!
Body: Click here to verify: http://192.168.1.1/verify
      Update payment: https://fake-bank-account.com

Expected: PHISHING classification
Risk Score: 70+
Critical Links: 2
```

### Test Case 3: Suspicious Email
```
From: noreply@service.com
Subject: Confirm Your Email
Body: Please confirm: https://verify.domain.com
      Multiple verification links provided

Expected: SUSPICIOUS classification
Risk Score: 40-70
```

### Test Case 4: Domain Spoofing
```
Email containing link to:
- paypa1.com (paypal misspell)
- amaz0n.com (amazon misspell)
- gogle.com (google misspell)

Expected: HIGH RISK detection
Indicators: Domain similarity detected
```

## Rollback Plan

If issues occur after deployment:

1. **Database Issue**
   - Revert to previous database backup
   - Check MongoDB connection string
   - Verify firewall rules allow connection

2. **API Issue**
   - Check API logs for errors
   - Verify environment variables
   - Rollback to previous deployment

3. **Frontend Issue**
   - Clear browser cache
   - Verify build completed successfully
   - Check for JavaScript errors in console

## Performance Benchmarks

After deployment, verify these metrics:

| Metric | Target | Actual |
|--------|--------|--------|
| Page Load | < 2s | ___ |
| API Response | < 200ms | ___ |
| Analysis Time | < 100ms | ___ |
| Mobile Responsive | Yes | ___ |
| SSL/TLS | Yes | ___ |

## Monitoring & Maintenance

### Daily
- [ ] Check error logs
- [ ] Monitor API performance
- [ ] Verify database connectivity

### Weekly
- [ ] Review analysis accuracy
- [ ] Check user feedback
- [ ] Monitor infrastructure costs

### Monthly
- [ ] Update dependencies
- [ ] Review security logs
- [ ] Optimize database queries
- [ ] Analyze user patterns

---

**Deployment Status**: ✓ Ready for Production

**Last Verified**: 2026-03-23
