import ErrorBoundary from './components/common/ErrorBoundary.jsx'
import { SiteContentProvider } from './context/SiteContentContext.jsx'
import AppRoutes from './routes/AppRoutes.jsx'

export default function App() {
  return (
    <ErrorBoundary>
      <SiteContentProvider>
        <AppRoutes />
      </SiteContentProvider>
    </ErrorBoundary>
  )
}
