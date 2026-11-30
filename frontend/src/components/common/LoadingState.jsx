import { LoaderCircle } from 'lucide-react'
import StateFrame from './StateFrame.jsx'

export default function LoadingState({
  title = 'Loading',
  message = 'Please wait a moment.',
}) {
  return (
    <StateFrame
      role="status"
      title={title}
      message={message}
      icon={<LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />}
    />
  )
}
