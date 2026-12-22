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
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Circle,
  CreditCard,
  FileText,
  KeyRound,
  ListChecks,
  RadioTower,
  TerminalSquare,
  type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import {
  CardStaggerContainer,
  CardStaggerItem,
} from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type DashboardActionPath =
  | '/keys'
  | '/wallet'
  | '/playground'
  | '/channels'
  | '/usage-logs'
  | '/pricing'

interface StartStep {
  title: string
  description: string
  to: DashboardActionPath
  icon: LucideIcon
  completed: boolean
}

interface QuickAction {
  title: string
  to: DashboardActionPath
  icon: LucideIcon
  adminOnly?: boolean
}

interface SetupGuideProps {
  id: string
  expanded: boolean
  onToggle: () => void
  isAdmin: boolean
  hasKey: boolean
  hasCredit: boolean
  hasRequest: boolean
}

function StartStepItem(props: { step: StartStep; index: number }) {
  const Icon = props.step.icon
  const StatusIcon = props.step.completed ? Check : Circle

  return (
    <li>
      <Link
        to={props.step.to}
        className='bg-background/50 hover:bg-muted/60 focus-visible:ring-ring group flex h-full flex-col gap-4 rounded-xl border p-4 transition-colors outline-none focus-visible:ring-2'
      >
        <span className='flex items-center justify-between'>
          <Icon className='text-primary size-5' aria-hidden='true' />
          <StatusIcon
            className={cn(
              'size-4',
              props.step.completed ? 'text-success' : 'text-muted-foreground'
            )}
            aria-hidden='true'
          />
        </span>
        <span className='flex flex-col gap-1'>
          <span className='text-sm font-medium'>
            {props.index + 1}. {props.step.title}
          </span>
          <span className='text-muted-foreground text-xs leading-relaxed'>
            {props.step.description}
          </span>
        </span>
        <ArrowRight
          className='text-muted-foreground mt-auto size-4 transition-transform group-hover:translate-x-0.5'
          aria-hidden='true'
        />
      </Link>
    </li>
  )
}

function QuickActionLink(props: { action: QuickAction }) {
  const Icon = props.action.icon

  return (
    <Button variant='outline' size='sm' render={<Link to={props.action.to} />}>
      <Icon data-icon='inline-start' />
      {props.action.title}
    </Button>
  )
}

export function SetupGuide(props: SetupGuideProps) {
  const { t } = useTranslation()

  const startSteps = useMemo<StartStep[]>(
    () => [
      {
        title: t('Create API Key'),
        description: t('Create a key for your app or service'),
        to: '/keys',
        icon: KeyRound,
        completed: props.hasKey,
      },
      {
        title: t('Add credits'),
        description: t('Keep enough balance before production traffic'),
        to: '/wallet',
        icon: CreditCard,
        completed: props.hasCredit,
      },
      {
        title: t('Send a request'),
        description: t('Verify routing with Playground or your client'),
        to: '/playground',
        icon: TerminalSquare,
        completed: props.hasRequest,
      },
    ],
    [props.hasKey, props.hasCredit, props.hasRequest, t]
  )

  const quickActions = useMemo<QuickAction[]>(
    () => [
      {
        title: t('API Keys'),
        to: '/keys',
        icon: KeyRound,
      },
      {
        title: t('Channels'),
        to: '/channels',
        icon: RadioTower,
        adminOnly: true,
      },
      {
        title: t('Usage Logs'),
        to: '/usage-logs',
        icon: FileText,
      },
      {
        title: t('Pricing'),
        to: '/pricing',
        icon: BookOpen,
      },
    ],
    [t]
  )

  const visibleQuickActions = useMemo(
    () => quickActions.filter((action) => !action.adminOnly || props.isAdmin),
    [props.isAdmin, quickActions]
  )

  const completedCount = startSteps.filter((step) => step.completed).length
  const complete = completedCount === startSteps.length

  return (
    <>
      <div id={props.id} hidden={!props.expanded}>
        {props.expanded && (
          <CardStaggerContainer>
            <CardStaggerItem className='aifree-hero rounded-2xl border p-5 sm:p-7'>
              <div className='flex flex-wrap items-start justify-between gap-3'>
                <div className='flex max-w-2xl flex-col gap-1'>
                  <h3 className='text-xl font-semibold tracking-tight sm:text-2xl'>
                    {t('Build on your API gateway in minutes')}
                  </h3>
                  <p className='text-muted-foreground text-sm leading-relaxed'>
                    {t(
                      'A focused home for keys, balance, routing, and service health.'
                    )}
                  </p>
                </div>
                <Button
                  variant='ghost'
                  size='sm'
                  aria-expanded={props.expanded}
                  aria-controls={props.id}
                  onClick={props.onToggle}
                >
                  <ChevronUp data-icon='inline-start' />
                  {t('Hide setup guide')}
                </Button>
              </div>

              <ol className='mt-6 grid gap-3 @4xl/content:grid-cols-3'>
                {startSteps.map((step, index) => (
                  <StartStepItem key={step.title} step={step} index={index} />
                ))}
              </ol>

              <div className='mt-5 flex flex-wrap gap-2'>
                {visibleQuickActions.map((action) => (
                  <QuickActionLink key={action.title} action={action} />
                ))}
              </div>
            </CardStaggerItem>
          </CardStaggerContainer>
        )}
      </div>
      {!props.expanded && !complete && (
        <CardStaggerContainer>
          <CardStaggerItem className='bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 sm:px-5'>
            <div className='flex min-w-0 items-center gap-3'>
              <ListChecks
                className='text-primary size-5 shrink-0'
                aria-hidden='true'
              />
              <div className='min-w-0'>
                <div className='flex flex-wrap items-center gap-2'>
                  <h3 className='text-sm font-semibold'>{t('Setup guide')}</h3>
                  <span className='text-muted-foreground rounded-md border px-2 py-0.5 text-xs'>
                    {t('Setup progress: {{completed}}/{{total}}', {
                      completed: completedCount,
                      total: startSteps.length,
                    })}
                  </span>
                </div>
                <p className='text-muted-foreground text-xs'>
                  {t('Setup guide is collapsed. Expand it anytime.')}
                </p>
              </div>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              {visibleQuickActions.map((action) => (
                <QuickActionLink key={action.title} action={action} />
              ))}
              <Button
                variant='outline'
                size='sm'
                aria-expanded={props.expanded}
                aria-controls={props.id}
                onClick={props.onToggle}
              >
                <ChevronDown data-icon='inline-start' />
                {t('Show setup guide')}
              </Button>
            </div>
          </CardStaggerItem>
        </CardStaggerContainer>
      )}
    </>
  )
}
