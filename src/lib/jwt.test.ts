import { describe, expect, it } from 'vitest'
import { createHash, createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const codigo = readFileSync(new URL('../../apps-script/Code.gs', import.meta.url), 'utf8')
const segredo = 'segredo-de-teste'
const salt = 'salt-de-teste'
const senha = 'demo123'

type Bytes = string | number[]

function paraBytes(valor: Bytes): Buffer {
  return Array.isArray(valor) ? Buffer.from(valor) : Buffer.from(valor, 'utf8')
}

function criarContexto(comSegredo = true) {
  const propriedades = new Map<string, string>([['SENHA_SALT', salt]])
  if (comSegredo) propriedades.set('JWT_SECRET', segredo)

  const linhasPorAba: Record<string, string[][]> = {
    Usuarios: [
      ['id', 'nome', 'email', 'senhaSalt', 'senhaHash', 'criadoEm'],
      [
        'usr_taylor',
        'Usuario',
        'taylor@email.com',
        salt,
        createHash('sha256').update(salt + senha).digest('hex'),
        '2026-11-29',
      ],
    ],
    Categorias: [['id', 'usuarioId', 'nome', 'icone', 'criadoEm']],
    Lancamentos: [
      ['id', 'usuarioId', 'tipo', 'nome', 'valorCentavos', 'data', 'quinzena', 'categoriaId', 'orcamentoId', 'criadoEm'],
    ],
    Orcamentos: [
      ['id', 'usuarioId', 'nome', 'valorCentavos', 'categoriaId', 'icone', 'quinzena', 'criadoEm'],
    ],
    Config: [
      ['id', 'usuarioId', 'iconePadrao', 'iconesPreferidos', 'tema', 'atualizadoEm'],
    ],
  }

  const Utilities = {
    DigestAlgorithm: { SHA_256: 'SHA_256' },
    Charset: { UTF_8: 'UTF_8' },
    computeDigest: (_algoritmo: string, texto: Bytes) =>
      Array.from(createHash('sha256').update(paraBytes(texto)).digest()),
    computeHmacSha256Signature: (valor: Bytes, chave: Bytes) =>
      Array.from(createHmac('sha256', paraBytes(chave)).update(paraBytes(valor)).digest()),
    base64EncodeWebSafe: (dados: Bytes) => paraBytes(dados).toString('base64url'),
    base64Decode: (texto: string) => Array.from(Buffer.from(texto, 'base64')),
    newBlob: (dados: Bytes) => ({
      getBytes: () => Array.from(paraBytes(dados)),
      getDataAsString: () => paraBytes(dados).toString('utf8'),
    }),
    getUuid: () => 'uuid',
    formatDate: () => '2026-11-29',
  }

  const PropertiesService = {
    getScriptProperties: () => ({
      getProperty: (chave: string) => propriedades.get(chave) ?? null,
      setProperty: (chave: string, valor: string) => void propriedades.set(chave, valor),
    }),
  }

  const SpreadsheetApp = {
    getActiveSpreadsheet: () => ({
      getSheetByName: (nome: string) => {
        const linhas = linhasPorAba[nome]
        if (!linhas) return null
        return {
          getName: () => nome,
          getLastRow: () => linhas.length,
          getMaxRows: () => 1000,
          getRange: (linha: number, coluna: number, quantasLinhas: number, quantasColunas: number) => ({
            getValues: () =>
              linhas
                .slice(linha - 1, linha - 1 + quantasLinhas)
                .map((item) => item.slice(coluna - 1, coluna - 1 + quantasColunas)),
            setValue: () => undefined,
            setValues: () => undefined,
            setNumberFormat: () => undefined,
          }),
          appendRow: () => undefined,
          autoResizeColumns: () => undefined,
          setFrozenRows: () => undefined,
        }
      },
      insertSheet: () => null,
    }),
  }

  const ContentService = {
    MimeType: { JSON: 'application/json' },
    createTextOutput: (contents: string) => ({
      contents,
      setMimeType: () => ({ contents }),
    }),
  }

  const contexto = {
    Utilities,
    PropertiesService,
    SpreadsheetApp,
    ContentService,
    Session: { getScriptTimeZone: () => 'America/Sao_Paulo' },
  }
  runInNewContext(codigo, contexto)
  return contexto as Record<string, unknown>
}

type Contexto = Record<string, unknown>
type ErroCodigo = Error & { codigo?: string }

function chamar(contexto: Contexto, nome: string, ...args: unknown[]): unknown {
  const funcao = contexto[nome]
  if (typeof funcao !== 'function') throw new Error(`Função ${nome} ausente`)
  return funcao(...args)
}

function capturarErro(funcao: () => unknown): ErroCodigo | null {
  try {
    funcao()
    return null
  } catch (erro) {
    return erro as ErroCodigo
  }
}

function decodificar(token: string) {
  const partes = token.split('.')
  return {
    partes,
    cabecalho: JSON.parse(Buffer.from(partes[0] ?? '', 'base64url').toString('utf8')) as Record<string, unknown>,
    payload: JSON.parse(Buffer.from(partes[1] ?? '', 'base64url').toString('utf8')) as Record<string, unknown>,
  }
}

function jwtCom(chave: string, payload: Record<string, unknown>, alg = 'HS256'): string {
  const cabecalho = Buffer.from(JSON.stringify({ alg, typ: 'JWT' })).toString('base64url')
  const corpo = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const mensagem = `${cabecalho}.${corpo}`
  const assinatura = createHmac('sha256', chave).update(mensagem).digest('base64url')
  return `${mensagem}.${assinatura}`
}

describe('JWT do Apps Script', () => {
  it('autentica e devolve somente valido e token assinado com expiração de 24h', () => {
    const contexto = criarContexto()
    const resposta = chamar(contexto, 'autenticar', ' TAYLOR@EMAIL.COM ', senha) as Record<string, unknown>

    expect(Object.keys(resposta).sort()).toEqual(['token', 'valido'])
    expect(resposta.valido).toBe(true)
    const token = String(resposta.token)
    const { partes, cabecalho, payload } = decodificar(token)
    expect(partes).toHaveLength(3)
    expect(cabecalho).toEqual({ alg: 'HS256', typ: 'JWT' })
    expect(payload.sub).toBe('usr_taylor')
    expect(payload.email).toBe('taylor@email.com')
    expect(typeof payload.iat).toBe('number')
    expect(Number(payload.exp) - Number(payload.iat)).toBe(24 * 60 * 60)
    expect(Number(payload.exp)).toBeGreaterThan(Math.floor(Date.now() / 1000))
    const esperado = createHmac('sha256', segredo).update(`${partes[0]}.${partes[1]}`).digest('base64url')
    expect(partes[2]).toBe(esperado)
  })

  it('senha errada ou e-mail desconhecido retornam somente valido false', () => {
    const contexto = criarContexto()
    expect(chamar(contexto, 'autenticar', 'taylor@email.com', 'errada')).toEqual({ valido: false })
    expect(chamar(contexto, 'autenticar', 'ninguem@email.com', senha)).toEqual({ valido: false })
    expect(chamar(contexto, 'autenticar', '', '')).toEqual({ valido: false })
  })

  it('autentica pelo doPost com email e senha dentro de payload', () => {
    const contexto = criarContexto()
    const resposta = chamar(contexto, 'doPost', {
      postData: {
        contents: JSON.stringify({
          action: 'autenticar',
          payload: { email: 'taylor@email.com', senha },
        }),
      },
    }) as { contents: string }
    const envelope = JSON.parse(resposta.contents) as {
      ok: boolean
      data: { valido: boolean; token?: string }
    }
    expect(envelope.ok).toBe(true)
    expect(envelope.data.valido).toBe(true)
    expect(typeof envelope.data.token).toBe('string')

    const invalida = chamar(contexto, 'doPost', {
      postData: {
        contents: JSON.stringify({
          action: 'autenticar',
          payload: { email: 'taylor@email.com', senha: 'errada' },
        }),
      },
    }) as { contents: string }
    expect(JSON.parse(invalida.contents)).toMatchObject({ ok: true, data: { valido: false } })
  })

  it('falha com erro claro se JWT_SECRET não estiver configurado', () => {
    const contexto = criarContexto(false)
    const aoAutenticar = capturarErro(() => chamar(contexto, 'autenticar', 'taylor@email.com', senha))
    expect(aoAutenticar?.codigo).toBe('JWT_SECRET_NAO_CONFIGURADO')
    expect(aoAutenticar?.message).toContain('JWT_SECRET')
    expect(aoAutenticar?.message).not.toContain(segredo)

    const aoConfigurar = capturarErro(() => chamar(contexto, 'setupSpreadsheet'))
    expect(aoConfigurar?.codigo).toBe('JWT_SECRET_NAO_CONFIGURADO')
  })

  it('exige Bearer nas actions protegidas e aceita o JWT emitido no login', () => {
    const contexto = criarContexto()
    const token = String((chamar(contexto, 'autenticar', 'taylor@email.com', senha) as { token: string }).token)

    expect(capturarErro(() => chamar(contexto, 'processar', {}, { action: 'bootstrap' }))?.codigo).toBe(
      'NAO_AUTORIZADO',
    )
    const semAuth = chamar(contexto, 'doPost', {
      postData: { contents: JSON.stringify({ action: 'bootstrap' }) },
    }) as { contents: string }
    expect(JSON.parse(semAuth.contents)).toMatchObject({
      ok: false,
      error: { code: 'NAO_AUTORIZADO', status: 401, message: 'Faça login novamente.' },
    })
    expect(
      capturarErro(() => chamar(contexto, 'processar', {}, { action: 'bootstrap', authorization: token }))?.codigo,
    ).toBe('NAO_AUTORIZADO')

    const dados = chamar(contexto, 'processar', {}, {
      action: 'bootstrap',
      authorization: `Bearer ${token}`,
    }) as { usuario: { id: string } }
    expect(dados.usuario.id).toBe('usr_taylor')

    const envelope = chamar(contexto, 'doPost', {
      postData: { contents: JSON.stringify({ action: 'list', sheet: 'Categorias', authorization: `Bearer ${token}` }) },
    }) as { contents: string }
    expect(JSON.parse(envelope.contents)).toMatchObject({ ok: true, data: [] })

    for (const action of ['upsert', 'remove', 'alterarSenha']) {
      expect(capturarErro(() => chamar(contexto, 'processar', {}, { action }))?.codigo).toBe('NAO_AUTORIZADO')
    }
  })

  it('rejeita assinatura inválida, segredo diferente, algoritmo errado e token expirado', () => {
    const contexto = criarContexto()
    const token = String((chamar(contexto, 'autenticar', 'taylor@email.com', senha) as { token: string }).token)
    const adulterado = `${token.slice(0, -1)}${token.endsWith('A') ? 'B' : 'A'}`
    const agora = Math.floor(Date.now() / 1000)
    const invalidos = [
      adulterado,
      jwtCom('outro-segredo', { sub: 'usr_taylor', email: 'taylor@email.com', iat: agora, exp: agora + 3600 }),
      jwtCom(segredo, { sub: 'usr_taylor', email: 'taylor@email.com', iat: agora, exp: agora + 3600 }, 'HS512'),
      jwtCom(segredo, { sub: 'usr_taylor', email: 'taylor@email.com', iat: agora - 7200, exp: agora - 60 }),
      jwtCom(segredo, { sub: '', email: 'taylor@email.com', iat: agora, exp: agora + 3600 }),
    ]

    for (const invalido of invalidos) {
      const erro = capturarErro(() =>
        chamar(contexto, 'processar', {}, { action: 'bootstrap', authorization: `Bearer ${invalido}` }),
      )
      expect(erro?.codigo).toBe('NAO_AUTORIZADO')
      expect(erro?.message).toBe('Faça login novamente.')
    }
  })

  it('não contém mais validação de token estático', () => {
    expect(codigo).not.toContain('PROPRIEDADE_TOKEN')
    expect(codigo).not.toContain('TOKEN_NAO_CONFIGURADO')
    expect(codigo).not.toContain('parametros.token || corpo.token')
    expect(codigo).toContain('JWT_SECRET')
    expect(codigo).toContain('computeHmacSha256Signature')
    expect(codigo).toContain('base64EncodeWebSafe')

    const avisos = readFileSync(new URL('../components/Avisos.tsx', import.meta.url), 'utf8')
    expect(avisos).not.toContain('Configure o token de acesso em Ajustes')
    expect(avisos).not.toContain('Configure o token')
    expect(avisos).toContain('Entre novamente para continuar')
  })
})
