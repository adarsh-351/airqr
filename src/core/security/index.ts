import { v4 as uuidv4 } from 'uuid'

export interface PairingSession {
  id: string
  token: string
  createdAt: number
  expiresAt: number
  verified: boolean
  deviceId: string | null
}

export interface SecurityManager {
  createPairingSession(ttlMs?: number): PairingSession
  verifyPairingSession(token: string): boolean
  getSession(id: string): PairingSession | null
  revokeSession(id: string): void
  cleanupExpired(): void
}

export function generateRandomToken(length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let result = ''
  const values = new Uint32Array(length)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(values)
    for (let i = 0; i < length; i++) {
      result += chars[values[i] % chars.length]
    }
  } else {
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)]
    }
  }
  return result
}

export function createSecurityManager(): SecurityManager {
  const sessions = new Map<string, PairingSession>()

  return {
    createPairingSession(ttlMs = 5 * 60 * 1000): PairingSession {
      const id = uuidv4()
      const now = Date.now()
      const session: PairingSession = {
        id,
        token: generateRandomToken(),
        createdAt: now,
        expiresAt: now + ttlMs,
        verified: false,
        deviceId: null,
      }
      sessions.set(id, session)
      return session
    },

    verifyPairingSession(token: string): boolean {
      const now = Date.now()
      for (const session of sessions.values()) {
        if (session.token === token && now < session.expiresAt) {
          session.verified = true
          return true
        }
      }
      return false
    },

    getSession(id: string): PairingSession | null {
      return sessions.get(id) ?? null
    },

    revokeSession(id: string): void {
      sessions.delete(id)
    },

    cleanupExpired(): void {
      const now = Date.now()
      for (const [id, session] of sessions) {
        if (now > session.expiresAt) {
          sessions.delete(id)
        }
      }
    },
  }
}
