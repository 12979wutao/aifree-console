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
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useSidebar } from '@/components/ui/sidebar'
import { useIsSidebarModuleVisible } from '@/hooks/use-sidebar-config'
import { formatQuota } from '@/lib/format'
import { useAuthStore } from '@/stores/auth-store'

/** 侧边栏底部的余额卡，在任何页面都能看到余额并去充值。 */
export function SidebarBalanceCard() {
  const { t } = useTranslation()
  const { setOpenMobile } = useSidebar()
  const quota = useAuthStore((state) => state.auth.user?.quota)
  const walletVisible = useIsSidebarModuleVisible('/wallet')

  if (!walletVisible) return null

  return (
    <div className='aifree-hero flex items-center gap-2 rounded-xl border p-3'>
      <div className='min-w-0 flex-1'>
        <div className='text-muted-foreground truncate text-xs'>
          {t('Credit remaining')}
        </div>
        <div className='mt-0.5 truncate text-base font-semibold tabular-nums'>
          {formatQuota(Number(quota ?? 0))}
        </div>
      </div>
      <Button
        size='sm'
        render={<Link to='/wallet' onClick={() => setOpenMobile(false)} />}
      >
        <Plus data-icon='inline-start' />
        {t('Recharge')}
      </Button>
    </div>
  )
}
