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
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { ApiKey } from '@/features/keys/types'
import { api } from '@/lib/api'

import { QuickConnectCard } from '../quick-connect-card'

const apiKey = { id: 7, name: 'App key', key: 'abcd****wxyz' } as ApiKey

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

async function renderCard(key: ApiKey | null) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <QuickConnectCard
          sourceUrl='https://api.example'
          apiKey={key}
          model='model-a'
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
}

describe('quick connect card', () => {
  it('copies the full key fetched on demand while showing only the masked key', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'post').mockResolvedValue({
      data: { success: true, data: { key: 'full-secret-value' } },
    })
    await renderCard(apiKey)

    await user.click(
      await screen.findByRole('button', { name: 'Copy ready-to-run curl' })
    )

    await waitFor(async () =>
      expect(await navigator.clipboard.readText()).toContain(
        'Authorization: Bearer sk-full-secret-value'
      )
    )
    expect(document.body).not.toHaveTextContent('full-secret-value')
  })

  it('leaves the clipboard untouched and re-enables copying when the key lookup fails', async () => {
    const user = userEvent.setup()
    await navigator.clipboard.writeText('before')
    vi.spyOn(api, 'post').mockResolvedValue({
      data: { success: false, message: 'denied' },
    })
    await renderCard(apiKey)
    const button = await screen.findByRole('button', { name: 'Copy API Key' })

    await user.click(button)

    await waitFor(() => expect(button).toBeEnabled())
    expect(await navigator.clipboard.readText()).toBe('before')
  })

  it('offers key creation instead of key copying when no key exists', async () => {
    await renderCard(null)

    expect(await screen.findByText('No API key yet')).toBeVisible()
    expect(
      screen.getByRole('button', { name: 'Create API Key' })
    ).toHaveAttribute('href', '/keys')
    expect(
      screen.queryByRole('button', { name: 'Copy ready-to-run curl' })
    ).not.toBeInTheDocument()
  })
})
