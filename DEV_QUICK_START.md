# MailGuard - Developer Quick Start Guide

## Overview
Your enhanced MailGuard app now includes enterprise-grade security, performance, and design features. This guide helps you use them effectively.

---

## Running the App

```bash
npm run dev
```

Then visit: `http://localhost:3000`

---

## Available Utilities

### 1. Security Utilities
**File:** `/lib/security.ts`

```typescript
import { 
  sanitizeHTML, 
  sanitizeURL, 
  validateEmail, 
  validatePassword,
  RateLimiter 
} from '@/lib/security';

// Prevent XSS
const clean = sanitizeHTML('<script>alert("xss")</script>Hello');

// Validate inputs
const isValidEmail = validateEmail('user@example.com');
const pwd = validatePassword('MyPassword123!');
if (pwd.isValid) console.log('Strong password');

// Rate limiting
const limiter = new RateLimiter(5, 60000); // 5 requests per minute
if (limiter.isAllowed('user123')) {
  // Allow request
}
```

### 2. Input Validation
**File:** `/lib/validation.ts`

```typescript
import { 
  validateEmailAddress, 
  validatePasswordStrength,
  validateUsername,
  validateURL
} from '@/lib/validation';

// Validate with detailed errors
const emailResult = validateEmailAddress('test@example.com');
if (!emailResult.isValid) {
  emailResult.errors.forEach(err => console.log(err.message));
}

// Check password strength
const pwdResult = validatePasswordStrength('MyPass123!');
console.log(pwdResult.strength); // 'strong'
```

### 3. Performance Utilities
**File:** `/lib/performance.ts`

```typescript
import { 
  debounce, 
  throttle, 
  CacheManager,
  PerformanceMonitor 
} from '@/lib/performance';

// Debounce search input
const debouncedSearch = debounce((query) => {
  console.log('Searching:', query);
}, 300);

// Throttle scroll handler
const throttledScroll = throttle(() => {
  console.log('Scrolling...');
}, 100);

// Cache with TTL
const cache = new CacheManager();
cache.set('key', 'value', 5 * 60 * 1000); // 5 min TTL
const cached = cache.get('key');

// Monitor performance
const monitor = new PerformanceMonitor();
monitor.mark('start');
// ... do work
monitor.mark('end');
const duration = monitor.measure('operation', 'start', 'end');
monitor.logMetrics();
```

### 4. Error Handling
**File:** `/lib/error-handler.ts`

```typescript
import { 
  errorLogger, 
  retryWithBackoff, 
  withTimeout,
  handleAPIError,
  CustomError 
} from '@/lib/error-handler';

// Log errors
errorLogger.log('Something went wrong', 'error', { userId: 123 });

// Retry with backoff
const data = await retryWithBackoff(
  () => fetch('/api/data'),
  3, // max retries
  1000 // initial delay ms
);

// Timeout protection
const response = await withTimeout(
  fetch('/api/heavy-operation'),
  30000 // 30 second timeout
);

// Handle API errors
const error = new Response('', { status: 401 });
const { message, code } = handleAPIError(error);
console.log(message); // "Unauthorized. Please log in."

// Custom errors
throw new CustomError(
  'Invalid email', 
  'INVALID_EMAIL',
  'error',
  { field: 'email' }
);
```

### 5. Constants
**File:** `/lib/constants.ts`

```typescript
import { 
  APP_NAME,
  ROUTES,
  API_ENDPOINTS,
  EMAIL_ANALYSIS,
  CONFIDENCE_LEVELS,
  ERROR_MESSAGES,
  RATE_LIMITS
} from '@/lib/constants';

console.log(APP_NAME); // 'MailGuard'
console.log(ROUTES.DASHBOARD); // '/dashboard'
console.log(EMAIL_ANALYSIS.MAX_LENGTH); // 50000
console.log(CONFIDENCE_LEVELS.VERY_HIGH.label); // 'Very High'
console.log(ERROR_MESSAGES.INVALID_EMAIL); // 'Please enter a valid email...'
```

---

## Using Error Boundary

Wrap components to catch errors:

```typescript
import { ErrorBoundary } from '@/components/error-boundary';

export default function Page() {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  );
}
```

---

## Design System

