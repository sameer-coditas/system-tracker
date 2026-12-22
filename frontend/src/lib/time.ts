// Time display helper (T-ADM-022, FR-DOC-05): stored times are UTC; show them in the viewer's zone with the zone label.
const LOCALES = ['en-US', 'en-IN', 'en-GB', 'en-AU']
const OFFSET_ONLY = /^(GMT|UTC)[+-]/

function zoneLabel(date: Date, timeZone: string): string {
  let fallback = ''
  for (const locale of LOCALES) {
    const part = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: 'short' })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value
    if (!part) continue
    if (!fallback) fallback = part
    if (!OFFSET_ONLY.test(part)) return part
  }
  return fallback
}

function parts(date: Date, timeZone: string) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: Intl.DateTimeFormatPartTypes) => p.find((x) => x.type === t)?.value ?? ''
  return { day: get('day'), month: get('month'), year: get('year'), hour: get('hour'), minute: get('minute') }
}

/** "14:44 IST" */
export function formatTime(utc: string | Date, timeZone: string): string {
  const date = typeof utc === 'string' ? new Date(utc) : utc
  const { hour, minute } = parts(date, timeZone)
  return `${hour}:${minute} ${zoneLabel(date, timeZone)}`
}

/** "22 Dec 2026, 14:44 IST" */
export function formatDateTime(utc: string | Date, timeZone: string): string {
  const date = typeof utc === 'string' ? new Date(utc) : utc
  const { day, month, year, hour, minute } = parts(date, timeZone)
  return `${day} ${month} ${year}, ${hour}:${minute} ${zoneLabel(date, timeZone)}`
}

/** All IANA zones the browser knows, for the time zone picker. */
export function timeZones(): string[] {
  const list = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
  return list.includes('UTC') ? list : ['UTC', ...list]
}
