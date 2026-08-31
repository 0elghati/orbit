import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '@/routes/router'
import { AuthProvider } from '@/lib/auth/AuthContext'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/lib/theme/ThemeProvider'
import { RemoteErrorDialog } from '@/components/error/RemoteErrorDialog'
import { notifyRemoteError } from '@/lib/api/remoteErrors'
import i18n from '@/lib/i18n/i18n'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
    },
    mutations: {
      onError: (error) => notifyRemoteError(error, i18n.t('AbpUi::Error')),
    },
  },
})

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
          <RemoteErrorDialog />
          <Toaster position="bottom-right" richColors closeButton />
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App
