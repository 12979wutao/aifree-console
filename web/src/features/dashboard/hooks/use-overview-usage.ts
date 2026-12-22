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
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { requireServerSuccess } from '@/lib/server-error-message'
import { computeTimeRange } from '@/lib/time'

import { getUserQuotaDates } from '../api'
import type { QuotaDataItem } from '../types'

const EMPTY_USAGE: QuotaDataItem[] = []

/** 当前用户近 24 小时的用量，概览页各卡片共用同一次请求。 */
export function useOverviewUsage() {
  const range = useMemo(() => computeTimeRange(1), [])
  const query = useQuery({
    queryKey: [
      'dashboard',
      'overview',
      'summary-sparklines',
      range.start_timestamp,
      range.end_timestamp,
    ],
    queryFn: async () =>
      requireServerSuccess(
        await getUserQuotaDates({
          start_timestamp: range.start_timestamp,
          end_timestamp: range.end_timestamp,
          default_time: 'hour',
        })
      ),
    staleTime: 60 * 1000,
  })

  return {
    data: query.data?.data ?? EMPTY_USAGE,
    loading: query.isLoading,
    error: query.isError,
    start: range.start_timestamp,
    end: range.end_timestamp,
  }
}
