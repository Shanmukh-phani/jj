import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CircleAlert, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { emptyLoginForm, validateLoginForm } from '../../utils/loginValidation.js'
import { cx } from '../../utils/cx.js'

const inputClass =
  'w-full rounded-none border border-line bg-panel/90 px-4 py-3.5 text-sm text-charcoal outline-none transition placeholder:text-muted/70 focus:border-charcoal'

export default function AdminLoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState(emptyLoginForm)
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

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
    if (serverError) setServerError('')
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const result = validateLoginForm(values)
    setErrors(result.errors)

    if (!result.valid) return

    setSubmitting(true)
    setServerError('')

    try {
      await login(result.values)
      const destination = location.state?.from?.startsWith('/admin')
        ? location.state.from
        : '/admin'
      navigate(destination, { replace: true })
    } catch (error) {
      setServerError(error.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-ivory">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 520px at 12% 8%, rgba(154,123,79,0.14), transparent 58%), radial-gradient(700px 480px at 92% 18%, rgba(92,64,51,0.10), transparent 55%), linear-gradient(160deg, #f7f3ec 0%, #efe7db 48%, #f7f3ec 100%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[42%] border-r border-walnut/10 bg-[linear-gradient(180deg,rgba(61,43,31,0.92),rgba(26,24,20,0.96))] lg:block"
      />

      <div className="relative mx-auto grid min-h-dvh max-w-6xl lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="hidden flex-col justify-between px-12 py-14 text-ivory lg:flex">
          <div>
            <p className="text-[0.7rem] uppercase tracking-[0.28em] text-ivory/55">Studio access</p>
            <h1 className="mt-8 font-serif text-5xl leading-[1.05] tracking-tight xl:text-6xl">
              J & J
              <span className="mt-2 block font-serif italic text-ivory/80">Interiors</span>
            </h1>
            <p className="mt-8 max-w-xs text-sm leading-relaxed text-ivory/65">
              A quiet workspace for composing projects, services, and the studio presence.
            </p>
          </div>
          <p className="text-[0.68rem] uppercase tracking-[0.2em] text-ivory/40">
            Designing spaces · Creating experiences
          </p>
        </aside>

        <div className="flex items-center justify-center px-5 py-12 sm:px-8 lg:px-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <div className="lg:hidden">
              <p className="text-[0.68rem] uppercase tracking-[0.24em] text-muted">Studio access</p>
              <p className="mt-3 font-serif text-4xl tracking-tight text-charcoal">J & J Interiors</p>
            </div>

            <div className="mt-8 lg:mt-0">
              <h2 className="font-serif text-3xl tracking-tight text-charcoal sm:text-[2.1rem]">
                Sign in
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
                Enter your admin credentials to continue. Sessions are secured with an HTTP-only cookie.
              </p>
            </div>

            <form className="mt-10 space-y-6" onSubmit={onSubmit} noValidate>
              {serverError ? (
                <div
                  className="flex items-start gap-3 border border-red-900/15 bg-red-950/[0.04] px-4 py-3 text-sm text-red-900/85"
                  role="alert"
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <p>{serverError}</p>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[0.68rem] uppercase tracking-[0.2em] text-muted"
                >
                  Email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  value={values.email}
                  onChange={onChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'admin-email-error' : undefined}
                  className={cx(inputClass, 'mt-2', errors.email && 'border-red-900/40')}
                  placeholder="admin@studio.com"
                />
                {errors.email ? (
                  <p id="admin-email-error" className="mt-2 text-sm text-red-800/80" role="alert">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[0.68rem] uppercase tracking-[0.2em] text-muted"
                >
                  Password
                </label>
                <div className="relative mt-2">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={values.password}
                    onChange={onChange}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'admin-password-error' : undefined}
                    className={cx(inputClass, 'pr-12', errors.password && 'border-red-900/40')}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted transition hover:text-charcoal"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden />
                    ) : (
                      <Eye className="size-4" aria-hidden />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p id="admin-password-error" className="mt-2 text-sm text-red-800/80" role="alert">
                    {errors.password}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 border border-charcoal bg-charcoal px-6 text-sm tracking-[0.08em] text-ivory transition hover:bg-walnut-deep hover:border-walnut-deep disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                    Signing in…
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <p className="mt-10 text-center text-sm text-muted">
              <Link to="/" className="underline-offset-4 transition hover:text-charcoal hover:underline">
                Return to website
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
