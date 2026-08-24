/**
 * Password validation utilities for healthcare platform
 * Implements NIST SP 800-63B password guidelines
 */

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'fair' | 'good' | 'strong';
}

export class PasswordValidator {
  private static readonly MIN_LENGTH = 12;
  private static readonly MAX_LENGTH = 128;

  /**
   * Common passwords list (top 100 most common passwords)
   * In production, use a comprehensive list like the HaveIBeenPwned API
   */
  private static readonly COMMON_PASSWORDS = new Set([
    'password',
    'password123',
    '123456',
    '12345678',
    '123456789',
    'qwerty',
    'abc123',
    'monkey',
    '1234567',
    'letmein',
    'trustno1',
    'dragon',
    'baseball',
    '111111',
    'iloveyou',
    'master',
    'sunshine',
    'ashley',
    'bailey',
    'passw0rd',
    'shadow',
    '123123',
    '654321',
    'superman',
    'qazwsx',
    'michael',
    'football',
    'welcome',
    'jesus',
    'ninja',
    'mustang',
    'password1',
    '123abc',
    'admin',
    'root',
    'changeme',
    'welcome123',
    'test123',
    'user',
    'guest',
  ]);

  /**
   * Validates password against security requirements
   */
  static validate(password: string): PasswordValidationResult {
    const errors: string[] = [];
    let strengthScore = 0;

    // Check length
    if (!password || password.length < this.MIN_LENGTH) {
      errors.push(`Password must be at least ${this.MIN_LENGTH} characters long`);
    } else {
      strengthScore += 1;
    }

    if (password && password.length > this.MAX_LENGTH) {
      errors.push(`Password must not exceed ${this.MAX_LENGTH} characters`);
    }

    // Check for lowercase letters
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    } else {
      strengthScore += 1;
    }

    // Check for uppercase letters
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    } else {
      strengthScore += 1;
    }

    // Check for numbers
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    } else {
      strengthScore += 1;
    }

    // Check for special characters
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character (!@#$%^&*...)');
    } else {
      strengthScore += 1;
    }

    // Check for common passwords
    const lowerPassword = password?.toLowerCase();
    if (this.COMMON_PASSWORDS.has(lowerPassword)) {
      errors.push('This password is too common. Please choose a more unique password');
      strengthScore = Math.max(0, strengthScore - 2);
    }

    // Check for sequential characters (e.g., 123, abc)
    if (this.hasSequentialCharacters(password)) {
      errors.push('Password contains sequential characters. Please make it more complex');
      strengthScore = Math.max(0, strengthScore - 1);
    }

    // Check for repeated characters (e.g., aaa, 111)
    if (this.hasRepeatedCharacters(password)) {
      errors.push('Password contains too many repeated characters');
      strengthScore = Math.max(0, strengthScore - 1);
    }

    // Bonus for length
    if (password && password.length >= 16) {
      strengthScore += 1;
    }
    if (password && password.length >= 20) {
      strengthScore += 1;
    }

    // Determine strength
    let strength: 'weak' | 'fair' | 'good' | 'strong';
    if (strengthScore <= 2) {
      strength = 'weak';
    } else if (strengthScore <= 4) {
      strength = 'fair';
    } else if (strengthScore <= 6) {
      strength = 'good';
    } else {
      strength = 'strong';
    }

    return {
      isValid: errors.length === 0,
      errors,
      strength,
    };
  }

  /**
   * Checks for sequential characters like "123", "abc", "xyz"
   */
  private static hasSequentialCharacters(password: string): boolean {
    if (!password || password.length < 3) return false;

    const sequences = [
      'abc', 'bcd', 'cde', 'def', 'efg', 'fgh', 'ghi', 'hij', 'ijk', 'jkl',
      'klm', 'lmn', 'mno', 'nop', 'opq', 'pqr', 'qrs', 'rst', 'stu', 'tuv',
      'uvw', 'vwx', 'wxy', 'xyz',
      '012', '123', '234', '345', '456', '567', '678', '789',
    ];

    const lowerPassword = password.toLowerCase();
    return sequences.some(seq => lowerPassword.includes(seq));
  }

  /**
   * Checks for repeated characters like "aaa", "111"
   */
  private static hasRepeatedCharacters(password: string): boolean {
    if (!password || password.length < 3) return false;

    // Check for 3 or more repeated characters
    return /(.)\1{2,}/.test(password);
  }

  /**
   * Generates password strength message for user feedback
   */
  static getStrengthMessage(strength: 'weak' | 'fair' | 'good' | 'strong'): string {
    switch (strength) {
      case 'weak':
        return 'Weak password - not recommended for medical data protection';
      case 'fair':
        return 'Fair password - consider making it stronger';
      case 'good':
        return 'Good password - meets security requirements';
      case 'strong':
        return 'Strong password - excellent security';
      default:
        return '';
    }
  }
}
