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
import { Boxes } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { IconBadge } from '@/components/ui/icon-badge'
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress'
import { rankModelUsage } from '@/features/dashboard/lib/overview-usage'
import type { QuotaDataItem } from '@/features/dashboard/types'
import { formatNumber, formatQuota } from '@/lib/format'

import { PanelWrapper } from '../ui/panel-wrapper'

const MODEL_LIMIT = 5

interface ModelUsagePanelProps {
  usage: QuotaDataItem[]
}

export function ModelUsagePanel(props: ModelUsagePanelProps) {
  const { t } = useTranslation()
  const models = useMemo(
    () => rankModelUsage(props.usage, MODEL_LIMIT),
    [props.usage]
  )

  return (
    <PanelWrapper
      className='h-full'
      title={
        <span className='flex items-center gap-2'>
          <IconBadge tone='chart-2' size='sm'>
            <Boxes />
          </IconBadge>
          {t('Top models')}
        </span>
      }
      description={t('Last 24 hours')}
      empty={models.length === 0}
    >
      <ul className='flex flex-col gap-5'>
        {models.map((item) => (
          <li key={item.model}>
            <Progress value={item.share} className='gap-x-3 gap-y-2'>
              <ProgressLabel className='min-w-0 flex-1 truncate'>
                {item.model}
              </ProgressLabel>
              <ProgressValue className='text-foreground'>
                {() => formatQuota(item.quota)}
              </ProgressValue>
            </Progress>
            <div className='text-muted-foreground mt-1.5 flex justify-between text-xs tabular-nums'>
              <span>
                {formatNumber(item.count)} {t('Requests')}
              </span>
              <span>{item.share.toFixed(1)}%</span>
            </div>
          </li>
        ))}
      </ul>
    </PanelWrapper>
  )
}
