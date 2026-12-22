/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { SidebarProvider } from '@/components/ui/sidebar'
import { formatQuota } from '@/lib/format'
import { useAuthStore } from '@/stores/auth-store'

import { SidebarBalanceCard } from '../sidebar-balance-card'

afterEach(() => {
  cleanup()
  useAuthStore.getState().auth.reset()
})

async function renderCard(sidebarModules: object | null) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  client.setQueryData(['status'], {
    SidebarModulesAdmin: sidebarModules ? JSON.stringify(sidebarModules) : '',
  })
  useAuthStore.getState().auth.setUser({
    id: 1,
    username: 'alice',
    role: 1,
    quota: 5_000_000,
  })
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <SidebarProvider>
          <p>Sidebar</p>
          <SidebarBalanceCard />
        </SidebarProvider>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  await screen.findByText('Sidebar')
}

describe('sidebar balance card', () => {
  it('shows the balance and links to the wallet', async () => {
    await renderCard(null)

    expect(screen.getByText(formatQuota(5_000_000))).toBeVisible()
    expect(screen.getByRole('button', { name: 'Recharge' })).toHaveAttribute(
      'href',
      '/wallet'
    )
  })

  it('is hidden when the wallet module is disabled by the administrator', async () => {
    await renderCard({ personal: { enabled: true, topup: false } })

    expect(
      screen.queryByRole('button', { name: 'Recharge' })
    ).not.toBeInTheDocument()
  })
})
