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
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber, formatQuota } from '@/lib/format'

import type { UserWalletData } from '../types'

interface WalletStatsCardProps {
  user: UserWalletData | null
  loading?: boolean
}

export function WalletStatsCard(props: WalletStatsCardProps) {
  const { t } = useTranslation()
  const stats = [
    {
      label: t('Total Usage'),
      value: formatQuota(props.user?.used_quota ?? 0),
    },
    {
      label: t('API Requests'),
      value: formatNumber(props.user?.request_count ?? 0),
    },
  ]

  return (
    <section className='aifree-hero flex flex-wrap items-end justify-between gap-x-10 gap-y-6 rounded-2xl border p-5 sm:p-7'>
      <div className='min-w-0'>
        <h3 className='text-muted-foreground text-sm'>
          {t('Current Balance')}
        </h3>
        {props.loading ? (
          <Skeleton className='mt-2 h-12 w-48' />
        ) : (
          <div className='aifree-figure mt-1 w-fit max-w-full text-4xl leading-tight font-semibold tracking-tight break-all tabular-nums sm:text-5xl'>
            {formatQuota(props.user?.quota ?? 0)}
          </div>
        )}
      </div>
      <dl className='flex gap-8 sm:gap-12'>
        {stats.map((item) => (
          <div key={item.label}>
            <dt className='text-muted-foreground text-xs'>{item.label}</dt>
            <dd className='mt-1 text-lg font-medium tabular-nums'>
              {props.loading ? <Skeleton className='h-7 w-20' /> : item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
