import { useQuery } from '@tanstack/react-query'
import { Navigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { firstOrbitQueryKey, getFirstOrbit } from '@/lib/api/firstOrbit'
import { useAuth } from '@/lib/auth/AuthContext'
import { HomePage } from './HomePage'

export function HomeEntryPage() {
  const { t } = useTranslation()
  const { isAuthenticated, isLoading } = useAuth()
  const firstOrbitQuery = useQuery({
    queryKey: firstOrbitQueryKey,
    queryFn: getFirstOrbit,
    enabled: isAuthenticated && !isLoading,
  })

  if (isLoading) {
    return <p className="py-12 text-center text-muted-foreground">{t('Orbit::FirstOrbit:Loading')}</p>
  }

  if (!isAuthenticated) {
    return <HomePage />
  }

  if (firstOrbitQuery.isPending) {
    return <p className="py-12 text-center text-muted-foreground">{t('Orbit::FirstOrbit:Loading')}</p>
  }

  if (firstOrbitQuery.isError || !firstOrbitQuery.data) {
    return (
      <Card className="mx-auto mt-12 max-w-lg">
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-muted-foreground">{t('Orbit::FirstOrbit:Error:Load')}</p>
          <Button variant="outline" onClick={() => void firstOrbitQuery.refetch()}>
            {t('Orbit::FirstOrbit:TryAgain')}
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (firstOrbitQuery.data.needsOnboarding) {
    return <Navigate to="/first-orbit" replace />
  }

  return <HomePage />
}
