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
import { Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { IconBadge } from '@/components/ui/icon-badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber, formatQuota } from '@/lib/format'

import type { UserWalletData } from '../types'

interface AffiliateRewardsCardProps {
  user: UserWalletData | null
  affiliateLink: string
  onTransfer: () => void
  complianceConfirmed?: boolean
  loading?: boolean
}

export function AffiliateRewardsCard(props: AffiliateRewardsCardProps) {
  const { t } = useTranslation()
  if (props.loading) return <Skeleton className='h-72 rounded-2xl' />

  const complianceConfirmed = props.complianceConfirmed ?? true
  const rewards = props.user?.aff_quota ?? 0
  const stats = [
    { label: t('Pending'), value: formatQuota(rewards) },
    {
      label: t('Total Earned'),
      value: formatQuota(props.user?.aff_history_quota ?? 0),
    },
    { label: t('Invites'), value: formatNumber(props.user?.aff_count ?? 0) },
  ]

  return (
    <section className='bg-card flex flex-col gap-5 rounded-2xl border p-5 sm:p-6'>
      <div className='flex flex-col gap-2'>
        <h3 className='flex items-center gap-2 text-base font-medium'>
          <IconBadge tone='chart-3' size='sm'>
            <Share2 />
          </IconBadge>
          {t('Referral Program')}
        </h3>
        <p className='text-muted-foreground text-sm leading-relaxed'>
          {t(
            'Earn rewards when users join through your referral link. Transfer accumulated rewards to your balance anytime.'
          )}
        </p>
      </div>

      <dl className='grid grid-cols-3 gap-3'>
        {stats.map((item) => (
          <div key={item.label} className='min-w-0'>
            <dt className='text-muted-foreground truncate text-xs'>
              {item.label}
            </dt>
            <dd className='mt-1 truncate text-lg font-medium tabular-nums'>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className='flex items-center gap-2'>
        <Input
          value={props.affiliateLink}
          readOnly
          aria-label={t('Referral Program')}
          className='min-w-0 flex-1 font-mono text-xs'
        />
        <CopyButton
          value={props.affiliateLink}
          variant='outline'
          className='shrink-0'
          tooltip={t('Copy referral link')}
          aria-label={t('Copy referral link')}
        />
      </div>

      {rewards > 0 && (
        <Button
          variant='outline'
          onClick={props.onTransfer}
          disabled={!complianceConfirmed}
        >
          {t('Transfer to Balance')}
        </Button>
      )}
      {!complianceConfirmed && (
        <p className='text-muted-foreground text-xs'>
          {t(
            'Referral reward transfer is disabled until the administrator confirms compliance terms.'
          )}
        </p>
      )}
    </section>
  )
}
