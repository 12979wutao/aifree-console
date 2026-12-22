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
import type { QuotaDataItem } from '../types'

const TREND_BUCKETS = 12

export interface UsageTotals {
  quota: number
  count: number
  tokens: number
}

export interface UsageTrend {
  quota: number[]
  count: number[]
  tokens: number[]
}

export interface ModelUsage {
  model: string
  quota: number
  count: number
  /** 占总消耗的百分比，0 到 100 */
  share: number
}

export type BalanceHealth = 'healthy' | 'caution' | 'critical'

function toAmount(value: unknown): number {
  const amount = Number(value)
  return Number.isFinite(amount) ? Math.max(0, amount) : 0
}

/** 把时间范围内的用量按时间均分成 12 段，用于小趋势图。 */
export function buildUsageTrend(
  data: QuotaDataItem[],
  start: number,
  end: number
): UsageTrend {
  const trend: UsageTrend = {
    quota: Array.from({ length: TREND_BUCKETS }, () => 0),
    count: Array.from({ length: TREND_BUCKETS }, () => 0),
    tokens: Array.from({ length: TREND_BUCKETS }, () => 0),
  }

  for (const item of data) {
    const timestamp = Number(item.created_at) || start
    const ratio = end > start ? (timestamp - start) / (end - start) : 0
    const index = Math.min(
      TREND_BUCKETS - 1,
      Math.max(0, Math.floor(ratio * TREND_BUCKETS))
    )
    trend.quota[index] += toAmount(item.quota)
    trend.count[index] += toAmount(item.count)
    trend.tokens[index] += toAmount(item.token_used)
  }

  return trend
}

export function sumUsage(data: QuotaDataItem[]): UsageTotals {
  const totals: UsageTotals = { quota: 0, count: 0, tokens: 0 }
  for (const item of data) {
    totals.quota += toAmount(item.quota)
    totals.count += toAmount(item.count)
    totals.tokens += toAmount(item.token_used)
  }
  return totals
}

/** 按消耗从高到低列出模型；消耗相同时按请求数排。 */
export function rankModelUsage(
  data: QuotaDataItem[],
  limit: number
): ModelUsage[] {
  const byModel = new Map<string, { quota: number; count: number }>()
  let total = 0

  for (const item of data) {
    if (!item.model_name) continue
    const usage = byModel.get(item.model_name) ?? { quota: 0, count: 0 }
    usage.quota += toAmount(item.quota)
    usage.count += toAmount(item.count)
    total += toAmount(item.quota)
    byModel.set(item.model_name, usage)
  }

  return [...byModel.entries()]
    .map(([model, usage]) => ({
      model,
      quota: usage.quota,
      count: usage.count,
      share: total > 0 ? (usage.quota / total) * 100 : 0,
    }))
    .sort((a, b) => b.quota - a.quota || b.count - a.count)
    .slice(0, limit)
}

/** 按近 24 小时的消耗速度估算余额还能用几天；无法估算时返回 null。 */
export function getRunwayDays(
  remainQuota: number,
  recentUsage: number
): number | null {
  if (remainQuota <= 0 || recentUsage <= 0) return null
  const days = remainQuota / recentUsage
  return Number.isFinite(days) ? days : null
}

export function getBalanceHealth(
  remainQuota: number,
  recentUsage: number
): BalanceHealth {
  if (remainQuota <= 0) return 'critical'
  const days = getRunwayDays(remainQuota, recentUsage)
  return days !== null && days < 3 ? 'caution' : 'healthy'
}
