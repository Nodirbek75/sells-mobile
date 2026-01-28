export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPassword = (password: string): boolean => {
  // At least 6 characters
  return password.length >= 6;
};

export const isValidPhone = (phone: string): boolean => {
  // Uzbekistan phone format: +998XXXXXXXXX or 998XXXXXXXXX
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.startsWith('998') && cleaned.length === 12;
};

export const isValidPrice = (price: number): boolean => {
  return price > 0 && isFinite(price);
};

export const isValidQuantity = (quantity: number): boolean => {
  return quantity >= 0 && Number.isInteger(quantity);
};

export const isValidBarcode = (barcode: string): boolean => {
  // Support common barcode formats: EAN-13, UPC-A, Code-128
  const cleaned = barcode.trim();
  return cleaned.length >= 8 && cleaned.length <= 14 && /^[0-9A-Za-z-]+$/.test(cleaned);
};

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateRequired = (value: string, fieldName: string): ValidationResult => {
  if (!value || !value.trim()) {
    return { isValid: false, error: `${fieldName} is required` };
  }
  return { isValid: true };
};

export const validateEmail = (email: string): ValidationResult => {
  if (!email || !email.trim()) {
    return { isValid: false, error: 'Email is required' };
  }
  if (!isValidEmail(email)) {
    return { isValid: false, error: 'Invalid email format' };
  }
  return { isValid: true };
};

export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }
  if (!isValidPassword(password)) {
    return { isValid: false, error: 'Password must be at least 6 characters' };
  }
  return { isValid: true };
};