### Colors
The app uses a modern color system:
- **Primary:** Blue (#3B82F6)
- **Secondary:** Purple (#8B5CF6)
- **Accent:** Pink (#EC4899)
- **Success:** Green (#10B981)
- **Warning:** Amber (#F59E0B)
- **Danger:** Red (#EF4444)

Use Tailwind classes:
```jsx
<div className="bg-primary text-primary-foreground">Primary button</div>
<div className="bg-success text-white">Success message</div>
```

### Animations
Available animations (in globals.css):
```jsx
<div className="animate-fade-in">Fade in effect</div>
<div className="animate-slide-down">Slide down effect</div>
<div className="animate-slide-up">Slide up effect</div>
<div className="animate-pulse-ring">Pulse ring effect</div>
```

### Utilities
Helpful utility classes:
```jsx
<div className="glass">Glass morphism effect</div>
<div className="gradient-primary">Gradient background</div>
<div className="hover-lift">Hover lift effect</div>
<div className="hover-glow">Hover glow effect</div>
```

---

## Common Tasks

### Validate User Input
```typescript
import { validatePasswordStrength } from '@/lib/validation';

const handlePasswordChange = (password: string) => {
  const result = validatePasswordStrength(password);
  
  if (!result.isValid) {
    // Show errors to user
    showErrors(result.errors);
  }
};
```

### Handle API Errors
```typescript
import { errorLogger, handleAPIError } from '@/lib/error-handler';

try {
  const response = await fetch('/api/analyze', { ... });
  if (!response.ok) {
    const { message } = handleAPIError(response);
    showError(message);
  }
} catch (error) {
  errorLogger.log(error, 'error');
}
```

### Implement Search with Debounce
```typescript
import { debounce } from '@/lib/performance';
import { useState, useCallback } from 'react';

export function SearchComponent() {
  const [query, setQuery] = useState('');
  
  const debouncedSearch = useCallback(
    debounce((q) => {
      console.log('Searching for:', q);
      // API call here
    }, 300),
    []
  );
  
  const handleChange = (e) => {
    setQuery(e.target.value);
    debouncedSearch(e.target.value);
  };
  
  return <input onChange={handleChange} />;
}
```

### Cache API Results
```typescript
import { cacheManager } from '@/lib/performance';

async function fetchData(id) {
  const cacheKey = `data-${id}`;
  
  // Check cache first
  if (cacheManager.has(cacheKey)) {
    return cacheManager.get(cacheKey);
  }
  
  // Fetch from API
  const data = await fetch(`/api/data/${id}`).then(r => r.json());
  
  // Cache for 5 minutes
  cacheManager.set(cacheKey, data, 5 * 60 * 1000);
  
  return data;
}
```

---

## Security Best Practices

1. **Always Sanitize User Input:**
   ```typescript
   const safe = sanitizeHTML(userInput);
   ```

2. **Validate Before Processing:**
   ```typescript
   const result = validateEmailAddress(email);
   if (result.isValid) {
     // Process email
   }
   ```

3. **Use Error Boundaries:**
   ```typescript
   <ErrorBoundary>
     <SensitiveComponent />
   </ErrorBoundary>
   ```

4. **Implement Rate Limiting:**
   ```typescript
   const limiter = new RateLimiter(10, 60000);
   if (!limiter.isAllowed(userId)) {
     return 'Too many requests';
   }
   ```

5. **Log Important Events:**
   ```typescript
   errorLogger.log('User login', 'info', { userId, timestamp });
   ```

---

## Performance Tips

1. **Use Debounce for Input:**
   ```typescript
   const search = debounce(query => { ... }, 300);
   ```

2. **Use Throttle for Events:**
   ```typescript
   const scroll = throttle(() => { ... }, 100);
   ```

3. **Cache Repeated Calls:**
   ```typescript
   cacheManager.set(key, value, ttlMs);
   ```

4. **Monitor Performance:**
   ```typescript
   monitor.mark('start');
   // work
   monitor.measure('work', 'start', 'end');
   ```

---

## File Structure

```
lib/
├── security.ts          # XSS, CSRF, validation
├── validation.ts        # Input validation
├── constants.ts         # App configuration
├── error-handler.ts     # Error management
├── performance.ts       # Performance utilities
└── utils.ts             # Helper functions

components/
├── error-boundary.tsx   # Error boundary wrapper
├── navigation.tsx       # Enhanced nav with mobile
└── ...

app/
├── globals.css          # Design system & animations
└── ... (pages)
```

---

## Common Issues & Solutions

### Issue: "Validation failing unexpectedly"
**Solution:** Check EMAIL_ANALYSIS.MIN_LENGTH in constants.ts

### Issue: "Images not lazy loading"
**Solution:** Use lazyLoadImage() utility from performance.ts

### Issue: "Component re-rendering too often"
**Solution:** Use React.memo and useCallback for optimization

### Issue: "API requests timing out"
**Solution:** Increase timeout in withTimeout() or EMAIL_ANALYSIS.TIMEOUT

### Issue: "Security headers not applied"
**Solution:** Check middleware.ts is in root directory and properly configured

---

## Next Steps

1. **Review Documentation:**
   - Read ENHANCEMENT_SUMMARY.md
   - Review IMPLEMENTATION_ROADMAP.md

2. **Implement Phase 3 Features:**
   - Email preview component
   - Advanced analytics
   - Bulk operations

3. **Add Tests:**
   - Unit tests for utilities
   - Integration tests for flows
   - E2E tests for user journeys

4. **Deploy:**
   - Run security audit
   - Test performance
   - Deploy to production

---

## Helpful Commands

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint

# Format code (if configured)
npm run format
```

---

## Resources

- **Tailwind CSS:** https://tailwindcss.com
- **React Docs:** https://react.dev
- **Next.js Docs:** https://nextjs.org
- **Lucide Icons:** https://lucide.dev

---

## Support

If you encounter issues:
1. Check error logs in browser console
2. Review error boundary fallback UI
3. Check validation error messages
4. Review this guide for solutions
5. Check ENHANCEMENT_SUMMARY.md

---

**Happy coding! 🚀**

**Version:** 2.0.0  
**Last Updated:** 2026-03-06
