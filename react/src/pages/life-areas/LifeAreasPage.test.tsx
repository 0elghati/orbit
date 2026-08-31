import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LifeAreasPage } from './LifeAreasPage'
import * as lifeAreaApi from '@/lib/api/lifeAreas'

vi.mock('@/lib/api/lifeAreas', () => ({
  getLifeAreas: vi.fn(),
  createLifeArea: vi.fn(),
  updateLifeArea: vi.fn(),
  archiveLifeArea: vi.fn(),
  restoreLifeArea: vi.fn(),
}))

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}><LifeAreasPage /></QueryClientProvider>)
}

describe('LifeAreasPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(lifeAreaApi.getLifeAreas).mockResolvedValue([
      { id: 'health', name: 'Health', displayOrder: 0, importance: 5, isArchived: false, creationTime: '' },
    ])
    vi.mocked(lifeAreaApi.createLifeArea).mockResolvedValue({
      id: 'family', name: 'Family', displayOrder: 1, importance: 4, isArchived: false, creationTime: '',
    })
  })

  it('renders owned areas and creates a new one', async () => {
    renderPage()
    expect(await screen.findByDisplayValue('Health')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Life area name'), { target: { value: 'Family' } })
    fireEvent.change(screen.getByLabelText('Importance'), { target: { value: '4' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add area' }))

    await waitFor(() => {
      expect(vi.mocked(lifeAreaApi.createLifeArea).mock.calls[0][0]).toEqual({
        name: 'Family', importance: 4, displayOrder: 1,
      })
    })
  })
})
