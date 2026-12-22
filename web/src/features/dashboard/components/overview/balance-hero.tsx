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
import { Link } from '@tanstack/react-router'
import { KeyRound, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  type BalanceHealth,
  getBalanceHealth,
  getRunwayDays,
  sumUsage,
} from '@/features/dashboard/lib/overview-usage'
import type { QuotaDataItem } from '@/features/dashboard/types'
import { formatNumber, formatQuota } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

const HEALTH_CONFIG: Record<
  BalanceHealth,
  { dotClass: string; textClass: string; labelKey: string }
> = {
  healthy: {
    dotClass: 'bg-success',
    textClass: 'text-foreground',
    labelKey: 'Healthy',
  },
  caution: {
    dotClass: 'bg-warning',
    textClass: 'text-warning',
    labelKey: 'Low balance',
  },
  critical: {
    dotClass: 'bg-destructive',
    textClass: 'text-destructive',
    labelKey: 'Balance depleted',
  },
}

interface BalanceHeroProps {
  usage: QuotaDataItem[]
  loading: boolean
  error: boolean
}

export function BalanceHero(props: BalanceHeroProps) {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.auth.user)
  const remainQuota = Number(user?.quota ?? 0)
  const recentUsage = sumUsage(props.usage).quota
  const health = HEALTH_CONFIG[getBalanceHealth(remainQuota, recentUsage)]
  const runwayDays = getRunwayDays(remainQuota, recentUsage)

  let runway = t('No recent usage')
  if (props.error) {
    runway = '--'
  } else if (remainQuota <= 0) {
    runway = t('Balance depleted')
  } else if (runwayDays !== null) {
    if (runwayDays < 1) {
      runway = t('Less than 1 day left')
    } else if (runwayDays > 999) {
      runway = `999+ ${t('days')}`
    } else {
      runway = `~${formatNumber(Math.floor(runwayDays))} ${t('days')}`
    }
  }

  const facts = [
    {
      label: t('Last 24h usage'),
      value: props.error ? '--' : formatQuota(recentUsage),
      className: 'text-foreground',
    },
    { label: t('Runway'), value: runway, className: health.textClass },
  ]

  return (
    <section className='aifree-hero flex h-full flex-col justify-between gap-6 rounded-2xl border p-5 sm:p-7'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='text-base font-medium'>
          {t('Welcome back, {{name}}', {
            name: user?.display_name || user?.username,
          })}
        </h3>
        <span className='bg-background/50 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs'>
          <span
            className={cn('size-1.5 rounded-full', health.dotClass)}
            aria-hidden='true'
          />
          {t(health.labelKey)}
        </span>
      </div>

      <div>
        <div className='text-muted-foreground text-sm'>
          {t('Credit remaining')}
        </div>
        <div className='aifree-figure mt-1 w-fit max-w-full text-4xl leading-tight font-semibold tracking-tight break-all tabular-nums sm:text-5xl'>
          {formatQuota(remainQuota)}
        </div>
      </div>

      <div className='flex flex-wrap items-end justify-between gap-x-6 gap-y-4'>
        <dl className='flex gap-8'>
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className='text-muted-foreground text-xs'>{fact.label}</dt>
              <dd
                className={cn(
                  'mt-1 text-sm font-medium tabular-nums',
                  fact.className
                )}
              >
                {props.loading ? <Skeleton className='h-5 w-16' /> : fact.value}
              </dd>
            </div>
          ))}
        </dl>
        <div className='flex flex-wrap gap-2'>
          <Button size='lg' className='px-4' render={<Link to='/wallet' />}>
            <Plus data-icon='inline-start' />
            {t('Recharge')}
          </Button>
          <Button
            size='lg'
            variant='outline'
            className='px-4'
            render={<Link to='/keys' />}
          >
            <KeyRound data-icon='inline-start' />
            {t('Create API Key')}
          </Button>
        </div>
      </div>
    </section>
  )
}
