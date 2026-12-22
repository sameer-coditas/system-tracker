import { describe, expect, it } from 'vitest'
import { formatDateTime, formatTime } from '@/lib/time'

describe('time display helper (T-ADM-022)', () => {
  it("TC-ADM-030 — times shown in the user's own time zone", () => {
    const stored = '2026-12-22T09:14:00Z'
    expect(formatTime(stored, 'Asia/Kolkata')).toBe('14:44 IST')
    expect(formatTime(stored, 'Europe/London')).toBe('09:14 GMT')
    expect(formatDateTime(stored, 'Asia/Kolkata')).toBe('22 Dec 2026, 14:44 IST')
    // The stored value is not changed by formatting.
    expect(stored).toBe('2026-12-22T09:14:00Z')
    // Zones without a named abbreviation still show an offset label.
    expect(formatTime(stored, 'Asia/Tokyo')).toBe('18:14 GMT+9')
  })
})
