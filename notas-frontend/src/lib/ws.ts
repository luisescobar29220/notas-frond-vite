const WS_BASE = import.meta.env.VITE_WS_BASE as string
if (!WS_BASE) console.warn('VITE_WS_BASE no está definido')

export type WsHandle = {
  send: (payload: any) => void
  close: () => void
}

export function connectNotes(roomCode: string, onMessage: (evt: MessageEvent) => void): WsHandle {
  let ws: WebSocket | null = null
  const url = `${WS_BASE}/ws/notes/${encodeURIComponent(roomCode)}`

  ws = new WebSocket(url)
  ws.onmessage = onMessage
  ws.onopen = () => console.log('[WS] open', url)
  ws.onclose = () => console.log('[WS] closed', url)
  ws.onerror = (e) => console.error('[WS] error', e)

  return {
    send(payload: any) {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(typeof payload === 'string' ? payload : JSON.stringify(payload))
      }
    },
    close() {
      if (ws) { ws.close(); ws = null }
    }
  }
}
