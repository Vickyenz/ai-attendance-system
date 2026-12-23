import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { PalettePage } from './pages/PalettePage'
import { PlaceholderPage } from './pages/PlaceholderPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if ('status' in (error as object) && typeof (error as { status: number }).status === 'number') {
          const status = (error as { status: number }).status
          if (status >= 400 && status < 500) return false
        }
        return failureCount < 2
      },
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/signup" element={<PlaceholderPage title="Signup" />} />
            <Route path="/login" element={<PlaceholderPage title="Login" />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<PalettePage />} />
              <Route path="/courses/:courseId" element={<PlaceholderPage title="Course detail" />} />
              <Route path="/students/register" element={<PlaceholderPage title="Register student" />} />
              <Route path="/session/:courseId" element={<PlaceholderPage title="Live session" />} />
              <Route path="/reports" element={<PlaceholderPage title="Reports" />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
