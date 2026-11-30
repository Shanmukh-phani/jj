import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import Seo from '../components/common/Seo.jsx'

export default function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" description="The requested page could not be found." noIndex />
      <EmptyState
        title="This page is not on the plan"
        message="The address does not match a page in the studio site."
        action={<Button href="/">Return home</Button>}
      />
    </>
  )
}
