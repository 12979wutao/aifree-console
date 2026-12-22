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
import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ThemeProvider } from '@/context/theme-provider'
import { THEME_STORAGE_KEYS } from '@/lib/theme-storage'

import { Turnstile } from '../turnstile'

const renderWidget = vi.fn(
  (_element: HTMLElement, _options: Record<string, unknown>) => 'widget-id'
)

beforeEach(() => {
  localStorage.clear()
  renderWidget.mockClear()
  window.turnstile = { render: renderWidget, remove: vi.fn() }
})

afterEach(() => {
  localStorage.clear()
  delete window.turnstile
  document.documentElement.classList.remove('light', 'dark')
})

describe('Turnstile appearance', () => {
  it.each([
    { saved: null, expected: 'light' },
    { saved: 'dark', expected: 'dark' },
  ])(
    'renders the $expected widget when the saved theme is $saved',
    ({ saved, expected }) => {
      if (saved) localStorage.setItem(THEME_STORAGE_KEYS.mode, saved)

      render(
        <ThemeProvider>
          <Turnstile siteKey='test-site-key' onVerify={vi.fn()} />
        </ThemeProvider>
      )

      expect(renderWidget).toHaveBeenCalledOnce()
      expect(renderWidget.mock.calls[0][1]).toMatchObject({ theme: expected })
    }
  )
})
