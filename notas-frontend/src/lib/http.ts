type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: any
  useEtagKey?: string | null // clave de cache ETag (ej: 'room:sala-01')
  ifMatch?: string | null    // para PUT con version, ej: "\"3\""
}

const API_BASE = import.meta.env.VITE_API_BASE as string
if (!API_BASE) console.warn('VITE_API_BASE no está definido')

const etagStore = new Map<string, string>() // key -> etag

export async function http<T = unknown>(path: string, opts: Options = {}): Promise<
  | { ok: true; status: number; data: T; etag?: string }
  | { ok: true; status: 304; notModified: true }
  | { ok: false; status: number; error: string }
> {
  const url = `${API_BASE}${path}`
  const headers: Record<string,string> = {
    'Accept': 'application/json',
    ...(opts.headers || {})
  }

  if (opts.body !== undefined && opts.method && opts.method !== 'GET') {
    headers['Content-Type'] = headers['Content-Type'] ?? 'application/json'
  }

  if (opts.useEtagKey) {
    const known = etagStore.get(opts.useEtagKey)
    if (known) headers['If-None-Match'] = known
  }

  if (opts.ifMatch) {
    headers['If-Match'] = opts.ifMatch
  }

  const res = await fetch(url, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  })

  if (res.status === 304) {
    return { ok: true, status: 304, notModified: true as const }
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return { ok: false, status: res.status, error: text || res.statusText }
  }

  const etag = res.headers.get('ETag') ?? undefined
  if (etag && opts.useEtagKey) etagStore.set(opts.useEtagKey, etag)

  const isJson = (res.headers.get('Content-Type') || '').includes('application/json')
  const data = (isJson ? await res.json() : (await res.text())) as T

  return { ok: true, status: res.status, data, etag }
}

// util para limpiar ETag de una clave (p. ej. luego de un PUT/DELETE)
export function dropEtag(key: string) {
  etagStore.delete(key)
}
