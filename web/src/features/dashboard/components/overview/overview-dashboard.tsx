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
import { lazy, Suspense, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import {
  CardStaggerContainer,
  CardStaggerItem,
} from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiKeys } from '@/features/keys/api'
import type { ApiKey } from '@/features/keys/types'
import { getUserModels } from '@/lib/api'
import { ROLE } from '@/lib/roles'
import { requireServerSuccess } from '@/lib/server-error-message'
import { useAuthStore } from '@/stores/auth-store'

import { useOverviewUsage } from '../../hooks/use-overview-usage'
import {
  useAnnouncements,
  useApiInfo,
  useDashboardContentVisibility,
  useFAQ,
} from '../../hooks/use-status-data'
import { AnnouncementsPanel } from './announcements-panel'
import { ApiInfoPanel } from './api-info-panel'
import { BalanceHero } from './balance-hero'
import { FAQPanel } from './faq-panel'
import { ModelUsagePanel } from './model-usage-panel'
import { PerformanceHealthPanel } from './performance-health-panel'
import { QuickConnectCard } from './quick-connect-card'
import { SetupGuide } from './setup-guide'
import { SummaryCards } from './summary-cards'
import { UptimePanel } from './uptime-panel'

const LazyUsageChart = lazy(() =>
  import('../models/consumption-distribution-chart').then((m) => ({
    default: m.ConsumptionDistributionChart,
  }))
)

const SETUP_GUIDE_VISIBILITY_STORAGE_KEY =
  'dashboard_overview_setup_guide_expanded'

function getSavedSetupGuideExpanded(): boolean | null {
  if (typeof window === 'undefined') return null
  const saved = window.localStorage.getItem(SETUP_GUIDE_VISIBILITY_STORAGE_KEY)
  if (saved === 'expanded') return true
  if (saved === 'collapsed') return false
  return null
}

function saveSetupGuideExpanded(expanded: boolean): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(
    SETUP_GUIDE_VISIBILITY_STORAGE_KEY,
    expanded ? 'expanded' : 'collapsed'
  )
}

function getPreferredKey(keys: ApiKey[]): ApiKey | null {
  return keys.find((item) => item.status === 1) ?? keys[0] ?? null
}

export function OverviewDashboard() {
  const { t } = useTranslation()
  const setupGuideId = useId()
  const setupGuideToggleRef = useRef<HTMLButtonElement>(null)
  const user = useAuthStore((state) => state.auth.user)
  const { items: apiInfoItems } = useApiInfo()
  const { items: announcements } = useAnnouncements()
  const { items: faqItems } = useFAQ()
  const { uptimeKuma: showUptimePanel } = useDashboardContentVisibility()
  const usage = useOverviewUsage()
  const [manualSetupGuideExpanded, setManualSetupGuideExpanded] = useState<
    boolean | null
  >(() => getSavedSetupGuideExpanded())

  const isAdmin = Boolean(user?.role && user.role >= ROLE.ADMIN)

  const apiKeysQuery = useQuery({
    queryKey: ['dashboard', 'overview', 'api-keys'],
    queryFn: async () => {
      const result = requireServerSuccess(await getApiKeys({ p: 1, size: 10 }))
      return result.success ? (result.data?.items ?? []) : []
    },
    staleTime: 60 * 1000,
  })

  const modelsQuery = useQuery({
    queryKey: ['dashboard', 'overview', 'user-models'],
    queryFn: async () => {
      const result = requireServerSuccess(await getUserModels())
      return result.success ? (result.data ?? []) : []
    },
    staleTime: 5 * 60 * 1000,
  })

  const preferredKey = useMemo(
    () => getPreferredKey(apiKeysQuery.data ?? []),
    [apiKeysQuery.data]
  )

  const hasKey = Boolean(preferredKey)
  const hasCredit =
    Number(user?.quota ?? 0) > 0 || Number(user?.used_quota ?? 0) > 0
  const hasRequest = Number(user?.request_count ?? 0) > 0
  const setupComplete = hasKey && hasCredit && hasRequest
  const setupStatusReady = apiKeysQuery.isFetched && Boolean(user)
  const setupGuideExpanded =
    manualSetupGuideExpanded ?? (setupStatusReady && !setupComplete)

  const handleSetupGuideToggle = () => {
    const nextExpanded = !setupGuideExpanded
    setManualSetupGuideExpanded(nextExpanded)
    saveSetupGuideExpanded(nextExpanded)
    if (!nextExpanded && setupComplete) {
      setupGuideToggleRef.current?.focus()
    }
  }

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Overview')}</SectionPageLayout.Title>
      <SectionPageLayout.Actions>
        {setupStatusReady && setupComplete && (
          <Button
            ref={setupGuideToggleRef}
            variant='ghost'
            size='sm'
            className='text-muted-foreground hover:text-foreground h-auto min-h-7 max-w-[60vw] whitespace-normal'
            aria-expanded={setupGuideExpanded}
            aria-controls={setupGuideId}
            onClick={handleSetupGuideToggle}
          >
            {t('Setup guide')}
          </Button>
        )}
      </SectionPageLayout.Actions>
      <SectionPageLayout.Content>
        <div className='mx-auto flex w-full max-w-[100rem] flex-col gap-4'>
          <SetupGuide
            id={setupGuideId}
            expanded={setupGuideExpanded}
            onToggle={handleSetupGuideToggle}
            isAdmin={isAdmin}
            hasKey={hasKey}
            hasCredit={hasCredit}
            hasRequest={hasRequest}
          />

          <CardStaggerContainer className='grid gap-4 @4xl/content:grid-cols-12'>
            <CardStaggerItem className='min-w-0 @4xl/content:col-span-7'>
              <BalanceHero
                usage={usage.data}
                loading={usage.loading}
                error={usage.error}
              />
            </CardStaggerItem>
            <CardStaggerItem className='min-w-0 @4xl/content:col-span-5'>
              <QuickConnectCard
                sourceUrl={apiInfoItems[0]?.url}
                apiKey={preferredKey}
                model={modelsQuery.data?.[0]}
              />
            </CardStaggerItem>
          </CardStaggerContainer>

          <SummaryCards
            usage={usage.data}
            start={usage.start}
            end={usage.end}
            loading={usage.loading}
            error={usage.error}
          />

          {usage.data.length > 0 && (
            <div className='grid gap-4 @4xl/content:grid-cols-12'>
              <div className='min-w-0 @4xl/content:col-span-8'>
                <Suspense
                  fallback={<Skeleton className='h-96 w-full rounded-2xl' />}
                >
                  <LazyUsageChart
                    data={usage.data}
                    timeGranularity='hour'
                    defaultChartType='bar'
                  />
                </Suspense>
              </div>
              <div className='min-w-0 @4xl/content:col-span-4'>
                <ModelUsagePanel usage={usage.data} />
              </div>
            </div>
          )}

          {isAdmin && <PerformanceHealthPanel />}

          {/* 没有内容的面板不占位，避免给客户看一排空卡片 */}
          <div className='grid gap-4 empty:hidden @4xl/content:grid-cols-2'>
            {announcements.length > 0 && <AnnouncementsPanel />}
            {apiInfoItems.length > 0 && <ApiInfoPanel />}
            {faqItems.length > 0 && <FAQPanel />}
            {showUptimePanel && <UptimePanel hideWhenEmpty />}
          </div>
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
