import { useRef, useState } from 'react'
import { adminFetch } from '../auth'
import { APPOINTMENT_STATUS_LABELS } from '../constants'
import type { AppointmentStatus } from '../constants'
import { Button } from './shared'

interface ArchivePreview {
  name: string
  maskedPhone: string
  schedule: { id: string; date: string; time: string; status: AppointmentStatus }[]
  revision: string
}

interface ArchiveResult {
  archived: boolean
  cancelledCount: number
  calendarPending: number
}

interface Props {
  phone: string
  archived: boolean
  pendingCalendarEvents: number
  onChange: () => void
}

const archivePath = '/api/appointments/client-archive'
const mutationFailed = 'לא התקבל אישור מהשרת. בדקי את הרשימה העדכנית לפני ניסיון נוסף.'

function postArchive(path: string, body: { phone: string; revision?: string }) {
  return adminFetch(archivePath + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export default function ClientArchiveAction({ phone, archived, pendingCalendarEvents, onChange }: Props) {
  const [preview, setPreview] = useState<ArchivePreview | null>(null)
  const [result, setResult] = useState<ArchiveResult | null>(null)
  const [calendarResult, setCalendarResult] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const pendingCalendar = Math.max(calendarResult ?? result?.calendarPending ?? 0, pendingCalendarEvents)

  async function run(work: () => Promise<void>, failureMessage: string, refresh = false) {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      await work()
    } catch {
      setError(failureMessage)
    } finally {
      if (refresh) {
        setPreview(null)
        onChange()
      }
      setBusy(false)
      inFlight.current = false
    }
  }

  function loadPreview() {
    return run(async () => {
      const response = await postArchive('/preview', { phone })
      if (!response.ok) throw new Error()
      setResult(null)
      setPreview(await response.json() as ArchivePreview)
    }, 'לא ניתן להציג את רשימת התורים כרגע. נסי שוב.')
  }

  function confirmArchive() {
    if (!preview) return
    const { revision } = preview
    return run(async () => {
      const response = await postArchive('', { phone, revision })
      if (response.status === 409) {
        setError('רשימת התורים השתנתה. הציגי את הרשימה העדכנית לפני אישור מחדש.')
        return
      }
      if (!response.ok) throw new Error()
      setResult(await response.json() as ArchiveResult)
      setCalendarResult(null)
    }, mutationFailed, true)
  }

  function retryCalendar() {
    return run(async () => {
      const response = await postArchive('/retry-calendar', { phone })
      if (!response.ok) throw new Error()
      const { calendarPending } = await response.json() as Pick<ArchiveResult, 'calendarPending'>
      setCalendarResult(calendarPending)
    }, mutationFailed, true)
  }

  if (archived && !pendingCalendar && !result && calendarResult === null && !error) return null

  return (
    <section className="mb-6 space-y-3 border-b border-[#E0D9C8] pb-4" aria-label="ארכיון מטופלים">
      {preview ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">אישור ביטול והעברה לארכיון</p>
          <p className="text-sm">{preview.name} · <bdi dir="ltr">{preview.maskedPhone}</bdi></p>
          {preview.schedule.length ? (
            <ul className="space-y-1 text-sm">
              {preview.schedule.map(appointment => (
                <li key={appointment.id}>
                  {new Date(appointment.date + 'T00:00:00').toLocaleDateString('he-IL')} · {appointment.time} · {APPOINTMENT_STATUS_LABELS[appointment.status]}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm">אין תורים עתידיים לביטול.</p>}
          <p className="text-sm">התורים ברשימה יבוטלו ללא הודעה, והיסטוריית הביקורים תישמר בארכיון.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" disabled={busy} onClick={() => void confirmArchive()}>אשרי העברה לארכיון</Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => setPreview(null)}>חזרה</Button>
          </div>
        </div>
      ) : !archived && !result?.archived && (
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => void loadPreview()}>
          בטלי תורים והעבירי לארכיון ללא הודעה
        </Button>
      )}
      {busy && <p role="status" className="text-sm">הפעולה מתבצעת…</p>}
      {error && <p role="alert" className="text-sm text-[#8B2A15]">{error}</p>}
      {result && (
        <p role="status" className="text-sm">
          מספר התורים שבוטלו ללא הודעה: {result.cancelledCount}.{' '}
          {result.archived ? 'המטופל הועבר לארכיון.' : 'רשימת התורים השתנתה במהלך הביטול. בדקי אותה שוב להשלמת ההעברה.'}
        </p>
      )}
      {pendingCalendar > 0 && (
        <div className="space-y-2">
          <p role="status" className="text-sm text-[#8B2A15]">מספר האירועים שעדיין ממתינים להסרה מיומן הקליניקה: {pendingCalendar}.</p>
          <Button variant="ghost" size="sm" disabled={busy || Boolean(preview)} onClick={() => void retryCalendar()}>
            נסי שוב להסיר מהיומן
          </Button>
        </div>
      )}
      {calendarResult === 0 && pendingCalendar === 0 && <p role="status" className="text-sm">הסנכרון עם היומן הושלם.</p>}
    </section>
  )
}
