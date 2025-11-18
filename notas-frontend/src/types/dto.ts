export type RoomDTO = {
  id: number | null
  code: string
  createdAt: string // ISO
}

export type NoteDTO = {
  id: number
  roomId: number | null
  content: string
  updatedAt: string // ISO
  version: number
}

export type CreateNoteDTO = {
  content: string
}

export type UpdateNoteDTO = {
  content: string
}
