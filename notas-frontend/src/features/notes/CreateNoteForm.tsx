import { useState } from 'react'

type Props = {
  onCreate: (content: string) => Promise<boolean>
}

export function CreateNoteForm({ onCreate }: Props) {
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleCreate() {
    if (!value.trim()) return
    setLoading(true); setMsg(null)
    const ok = await onCreate(value.trim())
    setLoading(false)
    if (ok) { setValue(''); setMsg('Creada ✅') }
    else setMsg('Error al crear ❌')
  }

  return (
    <>
      <textarea
        placeholder="Escribe la nota..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div style={{display:'flex', gap: 8, alignItems: 'center', marginTop: 8}}>
        <button className="btn primary" disabled={loading} onClick={handleCreate}>
          {loading ? 'Creando…' : 'Crear'}
        </button>
        {msg && <span className={msg.includes('Error') ? 'danger' : 'ok'}>{msg}</span>}
      </div>
    </>
  )
}
