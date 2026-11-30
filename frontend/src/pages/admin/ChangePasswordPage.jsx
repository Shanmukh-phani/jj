import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { FormField, TextInput } from '../../components/admin/ui/FormField.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import { PrimaryButton } from '../../components/admin/ui/Toolbar.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import {
  emptyChangePasswordForm,
  validateChangePasswordForm,
} from '../../utils/loginValidation.js'

function PasswordField({ id, label, name, value, error, show, onToggle, onChange, disabled, autoComplete }) {
  return (
    <FormField id={id} label={label} error={error}>
      <div className="relative">
        <TextInput
          id={id}
          name={name}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          disabled={disabled}
          error={error}
          className="pr-12"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted transition hover:text-charcoal"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </FormField>
  )
}

export default function ChangePasswordPage() {
  const { changePassword } = useAuth()
  const toast = useToast()
  const [values, setValues] = useState(emptyChangePasswordForm)
  const [errors, setErrors] = useState({})
  const [visibility, setVisibility] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  })
  const [submitting, setSubmitting] = useState(false)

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
    const result = validateChangePasswordForm(values)
    setErrors(result.errors)
    if (!result.valid) return

    setSubmitting(true)
    try {
      await changePassword(result.values)
      setValues(emptyChangePasswordForm)
      toast.success('Password updated successfully')
    } catch (error) {
      const detail = Array.isArray(error.details) && error.details.length ? error.details.join(' ') : ''
      toast.error(detail || error.message || 'Unable to update password')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader
        title="Change password"
        description="Choose a strong password of at least 8 characters. Your session stays active after updating."
      />

      <form onSubmit={onSubmit} className="space-y-5 border border-line bg-white p-5 sm:p-6" noValidate>
        <PasswordField
          id="current-password"
          label="Current password"
          name="currentPassword"
          value={values.currentPassword}
          error={errors.currentPassword}
          show={visibility.currentPassword}
          onToggle={() => setVisibility((current) => ({ ...current, currentPassword: !current.currentPassword }))}
          onChange={onChange}
          disabled={submitting}
          autoComplete="current-password"
        />
        <PasswordField
          id="new-password"
          label="New password"
          name="newPassword"
          value={values.newPassword}
          error={errors.newPassword}
          show={visibility.newPassword}
          onToggle={() => setVisibility((current) => ({ ...current, newPassword: !current.newPassword }))}
          onChange={onChange}
          disabled={submitting}
          autoComplete="new-password"
        />
        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          name="confirmPassword"
          value={values.confirmPassword}
          error={errors.confirmPassword}
          show={visibility.confirmPassword}
          onToggle={() => setVisibility((current) => ({ ...current, confirmPassword: !current.confirmPassword }))}
          onChange={onChange}
          disabled={submitting}
          autoComplete="new-password"
        />
        <PrimaryButton type="submit" disabled={submitting}>
          {submitting ? 'Updating…' : 'Update password'}
        </PrimaryButton>
      </form>
    </div>
  )
}
