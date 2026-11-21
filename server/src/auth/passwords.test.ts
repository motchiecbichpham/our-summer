import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from './passwords.js'

describe('passwords', () => {
  it('hashes in the scrypt$15$8$1$salt$hash format and verifies', async () => {
    const hash = await hashPassword('correct horse battery')
    expect(hash).toMatch(/^scrypt\$15\$8\$1\$[\w-]+\$[\w-]+$/)
    expect(hash).not.toContain('correct horse')
    expect(await verifyPassword('correct horse battery', hash)).toBe(true)
  })

  it('rejects a wrong password, including the same password with a trailing space', async () => {
    const hash = await hashPassword('password123')
    expect(await verifyPassword('password124', hash)).toBe(false)
    expect(await verifyPassword('password123 ', hash)).toBe(false)
  })

  it('uses a new salt each time', async () => {
    expect(await hashPassword('same-password')).not.toBe(await hashPassword('same-password'))
  })

  it('treats a malformed or tampered hash as no match', async () => {
    const hash = await hashPassword('password123')
    const parts = hash.split('$')
    expect(await verifyPassword('password123', 'not-a-hash')).toBe(false)
    expect(await verifyPassword('password123', ['bcrypt', ...parts.slice(1)].join('$'))).toBe(false)
    expect(await verifyPassword('password123', [...parts.slice(0, 5), 'AAAA'].join('$'))).toBe(false)
    expect(await verifyPassword('password123', ['scrypt', '40', ...parts.slice(2)].join('$'))).toBe(false)
  })
})
