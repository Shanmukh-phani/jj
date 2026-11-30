const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+]?[\d\s()-]{8,20}$/

export const emptyContactForm = {
  name: '',
  phone: '',
  email: '',
  propertyType: '',
  location: '',
  requirements: '',
}

export function validateContactForm(values) {
  const errors = {}

  const name = values.name.trim()
  const phone = values.phone.trim()
  const email = values.email.trim()
  const propertyType = values.propertyType.trim()
  const location = values.location.trim()
  const requirements = values.requirements.trim()

  if (!name) errors.name = 'Please enter your name.'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.'

  if (!phone) errors.phone = 'Please enter your phone number.'
  else if (!PHONE_PATTERN.test(phone) || phone.replace(/\D/g, '').length < 8) {
    errors.phone = 'Enter a valid phone number.'
  }

  if (!email) errors.email = 'Please enter your email.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.'

  if (!propertyType) errors.propertyType = 'Please select a property type.'

  if (!location) errors.location = 'Please enter your location.'
  else if (location.length < 2) errors.location = 'Location must be at least 2 characters.'

  if (!requirements) errors.requirements = 'Please share a few project requirements.'
  else if (requirements.length < 20) {
    errors.requirements = 'Please add a little more detail (at least 20 characters).'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: { name, phone, email, propertyType, location, requirements },
  }
}
