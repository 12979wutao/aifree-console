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
import { describe, expect, it } from 'vitest'

import {
  buildCurlCommand,
  formatDisplayKey,
  getApiBaseUrl,
} from '../request-example'

const origin = 'https://site.example'

describe('request example', () => {
  it.each([
    [undefined, 'https://site.example/v1'],
    ['  ', 'https://site.example/v1'],
    ['https://api.example', 'https://api.example/v1'],
    ['https://api.example/', 'https://api.example/v1'],
    ['https://api.example/v1/', 'https://api.example/v1'],
    ['https://api.example/v1/chat/completions', 'https://api.example/v1'],
  ])('normalizes %s to a single /v1 base URL', (source, expected) => {
    expect(getApiBaseUrl(source, origin)).toBe(expected)
  })

  it('shows only the ends of a long key', () => {
    expect(formatDisplayKey('abcdefghijklmnopqrstuvwxyz')).toBe(
      'sk-abcd...wxyz'
    )
    expect(formatDisplayKey()).toBe('sk-...')
  })

  it('continues every curl line except the last', () => {
    const lines = buildCurlCommand({
      baseUrl: 'https://api.example/v1',
      apiKey: 'sk-test',
      model: 'model-a',
    }).split('\n')

    expect(lines[0]).toBe('curl https://api.example/v1/chat/completions \\')
    expect(lines.slice(0, -1).every((line) => line.endsWith(' \\'))).toBe(true)
    expect(lines.at(-1)).not.toMatch(/\\$/)
  })
})
