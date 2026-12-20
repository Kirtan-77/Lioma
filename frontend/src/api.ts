const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"

const KEYS = { token: "lioma_token", role: "lioma_role", name: "lioma_name" }

export const getToken = () => localStorage.getItem(KEYS.token)
export const getRole = () => localStorage.getItem(KEYS.role) ?? ""
export const getName = () => localStorage.getItem(KEYS.name) ?? ""

export function clearSession() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k))
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  const token = getToken()
  if (token) headers.set("Authorization", `Bearer ${token}`)
  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (res.status === 401) {
    clearSession()
    window.dispatchEvent(new Event("lioma-logout"))
  }
  return res
}

export async function login(email: string, password: string) {
  let res: Response
  try {
    res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username: email, password }),
    })
  } catch {
    throw new Error("The server is waking up (free hosting). Please wait about a minute and press Sign in again.")
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "Login failed")
  }
  localStorage.setItem(KEYS.token, data.access_token)
  localStorage.setItem(KEYS.role, data.role)
  const me = await apiFetch("/me")
  if (me.ok) localStorage.setItem(KEYS.name, (await me.json()).full_name)
}

export async function apiGet<T>(path: string): Promise<T> {
  let res: Response
  try {
    res = await apiFetch(path)
  } catch {
    throw new Error("The server is waking up (free hosting). Please wait about a minute and press Sign in again.")
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(
      typeof data.detail === "string" ? data.detail : `Request failed (${res.status})`,
    )
  }
  return res.json()
}


function errorMessage(data: unknown, status: number) {
  const detail = (data as { detail?: unknown } | null)?.detail
  if (typeof detail === "string") return detail
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string; loc?: unknown[] }
    const field = Array.isArray(first.loc) ? String(first.loc[first.loc.length - 1]) : ""
    return field ? `${field}: ${first.msg ?? "invalid value"}` : (first.msg ?? "Invalid input")
  }
  return `Request failed (${status})`
}

export async function apiSend<T = unknown>(
  method: "POST" | "PUT",
  path: string,
  body?: unknown,
): Promise<T> {
  let res: Response
  try {
    res = await apiFetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error("The server is waking up (free hosting). Please wait about a minute and press Sign in again.")
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(errorMessage(data, res.status))
  return data as T
}