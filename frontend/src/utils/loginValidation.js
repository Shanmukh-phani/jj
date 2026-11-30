const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emptyLoginForm = {
  email: '',
  password: '',
}

export function validateLoginForm(values) {
  const errors = {}
  const email = String(values.email || '').trim()
  const password = String(values.password || '')

  if (!email) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      email: email.toLowerCase(),
      password,
    },
  }
}

export const emptyChangePasswordForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

export function validateChangePasswordForm(values) {
  const errors = {}
  const currentPassword = String(values.currentPassword || '')
  const newPassword = String(values.newPassword || '')
  const confirmPassword = String(values.confirmPassword || '')

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required.'
  } else if (currentPassword.length < 8) {
    errors.currentPassword = 'Current password must be at least 8 characters.'
  }

  if (!newPassword) {
    errors.newPassword = 'New password is required.'
  } else if (newPassword.length < 8) {
    errors.newPassword = 'New password must be at least 8 characters.'
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from the current password.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.'
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      currentPassword,
      newPassword,
    },
  }
}
