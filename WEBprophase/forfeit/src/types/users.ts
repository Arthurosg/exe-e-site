export interface UserLogin{
    email: string;
    password: string;
}

export interface UserRegister{
    email: string
    password: string
    confirmPassword: string
    username: string
    fullName: string
    age: number
    cpf: string
    phone: string
    acceptTerms: boolean
}

export type SessionPayload = {
  sessionId: string
  userId: number
  email?: string;
  expiresAt: Date
  iat?: number
  exp?: number
}