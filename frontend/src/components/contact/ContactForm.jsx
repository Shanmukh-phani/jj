import { useState } from 'react'
import { CheckCircle2, CircleAlert } from 'lucide-react'
import Button from '../common/Button.jsx'
import { emptyContactForm, validateContactForm } from '../../utils/contactValidation.js'
import { submitEnquiry } from '../../services/contactService.js'
import { cx } from '../../utils/cx.js'

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.68rem] uppercase tracking-[0.2em] text-muted">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-800/80" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

const inputClass =
  'w-full rounded-none border border-line bg-panel px-4 py-3 text-sm text-charcoal outline-none transition placeholder:text-muted/70 focus:border-charcoal'

export default function ContactForm({
  fields,
  propertyTypes,
  successTitle,
  successMessage,
  errorMessage,
  submitLabel = 'Send enquiry',
  submittingLabel = 'Sending…',
}) {
  const [values, setValues] = useState(emptyContactForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [serverMessage, setServerMessage] = useState('')

  const onChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[name]
        return next
      })
    }
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const result = validateContactForm(values)
    setErrors(result.errors)

    if (!result.valid) {
      setStatus('invalid')
      return
    }

    setStatus('submitting')
    setServerMessage('')

    try {
      const response = await submitEnquiry(result.values)
      setStatus('success')
      setServerMessage(response.message || successMessage)
      setValues(emptyContactForm)
      setErrors({})
    } catch (error) {
      setStatus('error')
      const detail = Array.isArray(error.details) && error.details.length
        ? error.details.join(' ')
        : ''
      setServerMessage(detail || error.message || errorMessage)
    }
  }

  if (status === 'success') {
    return (
      <div
        className="border border-line bg-panel px-6 py-10 text-center sm:px-8 sm:py-12"
        role="status"
        aria-live="polite"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line text-brass">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-5 font-serif text-3xl tracking-tight text-charcoal">{successTitle}</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          {serverMessage || successMessage}
        </p>
        <Button
          className="mt-8"
          variant="secondary"
          onClick={() => {
            setStatus('idle')
            setServerMessage('')
          }}
        >
          Send another enquiry
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {status === 'error' ? (
        <div
          className="flex items-start gap-3 border border-red-900/15 bg-red-950/[0.04] px-4 py-3 text-sm text-red-900/80"
          role="alert"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{serverMessage || errorMessage}</p>
        </div>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label={fields.name.label} error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={onChange}
            placeholder={fields.name.placeholder}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={cx(inputClass, errors.name && 'border-red-900/40')}
          />
        </Field>

        <Field id="phone" label={fields.phone.label} error={errors.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={onChange}
            placeholder={fields.phone.placeholder}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            className={cx(inputClass, errors.phone && 'border-red-900/40')}
          />
        </Field>

        <Field id="email" label={fields.email.label} error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={onChange}
            placeholder={fields.email.placeholder}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={cx(inputClass, errors.email && 'border-red-900/40')}
          />
        </Field>

        <Field id="propertyType" label={fields.propertyType.label} error={errors.propertyType}>
          <select
            id="propertyType"
            name="propertyType"
            value={values.propertyType}
            onChange={onChange}
            aria-invalid={Boolean(errors.propertyType)}
            aria-describedby={errors.propertyType ? 'propertyType-error' : undefined}
            className={cx(inputClass, errors.propertyType && 'border-red-900/40')}
          >
            <option value="">{fields.propertyType.placeholder}</option>
            {propertyTypes.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="location" label={fields.location.label} error={errors.location}>
        <input
          id="location"
          name="location"
          type="text"
          autoComplete="address-level2"
          value={values.location}
          onChange={onChange}
          placeholder={fields.location.placeholder}
          aria-invalid={Boolean(errors.location)}
          aria-describedby={errors.location ? 'location-error' : undefined}
          className={cx(inputClass, errors.location && 'border-red-900/40')}
        />
      </Field>

      <Field id="requirements" label={fields.requirements.label} error={errors.requirements}>
        <textarea
          id="requirements"
          name="requirements"
          rows={5}
          value={values.requirements}
          onChange={onChange}
          placeholder={fields.requirements.placeholder}
          aria-invalid={Boolean(errors.requirements)}
          aria-describedby={errors.requirements ? 'requirements-error' : undefined}
          className={cx(inputClass, 'min-h-32 resize-y', errors.requirements && 'border-red-900/40')}
        />
      </Field>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={status === 'submitting'}>
          {status === 'submitting' ? submittingLabel : submitLabel}
        </Button>
        <p className="text-sm text-muted">We typically reply within two business days.</p>
      </div>
    </form>
  )
}
