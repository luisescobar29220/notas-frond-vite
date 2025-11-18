import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { NoteDTO } from '../../types/dto'
import { listNotes, createNote, updateNote, deleteNote, etagKeyForRoom } from './api'
import { connectRoomWS, type NoteEvent } from './ws'
import { http } from '../../lib/http'

type Status = 'idle' | 'loading' | 'ready' | 'error'
type CrudError = string | null

export function useNotes(roomCode: string) {
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<CrudError>(null)
  const [notes, setNotes] = useState<NoteDTO[]>([])
  const wsHandleRef = useRef<ReturnType<typeof connectRoomWS> | null>(null)

  /** Mapa id->version para If-Match */
  const versionMap = useMemo(() => {
    const m = new Map<number, number>()
    for (const n of notes) m.set(n.id, n.version)
    return m
  }, [notes])

  /** Carga inicial o revalidación (304 mantiene estado) */
  const fetchList = useCallback(async (force = false) => {
    setStatus((s) => (s === 'idle' ? 'loading' : s))
    setError(null)

    // Si se quiere forzar, hacemos un GET directo sin If-None-Match
    if (force) {
      const res = await http<NoteDTO[]>(`/rooms/${encodeURIComponent(roomCode)}/notes`)
      if (!res.ok) {
        setStatus('error'); setError(res.error || 'Error')
        return
      }
      if ('data' in res) setNotes(res.data)
      setStatus('ready')
      return
    }

    const r = await listNotes(roomCode)
    if (!r.ok) {
      setStatus('error'); setError(r.error || 'Error')
      return
    }
    if ('data' in r) setNotes(r.data)
    setStatus('ready')
  }, [roomCode])

  /** CRUD */
  const create = useCallback(async (content: string) => {
    setError(null)
    const r = await createNote(roomCode, { content })
    if (!r.ok) { setError(r.error || 'Error al crear'); return false }
    // Revalida luego de mutación
    await fetchList(true)
    return true
  }, [roomCode, fetchList])

  const update = useCallback(async (id: number, content: string) => {
    setError(null)
    const v = versionMap.get(id)
    if (v === undefined) { setError('Versión desconocida'); return false }
    const r = await updateNote(roomCode, id, { content }, v)
    if (!r.ok) {
      if (r.status === 412) setError('412: versión desactualizada (If-Match)')
      else setError(r.error || 'Error al actualizar')
      return false
    }
    await fetchList(true)
    return true
  }, [roomCode, versionMap, fetchList])

  const remove = useCallback(async (id: number) => {
    setError(null)
    const r = await deleteNote(roomCode, id)
    if (!r.ok) { setError(r.error || 'Error al eliminar'); return false }
    await fetchList(true)
    return true
  }, [roomCode, fetchList])

  /** WS: conecta y revalida ante eventos relevantes */
  useEffect(() => {
    // corta WS previo si cambia la sala
    wsHandleRef.current?.close()
    const handle = connectRoomWS(roomCode, (evt: NoteEvent) => {
      if (evt.type === 'note-created' || evt.type === 'note-updated' || evt.type === 'note-deleted') {
        // Revalida usando ETag; si no cambió, el server devolverá 304
        fetchList(false)
      }
    })
    wsHandleRef.current = handle
    // carga inicial fuerte
    fetchList(true)

    return () => {
      handle.close()
      wsHandleRef.current = null
    }
  }, [roomCode, fetchList])

  return {
    status,       // 'idle' | 'loading' | 'ready' | 'error'
    error,        // string | null
    notes,        // NoteDTO[]
    create,       // (content) => Promise<boolean>
    update,       // (id, content) => Promise<boolean>
    remove,       // (id) => Promise<boolean>
    refresh: () => fetchList(true),
    etagKey: etagKeyForRoom(roomCode)
  }
}
