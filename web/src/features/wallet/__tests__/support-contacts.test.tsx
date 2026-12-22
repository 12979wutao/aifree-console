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
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RechargeFormCard } from '../components/recharge-form-card'
import { SupportContactCard } from '../components/support-contact-card'
import type { TopupInfo } from '../types'

function renderRechargeForm(topupInfo: Partial<TopupInfo>) {
  render(
    <RechargeFormCard
      topupInfo={topupInfo as TopupInfo}
      presetAmounts={[]}
      selectedPreset={null}
      onSelectPreset={vi.fn()}
      topupAmount={0}
      onTopupAmountChange={vi.fn()}
      paymentAmount={0}
      calculating={false}
      onPaymentMethodSelect={vi.fn()}
      paymentLoading={null}
      redemptionCode=''
      onRedemptionCodeChange={vi.fn()}
      onRedeem={vi.fn()}
      redeeming={false}
    />
  )
}

afterEach(cleanup)

describe('wallet support contacts', () => {
  it('shows both QR codes next to the redemption code field', () => {
    renderRechargeForm({ enable_redemption: true })

    expect(screen.getByLabelText('Have a Code?')).toBeVisible()
    const contacts = screen.getByRole('region', {
      name: 'Get a redemption code',
    })
    expect(
      within(contacts).getByRole('img', { name: 'WeChat QR code' })
    ).toBeVisible()
    expect(
      within(contacts).getByRole('img', { name: 'WhatsApp QR code' })
    ).toBeVisible()
  })

  it('hides the contacts when redemption codes are disabled', () => {
    renderRechargeForm({ enable_redemption: false })

    expect(
      screen.queryByRole('region', { name: 'Get a redemption code' })
    ).not.toBeInTheDocument()
  })

  it('links WhatsApp for customers already on their phone', () => {
    render(<SupportContactCard />)

    const link = screen.getByRole('link', { name: 'Open chat' })
    expect(link).toHaveAttribute('href', 'https://wa.me/447885755634?s=p')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('copies the WeChat ID', async () => {
    const user = userEvent.setup()
    render(<SupportContactCard />)

    await user.click(screen.getByRole('button', { name: 'Copy WeChat ID' }))

    expect(await navigator.clipboard.readText()).toBe('ifree0608')
  })
})
