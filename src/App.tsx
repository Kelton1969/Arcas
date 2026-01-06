import { useEffect, useRef, useState } from 'react'
import logo from './assets/logo.png'
import './App.css'

type Routine = {
  id: string
  title: string
  date: string // yyyy-mm-dd
  time?: string
  endTime?: string
  color?: string
  repeat?: string
  notes?: string
}

function formatDateKey(d: Date) {
  return d.toISOString().slice(0, 10)
}

function loadRoutines(): Routine[] {
  try {
    const raw = localStorage.getItem('arcas:routines')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveRoutines(list: Routine[]) {
  localStorage.setItem('arcas:routines', JSON.stringify(list))
}

function App() {
  const [overlayOpen, setOverlayOpen] = useState(false)
    const overlayRef = useRef<HTMLDivElement | null>(null)
  const [now, setNow] = useState(() => new Date())

  const [routines, setRoutines] = useState<Routine[]>(() => loadRoutines())
  const [selectedDate, setSelectedDate] = useState<string>(formatDateKey(new Date()))

  // mascot shake control
  

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])

  

  function openAddRoutine() {
    setOverlayOpen(true)
    document.documentElement.style.overflow = 'hidden'
  }

  function closeOverlay() {
    setOverlayOpen(false)
    document.documentElement.style.overflow = ''
  }

  const day = now.getDate()
  const monthName = now.toLocaleString(undefined, { month: 'long' })

  // form state
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(selectedDate)
  const [time, setTime] = useState('')
  const [notes, setNotes] = useState('')
    const [color, setColor] = useState('#6b52d8')
    const [endTime, setEndTime] = useState('')
    const [repeat, setRepeat] = useState('none')

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    if (!title.trim() || !date) return
    const item: Routine = { id: String(Date.now()), title: title.trim(), date, time, notes, color, repeat, endTime }
    const next = [item, ...routines]
    setRoutines(next)
    saveRoutines(next)
    // reset
    setTitle('')
    setDate(selectedDate)
    setTime('')
    setNotes('')
    closeOverlay()
  }

  // Calendar helpers
  const viewDate = new Date(selectedDate)

  function changeMonth(delta: number) {
    const d = new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1)
    setSelectedDate(formatDateKey(d))
  }

  function buildMonthMatrix(year: number, month: number) {
    const first = new Date(year, month, 1)
    const startDay = first.getDay()
    const days = new Date(year, month + 1, 0).getDate()
    const prevDays = new Date(year, month, 0).getDate()
    const rows: Array<number | null>[] = []
    let cur = 1
    for (let r = 0; r < 6; r++) {
      const row: Array<number | null> = []
      for (let c = 0; c < 7; c++) {
        const idx = r * 7 + c
        const dayNum = idx - startDay + 1
        if (dayNum <= 0) row.push(prevDays + dayNum)
        else if (dayNum > days) row.push(null)
        else row.push(dayNum)
      }
      rows.push(row)
    }
    return rows
  }

  const calYear = viewDate.getFullYear()
  const calMonth = viewDate.getMonth()
  const matrix = buildMonthMatrix(calYear, calMonth)

  const routinesForSelected = routines.filter(r => r.date === selectedDate)

  return (
    <div id="root">
      <main className="home">
        <header className="hero">
          <div className="logo-wrap">
            <div className={`mascot-box`}>
              <img src={logo} alt="Arcas logo" className="brand-logo" />
            </div>
          </div>
          <h1 className="title">Arcas — Gerencie suas atividades com foco</h1>
          <p className="subtitle">Profissional, discreto e poderoso.</p>
        </header>

        <section className="actions">
          <button className="btn add" onClick={openAddRoutine} aria-haspopup="dialog">
            <span className="btn-text">Adicionar rotina</span>
          </button>

          <div className="mini-calendar">
            <div className="cal-top">
              <button onClick={() => changeMonth(-1)} aria-label="Mês anterior">‹</button>
              <div className="cal-header">{viewDate.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</div>
              <button onClick={() => changeMonth(1)} aria-label="Próximo mês">›</button>
            </div>
            <div className="cal-grid">
              {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d => (
                <div key={d} className="cal-weekday">{d}</div>
              ))}
              {matrix.map((row, ri) => row.map((d, ci) => {
                const key = `${ri}-${ci}`
                if (d === null) return <div key={key} className="cal-cell empty" />
                const thisDate = new Date(calYear, calMonth, d)
                const iso = formatDateKey(thisDate)
                const isToday = iso === formatDateKey(new Date())
                const selected = iso === selectedDate
                return (
                  <button key={key} className={`cal-cell ${isToday ? 'today' : ''} ${selected ? 'selected' : ''}`} onClick={() => setSelectedDate(iso)}>
                    {d}
                  </button>
                )
              }))}
            </div>
          </div>
        </section>

        <section className="routines-list">
          <h3>Rotinas em {selectedDate}</h3>
          {routinesForSelected.length === 0 ? (
            <p className="muted">Nenhuma rotina para essa data.</p>
          ) : (
            <ul>
              {routinesForSelected.map(r => (
                <li key={r.id}><strong>{r.title}</strong>{r.time ? ` — ${r.time}` : ''}<div className="notes">{r.notes}</div></li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* Modal for creating a routine */}
      {overlayOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={closeOverlay}>
          <div className="modal" onClick={e => e.stopPropagation()} ref={overlayRef}>
            <button className="close" onClick={closeOverlay} aria-label="Fechar">✕</button>
            <h2>Nova Rotina</h2>
            <form onSubmit={handleSubmit} className="routine-form modal-form">
              <div className="form-row">
                <label>
                  Título
                  <input value={title} onChange={e => setTitle(e.target.value)} required />
                </label>
                <label>
                  Cor
                  <input type="color" value={color} onChange={e => setColor(e.target.value)} />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Data
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
                </label>
                <label>
                  Repetição
                  <select value={repeat} onChange={e => setRepeat(e.target.value)}>
                    <option value="none">Nenhuma</option>
                    <option value="daily">Diária</option>
                    <option value="weekly">Semanal</option>
                    <option value="monthly">Mensal</option>
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label>
                  Hora início
                  <input type="time" value={time} onChange={e => setTime(e.target.value)} />
                </label>
                <label>
                  Hora fim
                  <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
                </label>
              </div>
              <label>
                Observações
                <textarea value={notes} onChange={e => setNotes(e.target.value)} />
              </label>
              <div className="form-actions">
                <button type="button" className="btn ghost" onClick={closeOverlay}>Cancelar</button>
                <button type="submit" className="btn primary">Salvar rotina</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
