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

import type { QuotaDataItem } from '../../types'
import {
  buildUsageTrend,
  getBalanceHealth,
  getRunwayDays,
  rankModelUsage,
  sumUsage,
} from '../overview-usage'

const usage: QuotaDataItem[] = [
  { created_at: 0, model_name: 'a', quota: 100, count: 1, token_used: 10 },
  { created_at: 600, model_name: 'b', quota: 300, count: 2, token_used: 20 },
  { created_at: 1200, model_name: 'a', quota: 100, count: 3, token_used: 30 },
]

describe('overview usage', () => {
  it('returns zero totals and no models when there is no usage', () => {
    expect(sumUsage([])).toEqual({ quota: 0, count: 0, tokens: 0 })
    expect(rankModelUsage([], 5)).toEqual([])
  })

  it('keeps the trend total equal to the usage total, including the range end', () => {
    const trend = buildUsageTrend(usage, 0, 1200)

    expect(trend.quota).toEqual([100, 0, 0, 0, 0, 0, 300, 0, 0, 0, 0, 100])
    expect(trend.count.reduce((sum, value) => sum + value, 0)).toBe(
      sumUsage(usage).count
    )
  })

  it('merges rows of one model, ranks by spend and limits the list', () => {
    expect(rankModelUsage(usage, 1)).toEqual([
      { model: 'b', quota: 300, count: 2, share: 60 },
    ])
    expect(rankModelUsage(usage, 5)[1]).toEqual({
      model: 'a',
      quota: 200,
      count: 4,
      share: 40,
    })
  })

  it('ranks free models by requests without dividing by zero', () => {
    const free: QuotaDataItem[] = [
      { created_at: 0, model_name: 'x', quota: 0, count: 1 },
      { created_at: 0, model_name: 'y', quota: 0, count: 5 },
    ]

    expect(rankModelUsage(free, 5)).toEqual([
      { model: 'y', quota: 0, count: 5, share: 0 },
      { model: 'x', quota: 0, count: 1, share: 0 },
    ])
  })

  it.each([
    { remain: 0, recent: 10, days: null, health: 'critical' },
    { remain: 100, recent: 0, days: null, health: 'healthy' },
    { remain: 20, recent: 10, days: 2, health: 'caution' },
    { remain: 30, recent: 10, days: 3, health: 'healthy' },
  ])(
    'reports $health when $remain remains and $recent was used',
    ({ remain, recent, days, health }) => {
      expect(getRunwayDays(remain, recent)).toBe(days)
      expect(getBalanceHealth(remain, recent)).toBe(health)
    }
  )
})
