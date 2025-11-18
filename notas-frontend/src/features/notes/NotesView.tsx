import { useMemo, useState } from 'react'
import { useNotes } from './hooks'
import type { NoteDTO } from '../../types/dto'
import { CreateNoteForm } from './CreateNoteForm'
import { NoteItem } from './NoteItem'

function fmt(ts?: string) {
  if (!ts) return '-'
  try { return new Date(ts).toLocaleString() } catch { return ts }
}

export function NotesView() {
  const [room, setRoom] = useState('sala-01')
  const { status, error, notes, create, update, remove, refresh } = useNotes(room)

  const sorted: NoteDTO[] = useMemo(
    () => [...notes].sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1)),
    [notes]
  )

  return (
    <div className="container">
      <h2>Notas en Vivo — Sala</h2>

      <div className="card">
        <div className="header">
          <label>Sala:</label>
          <input
            className="input"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="sala-01"
          />
          <button className="btn" onClick={() => refresh()}>Refrescar</button>
          <span className="meta">
            Estado: <b>{status}</b>
          </span>
          {error && <span className="danger">• {error}</span>}
        </div>
      </div>

      <div className="card">
        <h3 style={{marginTop: 0}}>Crear nueva nota</h3>
        <CreateNoteForm onCreate={create} />
      </div>

      <div className="card">
        <h3 style={{marginTop: 0}}>Notas ({sorted.length})</h3>
        {sorted.length === 0 ? (
          <div className="muted">No hay notas en esta sala.</div>
        ) : (
          sorted.map((n) => (
            <NoteItem
              key={n.id}
              note={n}
              onUpdate={(content) => update(n.id, content)}
              onDelete={() => remove(n.id)}
              badge={`#${n.id} • v${n.version} • ${fmt(n.updatedAt)}`}
            />
          ))
        )}
      </div>
    </div>
  )
}
