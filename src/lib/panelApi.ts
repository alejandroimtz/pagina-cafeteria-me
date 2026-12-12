import type { Account, Me, NewPassword, Role } from '../types/panel'

/** Error con un mensaje listo para mostrarse. status 0 = no hubo respuesta. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/**
 * Petición al panel. La cookie de sesión la agrega el NAVEGADOR (mismo dominio): este código
 * nunca ve el token, así que tampoco podría filtrarlo.
 */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor. Revisa tu internet y vuelve a intentarlo.')
  }

  if (response.status === 204) return undefined as T // sin contenido (cerrar sesión)
  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, messageFrom(response.status, data))
  if (data === null) throw new ApiError(response.status, 'El servidor respondió algo inesperado.')
  return data as T
}

/** El backend escribe `detail` para personas; en un 422 es una lista técnica, que no se muestra. */
function messageFrom(status: number, data: unknown): string {
  if (data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string') return data.detail
  if (status === 422) return 'Hay datos que no son válidos. Revísalos e inténtalo de nuevo.'
  return 'El servidor no está disponible en este momento. Inténtalo en unos minutos.'
}

const userPath = (username: string) => `/users/${encodeURIComponent(username)}`

export const panelApi = {
  me: () => request<Me>('GET', '/auth/me'),
  login: (username: string, password: string) => request<Me>('POST', '/auth/login', { username, password }),
  logout: () => request<void>('POST', '/auth/logout'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<Me>('POST', '/auth/password', { currentPassword, newPassword }),

  accounts: () => request<Account[]>('GET', '/users'),
  createAccount: (data: { username: string; fullName: string; role: Role }) =>
    request<NewPassword>('POST', '/users', data),
  updateAccount: (username: string, changes: { role?: Role; isActive?: boolean }) =>
    request<Account>('PATCH', userPath(username), changes),
  resetPassword: (username: string) => request<NewPassword>('POST', `${userPath(username)}/reset-password`),
}
