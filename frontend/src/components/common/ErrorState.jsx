import { AlertCircle } from 'lucide-react'
import Button from './Button.jsx'
import StateFrame from './StateFrame.jsx'

export default function ErrorState({
  title = 'Something went wrong',
  message = 'The request could not be completed.',
  onRetry,
  action,
  children,
}) {
  return (
    <StateFrame
      role="alert"
      title={title}
      message={message}
      icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
    >
      {onRetry ? <Button onClick={onRetry}>Try again</Button> : null}
      {action}
      {children}
    </StateFrame>
  )
}
