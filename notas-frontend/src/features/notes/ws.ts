import { connectNotes, type WsHandle } from '../../lib/ws'

/** Tipos esperados desde el backend */
export type NoteEvent =
  | { type: 'note-created'; room: string; noteId: number }
  | { type: 'note-updated'; room: string; noteId: number }
  | { type: 'note-deleted'; room: string; noteId: number }
  | { type: string; [k: string]: any } // tolerante a extras (typing, ping, etc.)

/** Conecta al WS de una sala y llama a onEvent por cada evento válido */
export function connectRoomWS(
  roomCode: string,
  onEvent: (evt: NoteEvent) => void
): WsHandle {
  return connectNotes(roomCode, (msg) => {
    try {
      const data = JSON.parse(msg.data) as NoteEvent
      // Filtramos por eventos de notas (permitimos otros sin romper)
      if (typeof data?.type === 'string') onEvent(data)
    } catch {
      // payload no JSON → ignora
    }
  })
}
