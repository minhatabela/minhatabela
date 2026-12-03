import type { Context, Next } from 'hono'
import type { Env } from '../env'

interface JwtPayload {
  sub: string
  exp: number
}

function decodeJwt(token: string): JwtPayload {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('Invalid JWT')
  const payload = JSON.parse(atob(parts[1]!.replace(/-/g, '+').replace(/_/g, '/')))
  return payload as JwtPayload
}

export async function authMiddleware(
  c: Context<{ Bindings: Env; Variables: { userId: string } }>,
  next: Next
) {
  const header = c.req.header('Authorization')
  if (!header?.startsWith('Bearer ')) {
    return c.json({ error: 'Missing authorization header' }, 401)
  }

  const token = header.slice(7)

  try {
    const payload = decodeJwt(token)

    if (payload.exp * 1000 < Date.now()) {
      return c.json({ error: 'Token expired' }, 401)
    }

    c.set('userId', payload.sub)
  } catch {
    return c.json({ error: 'Invalid token' }, 401)
  }

  await next()
}
