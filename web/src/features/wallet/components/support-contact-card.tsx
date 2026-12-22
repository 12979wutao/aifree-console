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
import { QRCodeSVG } from 'qrcode.react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { IconWeChat, IconWhatsapp } from '@/assets/brand-icons'
import { CopyButton } from '@/components/copy-button'
import { buttonVariants } from '@/components/ui/button'

import { SUPPORT_CONTACTS } from '../constants'

interface ContactChannelProps {
  icon: ReactNode
  name: string
  account: string
  qrValue: string
  qrLabel: string
  action: ReactNode
}

function ContactChannel(props: ContactChannelProps) {
  return (
    <li className='bg-muted/30 flex min-w-0 items-center gap-3 rounded-lg border p-3'>
      {/* Scanners need a light quiet zone, so the plate stays white in dark mode. */}
      <div className='shrink-0 rounded-md bg-white p-2'>
        <QRCodeSVG
          value={props.qrValue}
          size={104}
          role='img'
          aria-label={props.qrLabel}
        />
      </div>
      <div className='flex min-w-0 flex-1 flex-col items-start gap-1'>
        <span className='flex items-center gap-1.5 text-sm font-medium'>
          {props.icon}
          {props.name}
        </span>
        <span className='text-muted-foreground max-w-full font-mono text-xs break-words'>
          {props.account}
        </span>
        <div className='mt-1.5'>{props.action}</div>
      </div>
    </li>
  )
}

export function SupportContactCard() {
  const { t } = useTranslation()
  const { wechat, whatsapp } = SUPPORT_CONTACTS

  return (
    <section
      aria-labelledby='wallet-support-contact'
      className='@container space-y-2.5 pt-1'
    >
      <div className='space-y-0.5'>
        <h3 id='wallet-support-contact' className='text-sm font-medium'>
          {t('Get a redemption code')}
        </h3>
        <p className='text-muted-foreground text-xs'>
          {t(
            'Scan a QR code to message us. We will send you a code to redeem here.'
          )}
        </p>
      </div>
      <ul className='grid gap-2 @lg:grid-cols-2'>
        <ContactChannel
          icon={<IconWeChat className='size-4' aria-hidden='true' />}
          name={t('WeChat')}
          account={wechat.id}
          qrValue={wechat.qrValue}
          qrLabel={t('WeChat QR code')}
          action={
            <CopyButton
              value={wechat.id}
              variant='outline'
              size='sm'
              aria-label={t('Copy WeChat ID')}
            >
              {t('Copy ID')}
            </CopyButton>
          }
        />
        <ContactChannel
          icon={<IconWhatsapp className='size-4' aria-hidden='true' />}
          name='WhatsApp'
          account={whatsapp.phone}
          qrValue={whatsapp.url}
          qrLabel={t('WhatsApp QR code')}
          action={
            <a
              href={whatsapp.url}
              target='_blank'
              rel='noopener noreferrer'
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              {t('Open chat')}
              <ExternalLink aria-hidden='true' />
            </a>
          }
        />
      </ul>
    </section>
  )
}
