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
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { formatQuota } from '@/lib/format'

import { AffiliateRewardsCard } from '../components/affiliate-rewards-card'
import { WalletStatsCard } from '../components/wallet-stats-card'
import type { UserWalletData } from '../types'

const user = {
  quota: 5_000_000,
  used_quota: 1_000_000,
  request_count: 1234,
  aff_quota: 500_000,
  aff_history_quota: 2_000_000,
  aff_count: 3,
} as UserWalletData

afterEach(cleanup)

describe('wallet cards', () => {
  it('shows balance, usage and grouped request count', () => {
    render(<WalletStatsCard user={user} />)

    expect(screen.getByText(formatQuota(user.quota))).toBeVisible()
    expect(screen.getByText(formatQuota(user.used_quota))).toBeVisible()
    expect(screen.getByText('1,234')).toBeVisible()
  })

  it('hides figures while loading', () => {
    render(<WalletStatsCard user={user} loading />)

    expect(
      screen.getByRole('heading', { name: 'Current Balance' })
    ).toBeVisible()
    expect(screen.queryByText('1,234')).not.toBeInTheDocument()
  })

  it('lets users transfer available referral rewards', async () => {
    const onTransfer = vi.fn()
    render(
      <AffiliateRewardsCard
        user={user}
        affiliateLink='link'
        onTransfer={onTransfer}
      />
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Transfer to Balance' })
    )

    expect(onTransfer).toHaveBeenCalledOnce()
  })

  it('blocks the transfer until compliance is confirmed', () => {
    render(
      <AffiliateRewardsCard
        user={user}
        affiliateLink='link'
        onTransfer={vi.fn()}
        complianceConfirmed={false}
      />
    )

    expect(
      screen.getByRole('button', { name: 'Transfer to Balance' })
    ).toBeDisabled()
  })

  it('omits the transfer action when there are no rewards', () => {
    render(
      <AffiliateRewardsCard
        user={{ ...user, aff_quota: 0 }}
        affiliateLink='link'
        onTransfer={vi.fn()}
      />
    )

    expect(
      screen.queryByRole('button', { name: 'Transfer to Balance' })
    ).not.toBeInTheDocument()
  })
})
