export async function hashSenha(salt: string, senha: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}${senha}`)
  const resumo = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(resumo), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
