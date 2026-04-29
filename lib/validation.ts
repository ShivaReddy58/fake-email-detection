/**
 * Input Validation Utilities
 * Comprehensive validation for emails, passwords, and other inputs
 */

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  data?: unknown;
}

/**
 * Validate email with RFC 5322 pattern
 */
export function validateEmailAddress(email: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!email || email.trim().length === 0) {
    errors.push({
      field: 'email',
      message: 'Email is required',
      code: 'EMPTY_EMAIL',
    });
    return { isValid: false, errors };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.push({
      field: 'email',
      message: 'Invalid email format',
      code: 'INVALID_EMAIL',
    });
  }

  if (email.length > 254) {
    errors.push({
      field: 'email',
      message: 'Email is too long',
      code: 'EMAIL_TOO_LONG',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { email },
  };
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!password) {
    errors.push({
      field: 'password',
      message: 'Password is required',
      code: 'EMPTY_PASSWORD',
    });
    return { isValid: false, errors };
  }

  if (password.length < 8) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters',
      code: 'PASSWORD_TOO_SHORT',
    });
  }

  if (!/[A-Z]/.test(password)) {
    errors.push({
      field: 'password',
      message: 'Password must contain at least one uppercase letter',
      code: 'NO_UPPERCASE',
    });
  }

  if (!/[a-z]/.test(password)) {
    errors.push({
      field: 'password',
      message: 'Password must contain at least one lowercase letter',
      code: 'NO_LOWERCASE',
    });
  }

  if (!/[0-9]/.test(password)) {
    errors.push({
      field: 'password',
      message: 'Password must contain at least one number',
      code: 'NO_NUMBER',
    });
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push({
      field: 'password',
      message: 'Password must contain at least one special character',
      code: 'NO_SPECIAL_CHAR',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { password },
  };
}

/**
 * Validate username
 */
export function validateUsername(username: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!username || username.trim().length === 0) {
    errors.push({
      field: 'username',
      message: 'Username is required',
      code: 'EMPTY_USERNAME',
    });
    return { isValid: false, errors };
  }

  if (username.length < 3) {
    errors.push({
      field: 'username',
      message: 'Username must be at least 3 characters',
      code: 'USERNAME_TOO_SHORT',
    });
  }

  if (username.length > 20) {
    errors.push({
      field: 'username',
      message: 'Username must be at most 20 characters',
      code: 'USERNAME_TOO_LONG',
    });
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    errors.push({
      field: 'username',
      message: 'Username can only contain letters, numbers, underscores, and hyphens',
      code: 'INVALID_USERNAME_FORMAT',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { username },
  };
}

/**
 * Validate URL format
 */
export function validateURL(url: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!url || url.trim().length === 0) {
    errors.push({
      field: 'url',
      message: 'URL is required',
      code: 'EMPTY_URL',
    });
    return { isValid: false, errors };
  }

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      errors.push({
        field: 'url',
        message: 'URL must use HTTP or HTTPS',
        code: 'INVALID_PROTOCOL',
      });
    }
  } catch {
    errors.push({
      field: 'url',
      message: 'Invalid URL format',
      code: 'INVALID_URL',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { url },
  };
}

/**
 * Validate email content (spam detection patterns)
 */
export function validateEmailContent(
  subject: string,
  body: string
): ValidationResult {
  const errors: ValidationError[] = [];

  // Check for suspicious patterns
  const suspiciousPatterns = [
    /urgent.*action.*required/i,
    /verify.*account|confirm.*identity/i,
    /update.*payment/i,
    /click.*link.*immediately/i,
    /bitcoin|cryptocurrency/i,
  ];

  let spamScore = 0;

  suspiciousPatterns.forEach(pattern => {
    if (pattern.test(subject) || pattern.test(body)) {
      spamScore++;
    }
  });

  if (spamScore >= 3) {
    errors.push({
      field: 'content',
      message: 'Email content contains suspicious patterns',
      code: 'SUSPICIOUS_CONTENT',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { spamScore },
  };
}

/**
 * Combined form validation
 */
export function validateForm(
  data: Record<string, unknown>
): ValidationResult {
  const allErrors: ValidationError[] = [];

  // Validate required fields
  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') {
      allErrors.push({
        field: key,
        message: `${key} is required`,
        code: 'REQUIRED_FIELD',
      });
    }
  });

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
    data,
  };
}
