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
const COMPLETIONS_PATH = '/chat/completions'

/** 把站点配置的地址统一成以 /v1 结尾的接口地址。 */
export function getApiBaseUrl(
  sourceUrl: string | undefined,
  origin: string
): string {
  const trimmed = (sourceUrl?.trim() || origin).replace(/\/+$/, '')
  if (trimmed.endsWith(`/v1${COMPLETIONS_PATH}`)) {
    return trimmed.slice(0, -COMPLETIONS_PATH.length)
  }
  return trimmed.endsWith('/v1') ? trimmed : `${trimmed}/v1`
}

export function formatDisplayKey(key?: string): string {
  if (!key) return 'sk-...'
  const full = `sk-${key}`
  if (full.length <= 14) return full
  return `${full.slice(0, 7)}...${full.slice(-4)}`
}

export function buildCurlCommand(args: {
  baseUrl: string
  apiKey: string
  model: string
}): string {
  return [
    `curl ${args.baseUrl}${COMPLETIONS_PATH} \\`,
    '  -H "Content-Type: application/json" \\',
    `  -H "Authorization: Bearer ${args.apiKey}" \\`,
    `  -d '{"model":"${args.model}","messages":[{"role":"user","content":"Say hello in one sentence."}]}'`,
  ].join('\n')
}
