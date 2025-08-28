import { DateTime } from 'luxon'

function esc(text) {
  return String(text).replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')
}
function utcNow() {
  return DateTime.utc().toFormat("yyyyMMdd'T'HHmmss'Z'")
}
function toLocalICal(isoUtc, tz) {
  return DateTime.fromISO(isoUtc, { zone: 'utc' }).setZone(tz).toFormat("yyyyMMdd'T'HHmmss")
}

export function buildICS(events, tz, calName = 'Calendar') {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OpcionYo//FrontOnly//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(calName)}`,
    `X-WR-TIMEZONE:${tz}`,
  ]

  events
    .filter(e => e.state !== 'canceled')
    .forEach(e => {
      const dtStart = toLocalICal(e.start, tz)
      const dtEnd   = toLocalICal(e.end, tz)
      const uid = `${e.id}@opcionyo-front`
      const summary = `Cita con ${e.patientName}`

      lines.push('BEGIN:VEVENT')
      lines.push(`UID:${uid}`)
      lines.push(`DTSTAMP:${utcNow()}`)
      lines.push(`DTSTART;TZID=${tz}:${dtStart}`)
      lines.push(`DTEND;TZID=${tz}:${dtEnd}`)
      lines.push(`SUMMARY:${esc(summary)}`)
      lines.push('END:VEVENT')
    })

  lines.push('END:VCALENDAR')
  return lines.join('\r\n') + '\r\n'
}

export function downloadICS(filename, icsText) {
  const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
