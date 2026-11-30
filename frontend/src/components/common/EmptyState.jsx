import { Inbox } from 'lucide-react'
import StateFrame from './StateFrame.jsx'

export default function EmptyState({
  title = 'Nothing here yet',
  message = 'There is nothing to show right now.',
  action = null,
  icon = <Inbox className="h-5 w-5" aria-hidden="true" />,
}) {
  return (
    <StateFrame title={title} message={message} icon={icon}>
      {action}
    </StateFrame>
  )
}
