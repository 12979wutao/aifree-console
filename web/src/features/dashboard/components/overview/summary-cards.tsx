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
import { Activity, Flame, Layers, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { StaggerContainer, StaggerItem } from '@/components/page-transition'
import {
  buildUsageTrend,
  sumUsage,
} from '@/features/dashboard/lib/overview-usage'
import type { QuotaDataItem } from '@/features/dashboard/types'
import { formatCompactNumber, formatNumber, formatQuota } from '@/lib/format'
import { useAuthStore } from '@/stores/auth-store'

import { StatCard } from '../ui/stat-card'

interface SummaryCardsProps {
  usage: QuotaDataItem[]
  start: number
  end: number
  loading: boolean
  error: boolean
}

export function SummaryCards(props: SummaryCardsProps) {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.auth.user)
  const totals = useMemo(() => sumUsage(props.usage), [props.usage])
  const trend = useMemo(
    () => buildUsageTrend(props.usage, props.start, props.end),
    [props.usage, props.start, props.end]
  )

  const recentCards = [
    {
      key: 'quota',
      title: t('Last 24h usage'),
      value: formatQuota(totals.quota),
      description: t('Consumed in the last 24 hours'),
      icon: Flame,
      tone: 'accent-1' as const,
      sparkline: trend.quota,
    },
    {
      key: 'count',
      title: t('Requests'),
      value: formatNumber(totals.count),
      description: t('Last 24 hours'),
      icon: Activity,
      tone: 'accent-2' as const,
      sparkline: trend.count,
    },
    {
      key: 'tokens',
      title: t('Tokens'),
      value: formatCompactNumber(totals.tokens),
      description: t('Last 24 hours'),
      icon: Layers,
      tone: 'accent-3' as const,
      sparkline: trend.tokens,
    },
  ]
  const cardClassName = 'bg-card rounded-2xl border p-3.5 sm:p-5'

  return (
    <section>
      <h3 className='sr-only'>{t('Usage at a glance')}</h3>
      <StaggerContainer className='grid grid-cols-2 gap-3 sm:gap-4 @4xl/content:grid-cols-4'>
        {recentCards.map((card) => (
          <StaggerItem key={card.key} className={cardClassName}>
            <StatCard
              title={card.title}
              value={card.value}
              description={card.description}
              icon={card.icon}
              tone={card.tone}
              sparkline={card.sparkline}
              sparklineVariant='line'
              loading={props.loading}
              error={props.error}
            />
          </StaggerItem>
        ))}
        <StaggerItem className={cardClassName}>
          <StatCard
            title={t('Historical Usage')}
            value={formatQuota(Number(user?.used_quota ?? 0))}
            description={t('Total consumed')}
            icon={TrendingUp}
            iconTone='chart-4'
            details={[
              {
                label: t('Total requests made'),
                value: formatNumber(Number(user?.request_count ?? 0)),
              },
            ]}
          />
        </StaggerItem>
      </StaggerContainer>
    </section>
  )
}
