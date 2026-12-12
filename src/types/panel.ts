// Lo que devuelven /api/auth y /api/users (backend/app/schemas/auth.py y users.py).

export type Role = 'owner' | 'employee'

/** Quién tiene la sesión abierta. */
export interface Me {
  username: string
  fullName: string
  role: Role
  mustChangePassword: boolean
}

/** Una cuenta en la lista del dueño. */
export interface Account extends Me {
  isActive: boolean
  createdAt: string
}

/** Respuesta al crear una cuenta o restablecerla: la contraseña solo llega esta vez. */
export interface NewPassword {
  user: Account
  temporaryPassword: string
}

export const ROLE_LABEL: Record<Role, string> = { owner: 'Dueño', employee: 'Empleado' }
