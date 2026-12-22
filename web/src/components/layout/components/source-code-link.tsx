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
import { ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

const SOURCE_CODE_URL = 'https://github.com/12979wutao/aifree-console'

/** AGPL-3.0 第 13 条：向所有在线使用者提供修改版源码的入口。 */
export function SourceCodeLink(props: { className?: string }) {
  const { t } = useTranslation()

  return (
    <a
      href={SOURCE_CODE_URL}
      target='_blank'
      rel='noopener noreferrer'
      className={cn(
        'text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline',
        props.className
      )}
    >
      {t('Source code (AGPL-3.0)')}
      <ExternalLink className='size-3' aria-hidden='true' />
    </a>
  )
}
