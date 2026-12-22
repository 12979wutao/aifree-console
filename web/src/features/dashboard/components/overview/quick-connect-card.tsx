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
import { Copy, TerminalSquare } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { IconBadge } from '@/components/ui/icon-badge'
import {
  buildCurlCommand,
  formatDisplayKey,
  getApiBaseUrl,
} from '@/features/dashboard/lib/request-example'
import { fetchTokenKey } from '@/features/keys/api'
import type { ApiKey } from '@/features/keys/types'
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard'
import { handleServerError } from '@/lib/handle-server-error'

interface QuickConnectCardProps {
  sourceUrl?: string
  apiKey: ApiKey | null
  model?: string
}

/**
 * 接口地址、密钥和可直接运行的 curl。
 * 列表接口只返回打码密钥，复制时才单独取完整密钥，所以密钥相关的复制
 * 不能用只接受固定文本的 CopyButton。
 */
export function QuickConnectCard(props: QuickConnectCardProps) {
  const { t } = useTranslation()
  const [copying, setCopying] = useState(false)
  const { copyToClipboard } = useCopyToClipboard({ notify: false })
  const baseUrl = getApiBaseUrl(props.sourceUrl, window.location.origin)
  const model = props.model ?? 'gpt-4o-mini'
  const previewLines = buildCurlCommand({
    baseUrl,
    apiKey: formatDisplayKey(props.apiKey?.key),
    model,
  }).split('\n')

  const copyWithKey = async (build: (key: string) => string) => {
    if (!props.apiKey || copying) return

    setCopying(true)
    try {
      const result = await fetchTokenKey(props.apiKey.id)
      const key = result.success ? result.data?.key : undefined
      if (!key) {
        handleServerError(result, t('Failed to copy to clipboard'))
        return
      }
      if (await copyToClipboard(build(`sk-${key}`))) {
        toast.success(t('Copied to clipboard'))
      } else {
        toast.error(t('Failed to copy to clipboard'))
      }
    } catch (error) {
      handleServerError(error, t('Failed to copy to clipboard'))
    } finally {
      setCopying(false)
    }
  }

  return (
    <section className='bg-card flex h-full flex-col gap-4 rounded-2xl border p-5 sm:p-6'>
      <div className='flex items-center justify-between gap-3'>
        <h3 className='flex min-w-0 items-center gap-2 text-base font-medium'>
          <IconBadge tone='chart-2' size='sm'>
            <TerminalSquare />
          </IconBadge>
          <span className='truncate'>{t('Quick connect')}</span>
        </h3>
        {props.apiKey ? (
          <Button
            variant='outline'
            size='sm'
            disabled={copying}
            onClick={() =>
              copyWithKey((apiKey) =>
                buildCurlCommand({ baseUrl, apiKey, model })
              )
            }
            aria-label={t('Copy ready-to-run curl')}
          >
            <Copy data-icon='inline-start' />
            curl
          </Button>
        ) : null}
      </div>

      <dl className='divide-y rounded-xl border text-sm'>
        <div className='flex items-center gap-3 py-1.5 pr-1.5 pl-3.5'>
          <dt className='text-muted-foreground w-16 shrink-0 text-xs'>
            {t('Base URL')}
          </dt>
          <dd className='min-w-0 flex-1 truncate font-mono text-xs'>
            {baseUrl}
          </dd>
          <CopyButton
            value={baseUrl}
            aria-label={`${t('Copy')} ${t('Base URL')}`}
          />
        </div>
        <div className='flex items-center gap-3 py-1.5 pr-1.5 pl-3.5'>
          <dt className='text-muted-foreground w-16 shrink-0 text-xs'>
            {t('API Key')}
          </dt>
          <dd className='min-w-0 flex-1 truncate font-mono text-xs'>
            {props.apiKey
              ? formatDisplayKey(props.apiKey.key)
              : t('No API key yet')}
          </dd>
          {props.apiKey ? (
            <Button
              variant='ghost'
              size='icon'
              disabled={copying}
              onClick={() => copyWithKey((key) => key)}
              aria-label={`${t('Copy')} ${t('API Key')}`}
            >
              <Copy />
            </Button>
          ) : (
            <Button variant='ghost' size='sm' render={<Link to='/keys' />}>
              {t('Create API Key')}
            </Button>
          )}
        </div>
      </dl>

      <pre className='bg-muted/50 flex flex-1 flex-col justify-center gap-1 overflow-hidden rounded-xl p-3.5 font-mono text-xs leading-relaxed'>
        {previewLines.map((line) => (
          <code
            key={line}
            className='text-muted-foreground truncate'
            title={line}
          >
            {line}
          </code>
        ))}
      </pre>
    </section>
  )
}
