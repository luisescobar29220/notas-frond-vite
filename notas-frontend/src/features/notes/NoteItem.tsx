import { useEffect, useState } from 'react'
import type { NoteDTO } from '../../types/dto'

type Props = {
  note: NoteDTO
  onUpdate: (content: string) => Promise<boolean>
  onDelete: () => Promise<boolean>
  badge?: string
}

export function NoteItem({ note, onUpdate, onDelete, badge }: Props) {
  const [text, setText] = useState(note.content ?? '')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  // Si la nota cambia desde fuera (WS/refresh), sincroniza el textarea
  useEffect(() => { setText(note.content ?? '') }, [note.content])

  async function handleSave() {
    setSaving(true); setMsg(null)
    const ok = await onUpdate(text)
    setSaving(false)
    setMsg(ok ? `Guardado v${note.version + 1} ✅` : 'Error/412 ❌')
  }

  async function handleDelete() {
    if (!confirm(`Eliminar nota #${note.id}?`)) return
    setDeleting(true); setMsg(null)
    const ok = await onDelete()
    setDeleting(false)
    if (!ok) setMsg('Error al eliminar ❌')
  }

  return (
    <div className="note">
      <div className="meta">{badge}</div>
      <div className="grid" style={{marginTop: 6}}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn" disabled={saving} onClick={handleSave}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        <button className="btn" disabled={deleting} onClick={handleDelete}>
          {deleting ? 'Eliminando…' : 'Eliminar'}
        </button>
      </div>
      {msg && (
        <div className="meta" style={{marginTop: 6}}>
          <span className={msg.includes('Error') ? 'danger' : 'ok'}>{msg}</span>
        </div>
      )}
    </div>
  )
}
