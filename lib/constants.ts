/**
 * Application Constants
 * Centralized configuration and constants
 */

// App Configuration
export const APP_NAME = 'MailGuard';
export const APP_VERSION = '2.0.0';
export const APP_DESCRIPTION = 'Advanced Email Security Analysis';

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  HISTORY: '/history',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  DOCS: '/docs',
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  ANALYZE: '/api/analyze',
  HISTORY: '/api/history',
  DELETE: '/api/delete',
  EXPORT: '/api/export',
  SHARE: '/api/share',
} as const;

// Email Analysis
export const EMAIL_ANALYSIS = {
  MIN_LENGTH: 10,
  MAX_LENGTH: 50000,
  BATCH_SIZE: 10,
  TIMEOUT: 30000,
} as const;

// Spam Detection Confidence Levels
export const CONFIDENCE_LEVELS = {
  VERY_LOW: { min: 0, max: 20, label: 'Very Low', color: '#10B981' },
  LOW: { min: 20, max: 40, label: 'Low', color: '#3B82F6' },
  MEDIUM: { min: 40, max: 60, label: 'Medium', color: '#F59E0B' },
  HIGH: { min: 60, max: 80, label: 'High', color: '#EC4899' },
  VERY_HIGH: { min: 80, max: 100, label: 'Very High', color: '#EF4444' },
} as const;

// Spam Indicators
export const SPAM_INDICATORS = {
  PHISHING: 'Phishing Attempt',
  MALWARE: 'Malware Link',
  SPOOFING: 'Email Spoofing',
  URGENCY: 'Artificial Urgency',
  FINANCIAL: 'Financial Scam',
  IMPERSONATION: 'Account Impersonation',
  SUSPICIOUS_ATTACHMENT: 'Suspicious Attachment',
  INVALID_SENDER: 'Invalid Sender Domain',
} as const;

// Validation Rules
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REQUIRE_UPPERCASE: true,
  PASSWORD_REQUIRE_LOWERCASE: true,
  PASSWORD_REQUIRE_NUMBERS: true,
  PASSWORD_REQUIRE_SPECIAL: true,
  EMAIL_MAX_LENGTH: 254,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 20,
} as const;

// Rate Limiting
export const RATE_LIMITS = {
  ANALYSIS_PER_MINUTE: 10,
  LOGIN_ATTEMPTS: 5,
  LOGIN_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  API_CALLS_PER_HOUR: 100,
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'mailguard_auth_token',
  USER_DATA: 'mailguard_user_data',
  ANALYSIS_HISTORY: 'mailguard_analysis_history',
  PREFERENCES: 'mailguard_preferences',
  THEME: 'mailguard_theme',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PASSWORD: 'Password does not meet security requirements',
  EMAIL_IN_USE: 'Email is already registered',
  USER_NOT_FOUND: 'User not found',
  INVALID_CREDENTIALS: 'Invalid email or password',
  SESSION_EXPIRED: 'Your session has expired. Please log in again',
  NETWORK_ERROR: 'Network error. Please check your connection',
  INVALID_ANALYSIS: 'Invalid email content for analysis',
  RATE_LIMITED: 'Too many requests. Please wait before trying again',
  UNAUTHORIZED: 'Unauthorized. Please log in to continue',
  FORBIDDEN: 'You do not have permission to access this resource',
  SERVER_ERROR: 'Server error. Please try again later',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Logged in successfully',
  LOGOUT_SUCCESS: 'Logged out successfully',
  REGISTRATION_SUCCESS: 'Account created successfully',
  ANALYSIS_COMPLETE: 'Email analysis completed',
  EXPORT_SUCCESS: 'Export completed successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  EMAIL_VERIFIED: 'Email verified successfully',
} as const;

// Toast Notification Duration
export const TOAST_DURATION = {
  SHORT: 2000,
  MEDIUM: 3500,
  LONG: 5000,
  PERSISTENT: -1, // Doesn't auto-dismiss
} as const;

// Email Templates
export const EMAIL_TEMPLATES = [
  {
    id: 'phishing-attempt',
    name: 'Phishing Attempt',
    description: 'Typical phishing email asking to verify account',
    category: 'phishing',
  },
  {
    id: 'spam-newsletter',
    name: 'Spam Newsletter',
    description: 'Unwanted promotional email',
    category: 'spam',
  },
  {
    id: 'malware-link',
    name: 'Malware Link',
    description: 'Email with suspicious attachment/link',
    category: 'malware',
  },
  {
    id: 'legitimate-business',
    name: 'Legitimate Business',
    description: 'Genuine business communication',
    category: 'legitimate',
  },
  {
    id: 'suspicious-offer',
    name: 'Suspicious Offer',
    description: 'Too good to be true offer email',
    category: 'spam',
  },
  {
    id: 'payment-scam',
    name: 'Payment Scam',
    description: 'Invoice/payment request from unknown sender',
    category: 'scam',
  },
] as const;

// Privacy & Security
export const PRIVACY = {
  DATA_RETENTION_DAYS: 90,
  SESSION_TIMEOUT_MS: 30 * 60 * 1000, // 30 minutes
  ENABLE_TWO_FACTOR: true,
  ENABLE_AUDIT_LOG: true,
} as const;

// Feature Flags
export const FEATURES = {
  BATCH_ANALYSIS: true,
  EMAIL_PREVIEW: true,
  CUSTOM_RULES: false, // Coming soon
  WEBHOOKS: false, // Coming soon
  TEAM_COLLABORATION: false, // Coming soon
  ADVANCED_REPORTS: true,
} as const;
