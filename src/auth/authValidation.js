const MOBILE_REGEX = /^[6-9]\d{9}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PIN_REGEX = /^\d{6}$/
const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/
const BILL_PREFIX_REGEX = /^[A-Z0-9-]{2,8}$/

export function validateLoginForm({ method, identifier, password }) {
  const errors = {}
  const value = identifier.trim()

  if (method === 'mobile') {
    if (!value) {
      errors.identifier = 'Enter your registered 10-digit mobile number'
    } else if (!MOBILE_REGEX.test(value)) {
      errors.identifier = 'Enter a valid 10-digit Indian mobile number'
    }
  } else {
    if (!value) {
      errors.identifier = 'Enter your registered email address'
    } else if (!EMAIL_REGEX.test(value)) {
      errors.identifier = 'Enter a valid email address'
    }
  }

  if (!password) {
    errors.password = 'Enter your password'
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
  }

  return errors
}

export function validateRegisterStep(step, data) {
  const errors = {}

  if (step === 1) {
    if (!data.storeName.trim() || data.storeName.trim().length < 2) {
      errors.storeName = 'Store name is required'
    }
    if (!data.ownerName.trim() || data.ownerName.trim().length < 2) {
      errors.ownerName = 'Owner full name is required'
    }
    if (!MOBILE_REGEX.test(data.mobile.trim())) {
      errors.mobile = 'Enter a valid 10-digit mobile number'
    }
    if (data.email.trim() && !EMAIL_REGEX.test(data.email.trim())) {
      errors.email = 'Enter a valid email address'
    }
    if (!data.password || data.password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }
    if (data.confirmPassword !== data.password) {
      errors.confirmPassword = 'Passwords do not match'
    }
  }

  if (step === 2) {
    if (!data.businessType.trim()) {
      errors.businessType = 'Please select your store type'
    }
    if (!data.address.trim() || data.address.trim().length < 5) {
      errors.address = 'Enter the complete store address'
    }
    if (!data.city.trim()) {
      errors.city = 'Enter city name'
    }
    if (!data.state.trim()) {
      errors.state = 'Enter state name'
    }
    if (!PIN_REGEX.test(data.pinCode.trim())) {
      errors.pinCode = 'Enter a valid 6-digit PIN code'
    }
  }

  if (step === 3) {
    if (data.upiId.trim() && !UPI_REGEX.test(data.upiId.trim())) {
      errors.upiId = 'Enter a valid UPI ID (example: mystore@ybl)'
    }
    if (
      data.billPrefix.trim() &&
      !BILL_PREFIX_REGEX.test(data.billPrefix.trim().toUpperCase())
    ) {
      errors.billPrefix = 'Use 2-8 letters, numbers, or hyphens (e.g., INV)'
    }
    if (
      data.whatsappNumber.trim() &&
      !MOBILE_REGEX.test(data.whatsappNumber.trim())
    ) {
      errors.whatsappNumber = 'Enter a valid 10-digit WhatsApp number'
    }
    if (data.lowStockThreshold !== '') {
      const num = Number(data.lowStockThreshold)
      if (!Number.isFinite(num) || num < 0 || num > 999) {
        errors.lowStockThreshold = 'Enter a number between 0 and 999'
      }
    }
  }

  return errors
}
