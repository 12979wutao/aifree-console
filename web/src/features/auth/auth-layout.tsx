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
import { useTranslation } from 'react-i18next'

import { SourceCodeLink } from '@/components/layout/components/source-code-link'
import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'

type AuthLayoutProps = {
  children: React.ReactNode
}

const AUTH_HIGHLIGHTS = [
  'One OpenAI-compatible API for Claude, GPT and Gemini',
  'Automatic failover across multiple upstream channels',
  'Per-key quotas, expiry and model limits',
  'Pay as you go with detailed usage logs',
] as const

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()

  return (
    <div className='bg-background relative grid min-h-svh max-w-none overflow-hidden lg:grid-cols-[1.05fr_1fr]'>
      {/* 背景光晕与网格（装饰） */}
      <div aria-hidden='true' className='pointer-events-none absolute inset-0'>
        <div className='absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,oklch(0.62_0.2_285/0.45),transparent_65%)] blur-3xl' />
        <div className='absolute -top-24 left-[38%] h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,oklch(0.8_0.13_210/0.28),transparent_65%)] blur-3xl' />
        <div className='absolute inset-0 bg-[linear-gradient(oklch(1_0_0/5%)_1px,transparent_1px),linear-gradient(90deg,oklch(1_0_0/5%)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_20%,#000_30%,transparent_75%)] bg-[size:56px_56px] opacity-0 dark:opacity-100' />
      </div>

      <Link
        to='/'
        className='absolute top-4 left-4 z-10 flex items-center gap-2 transition-opacity hover:opacity-80 sm:top-8 sm:left-8'
      >
        <div className='relative h-8 w-8'>
          {loading ? (
            <Skeleton className='absolute inset-0 rounded-full' />
          ) : (
            <img
              src={logo}
              alt={t('Logo')}
              className='h-8 w-8 rounded-lg object-cover'
            />
          )}
        </div>
        {loading ? (
          <Skeleton className='h-6 w-24' />
        ) : (
          <h1 className='text-xl font-semibold tracking-tight'>{systemName}</h1>
        )}
      </Link>

      <aside className='relative hidden flex-col justify-center px-12 lg:flex xl:px-20'>
        <p className='text-primary font-mono text-xs font-semibold tracking-[0.18em] uppercase'>
          {t('OpenAI-compatible')}
        </p>
        <p className='mt-5 max-w-xl text-4xl leading-[1.1] font-bold tracking-tight text-balance xl:text-5xl'>
          <span className='bg-[linear-gradient(100deg,var(--foreground),oklch(0.5_0.2_285)_45%,oklch(0.52_0.11_230))] bg-clip-text text-transparent dark:bg-[linear-gradient(100deg,var(--foreground),oklch(0.82_0.1_285)_45%,oklch(0.82_0.13_210))]'>
            {t('One key for every frontier model')}
          </span>
        </p>
        <ul className='text-muted-foreground mt-10 grid max-w-md gap-4 text-[15px]'>
          {AUTH_HIGHLIGHTS.map((item) => (
            <li key={item} className='flex items-start gap-3'>
              <span
                aria-hidden='true'
                className='mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[oklch(0.8_0.15_160)] shadow-[0_0_10px_oklch(0.8_0.15_160)]'
              />
              {t(item)}
            </li>
          ))}
        </ul>
      </aside>

      <div className='relative flex items-center px-4 pt-20 pb-8 sm:px-8 lg:pt-8'>
        <div className='bg-card/70 supports-[backdrop-filter]:bg-card/55 mx-auto flex w-full flex-col justify-center space-y-2 rounded-2xl border p-6 shadow-[0_30px_80px_-40px_oklch(0.45_0.15_285/0.35)] backdrop-blur-xl sm:w-[460px] sm:p-8 dark:shadow-[0_40px_120px_-40px_oklch(0_0_0/0.7)]'>
          {children}
        </div>
        <SourceCodeLink className='absolute right-0 bottom-4 left-0 justify-center' />
      </div>
    </div>
  )
}
