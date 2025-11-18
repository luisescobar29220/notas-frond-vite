import { http, dropEtag } from '../../lib/http'
import type { NoteDTO } from '../../types/dto'
import type { CreateNoteDTO, UpdateNoteDTO } from '../../types/dto'

/** Clave ETag por sala (comparte cache entre vistas) */
export const etagKeyForRoom = (roomCode: string) => `room:${roomCode}`

/** Lista notas de una sala usando ETag/If-None-Match */
export async function listNotes(roomCode: string) {
  const res = await http<NoteDTO[]>(`/rooms/${encodeURIComponent(roomCode)}/notes`, {
    useEtagKey: etagKeyForRoom(roomCode),
  })
  return res
}

/** Crea una nota y limpia ETag para forzar revalidación posterior */
export async function createNote(roomCode: string, body: CreateNoteDTO) {
  const res = await http<NoteDTO>(`/rooms/${encodeURIComponent(roomCode)}/notes`, {
    method: 'POST',
    body,
  })
  // El servidor ya invalida su cache; aquí descartamos el ETag del cliente
  dropEtag(etagKeyForRoom(roomCode))
  return res
}

/** Actualiza una nota con If-Match basado en la version actual */
export async function updateNote(
  roomCode: string,
  id: number,
  body: UpdateNoteDTO,
  currentVersion: number
) {
  const res = await http<NoteDTO>(`/rooms/${encodeURIComponent(roomCode)}/notes/${id}`, {
    method: 'PUT',
    body,
    ifMatch: `"${currentVersion}"`,
  })
  dropEtag(etagKeyForRoom(roomCode))
  return res
}

/** Elimina una nota y limpia ETag del cliente */
export async function deleteNote(roomCode: string, id: number) {
  const res = await http<void>(`/rooms/${encodeURIComponent(roomCode)}/notes/${id}`, {
    method: 'DELETE',
  })
  dropEtag(etagKeyForRoom(roomCode))
  return res
}
