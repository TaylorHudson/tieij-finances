var ABAS = ["Usuarios", "Categorias", "Lancamentos", "Orcamentos", "Config"];
var ABAS_COM_USUARIO = ["Categorias", "Lancamentos", "Orcamentos", "Config"];
var USUARIO_ID = "usr_taylor";

var COLUNAS = {
  Usuarios: ["id", "nome", "email", "senhaSalt", "senhaHash", "criadoEm"],
  Categorias: ["id", "usuarioId", "nome", "icone", "criadoEm"],
  Lancamentos: [
    "id",
    "usuarioId",
    "tipo",
    "nome",
    "valorCentavos",
    "data",
    "quinzena",
    "categoriaId",
    "orcamentoId",
    "criadoEm",
  ],
  Orcamentos: [
    "id",
    "usuarioId",
    "nome",
    "valorCentavos",
    "categoriaId",
    "icone",
    "quinzena",
    "criadoEm",
  ],
  Config: [
    "id",
    "usuarioId",
    "iconePadrao",
    "iconesPreferidos",
    "tema",
    "atualizadoEm",
  ],
};

var COLUNAS_TEXTO = {
  Usuarios: ["id", "nome", "email", "senhaSalt", "senhaHash", "criadoEm"],
  Categorias: ["id", "usuarioId", "nome", "icone", "criadoEm"],
  Lancamentos: [
    "id",
    "usuarioId",
    "tipo",
    "nome",
    "data",
    "quinzena",
    "categoriaId",
    "orcamentoId",
    "criadoEm",
  ],
  Orcamentos: [
    "id",
    "usuarioId",
    "nome",
    "categoriaId",
    "icone",
    "quinzena",
    "criadoEm",
  ],
  Config: [
    "id",
    "usuarioId",
    "iconePadrao",
    "iconesPreferidos",
    "tema",
    "atualizadoEm",
  ],
};

var COLUNAS_NUMERO = {
  Usuarios: [],
  Categorias: [],
  Lancamentos: ["valorCentavos"],
  Orcamentos: ["valorCentavos"],
  Config: [],
};

var PROPRIEDADE_JWT_SECRET = "JWT_SECRET";
var PROPRIEDADE_SALT = "SENHA_SALT";
var JWT_DURACAO_SEGUNDOS = 24 * 60 * 60;
var NOME_INICIAL = "Taylor";
var EMAIL_INICIAL = "taylor@email.com";
var SENHA_INICIAL = "demo123";

function falhar(codigo, mensagem) {
  var erro = new Error(mensagem);
  erro.codigo = codigo;
  throw erro;
}

function hojeISO() {
  return Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    "yyyy-MM-dd",
  );
}

function hashSenha(salt, senha) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(salt) + String(senha),
    Utilities.Charset.UTF_8,
  );
  return bytes
    .map(function (byte) {
      return ("0" + (byte & 255).toString(16)).slice(-2);
    })
    .join("");
}

function garantirSalt() {
  var propriedades = PropertiesService.getScriptProperties();
  var salt = propriedades.getProperty(PROPRIEDADE_SALT);
  if (!salt) {
    salt = Utilities.getUuid() + Utilities.getUuid();
    propriedades.setProperty(PROPRIEDADE_SALT, salt);
  }
  return salt;
}

function garantirJwtSecret() {
  var segredo = PropertiesService.getScriptProperties().getProperty(PROPRIEDADE_JWT_SECRET);
  if (!segredo)
    falhar(
      "JWT_SECRET_NAO_CONFIGURADO",
      "Configure a propriedade JWT_SECRET em Project Settings → Script Properties antes de usar a API.",
    );
  return segredo;
}

function bytesDe(texto) {
  return Utilities.newBlob(String(texto)).getBytes();
}

function base64UrlDeBytes(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, "");
}

function base64UrlDeTexto(texto) {
  return base64UrlDeBytes(bytesDe(texto));
}

function base64UrlParaTexto(parte) {
  var alternativa = String(parte).replace(/-/g, "+").replace(/_/g, "/");
  while (alternativa.length % 4 !== 0) alternativa += "=";
  return Utilities.newBlob(Utilities.base64Decode(alternativa)).getDataAsString();
}

function seguroIgual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  var diferente = 0;
  for (var i = 0; i < a.length; i++) diferente |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferente === 0;
}

function assinarJwt(usuario) {
  var segredo = garantirJwtSecret();
  var agora = Math.floor(Date.now() / 1000);
  var cabecalho = { alg: "HS256", typ: "JWT" };
  var payload = {
    sub: String(usuario.id || ""),
    email: String(usuario.email || ""),
    iat: agora,
    exp: agora + JWT_DURACAO_SEGUNDOS,
  };
  var mensagem =
    base64UrlDeTexto(JSON.stringify(cabecalho)) + "." + base64UrlDeTexto(JSON.stringify(payload));
  var assinatura = Utilities.computeHmacSha256Signature(bytesDe(mensagem), bytesDe(segredo));
  return mensagem + "." + base64UrlDeBytes(assinatura);
}

function verificarJwt(token) {
  var segredo = garantirJwtSecret();
  if (!token) falhar("NAO_AUTORIZADO", "Faça login novamente.");
  var partes = String(token).split(".");
  if (partes.length !== 3) falhar("NAO_AUTORIZADO", "Faça login novamente.");
  var mensagem = partes[0] + "." + partes[1];
  var esperada = Utilities.computeHmacSha256Signature(bytesDe(mensagem), bytesDe(segredo));
  if (!seguroIgual(base64UrlDeBytes(esperada), partes[2]))
    falhar("NAO_AUTORIZADO", "Faça login novamente.");
  var cabecalho;
  var payload;
  try {
    cabecalho = JSON.parse(base64UrlParaTexto(partes[0]));
    payload = JSON.parse(base64UrlParaTexto(partes[1]));
  } catch (erro) {
    falhar("NAO_AUTORIZADO", "Faça login novamente.");
  }
  var agora = Math.floor(Date.now() / 1000);
  if (
    !cabecalho ||
    cabecalho.alg !== "HS256" ||
    !payload ||
    typeof payload !== "object" ||
    typeof payload.sub !== "string" ||
    !payload.sub ||
    typeof payload.iat !== "number" ||
    payload.iat > agora + 60 ||
    typeof payload.exp !== "number" ||
    payload.exp <= agora
  )
    falhar("NAO_AUTORIZADO", "Faça login novamente.");
  return payload;
}

function exigirAutorizacao(e, corpo) {
  var parametros = (e && e.parameter) || {};
  var bruta = parametros.authorization || corpo.authorization || "";
  var texto = String(bruta).trim();
  var prefixo = "Bearer ";
  if (texto.slice(0, prefixo.length).toLowerCase() !== prefixo.toLowerCase())
    falhar("NAO_AUTORIZADO", "Faça login novamente.");
  return verificarJwt(texto.slice(prefixo.length).trim());
}

function copiarRegistro(registro) {
  var copia = {};
  Object.keys(registro).forEach(function (chave) {
    copia[chave] = registro[chave];
  });
  return copia;
}

function preencherUsuarioId(planilha) {
  ABAS_COM_USUARIO.forEach(function (nome) {
    var aba = planilha.getSheetByName(nome);
    if (!aba || aba.getLastRow() < 2) return;
    var coluna = COLUNAS[nome].indexOf("usuarioId") + 1;
    var valores = aba.getRange(2, coluna, aba.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < valores.length; i++) {
      if (!String(valores[i][0] || ""))
        aba.getRange(i + 2, coluna).setValue(USUARIO_ID);
    }
  });
}

function setupSpreadsheet() {
  garantirJwtSecret();
  var planilha = SpreadsheetApp.getActiveSpreadsheet();

  ABAS.forEach(function (nome) {
    var aba = planilha.getSheetByName(nome) || planilha.insertSheet(nome);
    var colunas = COLUNAS[nome];

    aba.getRange(1, 1, 1, colunas.length).setValues([colunas]);
    aba.setFrozenRows(1);
    aba
      .getRange(1, 1, 1, colunas.length)
      .setFontWeight("bold")
      .setBackground("#047857")
      .setFontColor("#ffffff");

    COLUNAS_TEXTO[nome].forEach(function (coluna) {
      var indice = colunas.indexOf(coluna);
      if (indice < 0) return;
      var ultima = Math.max(aba.getMaxRows() - 1, 1);
      aba.getRange(2, indice + 1, ultima, 1).setNumberFormat("@");
    });

    (COLUNAS_NUMERO[nome] || []).forEach(function (coluna) {
      var indice = colunas.indexOf(coluna);
      if (indice < 0) return;
      var ultima = Math.max(aba.getMaxRows() - 1, 1);
      aba.getRange(2, indice + 1, ultima, 1).setNumberFormat("0");
    });

    aba.autoResizeColumns(1, colunas.length);
  });

  var usuarios = planilha.getSheetByName("Usuarios");
  var salt = garantirSalt();
  var hash = hashSenha(salt, SENHA_INICIAL);
  if (usuarios.getLastRow() < 2) {
    usuarios.appendRow([
      USUARIO_ID,
      NOME_INICIAL,
      EMAIL_INICIAL,
      salt,
      hash,
      hojeISO(),
    ]);
  } else {
    var colunaSalt = COLUNAS.Usuarios.indexOf("senhaSalt");
    var colunaHash = COLUNAS.Usuarios.indexOf("senhaHash");
    var linhaInicial = usuarios
      .getRange(2, 1, 1, COLUNAS.Usuarios.length)
      .getValues()[0];
    if (String(linhaInicial[0] || "") !== USUARIO_ID)
      usuarios.getRange(2, 1).setValue(USUARIO_ID);
    if (!String(linhaInicial[colunaSalt] || ""))
      usuarios.getRange(2, colunaSalt + 1).setValue(salt);
    if (!String(linhaInicial[colunaHash] || ""))
      usuarios.getRange(2, colunaHash + 1).setValue(hash);
  }

  var config = planilha.getSheetByName("Config");
  if (config.getLastRow() < 2) {
    config.appendRow([
      "config",
      USUARIO_ID,
      "wallet",
      JSON.stringify(["wallet", "cart", "home", "food", "bus", "health"]),
      "light",
      hojeISO(),
    ]);
  }

  preencherUsuarioId(planilha);

  return { abas: ABAS, criadoEm: hojeISO() };
}

function redefinirSeed() {
  setupSpreadsheet();
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var aba = abaSegura("Usuarios");
  var salt = garantirSalt();
  var hash = hashSenha(salt, SENHA_INICIAL);
  aba.getRange(2, 1, 1, COLUNAS.Usuarios.length).setValues([
    [USUARIO_ID, NOME_INICIAL, EMAIL_INICIAL, salt, hash, hojeISO()],
  ]);
  aplicarFormatos(aba, "Usuarios", 2);
  preencherUsuarioId(planilha);
  return { redefinido: true, email: EMAIL_INICIAL };
}

function alterarSenha(novaSenha) {
  if (!novaSenha) falhar("SENHA_OBRIGATORIA", "Informe a nova senha.");
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Usuarios");
  if (!aba || aba.getLastRow() < 2)
    falhar(
      "ABA_AUSENTE",
      "Execute setupSpreadsheet() antes de alterar a senha.",
    );
  var salt = garantirSalt();
  var colunaSalt = COLUNAS.Usuarios.indexOf("senhaSalt") + 1;
  var colunaHash = COLUNAS.Usuarios.indexOf("senhaHash") + 1;
  aba.getRange(2, colunaSalt).setValue(salt);
  aba.getRange(2, colunaHash).setValue(hashSenha(salt, novaSenha));
  return { alterada: true };
}

function doGet(e) {
  return responder(function () {
    return processar(e || {}, {});
  });
}

function doPost(e) {
  return responder(function () {
    return processar(e || {}, lerCorpo(e));
  });
}

function lerCorpo(e) {
  var conteudo = e && e.postData && e.postData.contents;
  if (!conteudo) return {};
  try {
    var objeto = JSON.parse(conteudo);
    return objeto && typeof objeto === "object" ? objeto : {};
  } catch (erro) {
    falhar("JSON_INVALIDO", "Corpo da requisição inválido.");
  }
}

function responder(executar) {
  try {
    return json({ ok: true, data: executar() });
  } catch (erro) {
    var codigo = (erro && erro.codigo) || "ERRO_INTERNO";
    var mensagem =
      codigo === "ERRO_INTERNO" ? "Erro interno no servidor." : erro.message;
    var detalhe = { code: codigo, message: mensagem };
    if (codigo === "NAO_AUTORIZADO") detalhe.status = 401;
    return json({ ok: false, error: detalhe });
  }
}

function json(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function processar(e, corpo) {
  var parametros = e.parameter || {};
  var action = parametros.action || corpo.action;

  if (action === "autenticar") {
    var credenciais = corpo.payload || corpo;
    return autenticar(credenciais.email, credenciais.senha);
  }

  exigirAutorizacao(e, corpo);

  var usuarioId = parametros.usuarioId || corpo.usuarioId;
  if (action === "bootstrap") return bootstrap(usuarioId);
  if (action === "list")
    return listar(parametros.sheet || corpo.sheet, usuarioId);
  if (action === "upsert")
    return gravar(
      parametros.sheet || corpo.sheet,
      corpo.payload || corpo.registro,
    );
  if (action === "remove")
    return remover(
      parametros.sheet || corpo.sheet,
      (corpo.payload || {}).id || parametros.id,
    );
  if (action === "alterarSenha")
    return alterarSenha((corpo.payload || {}).novaSenha || corpo.novaSenha);

  falhar("ACAO_INVALIDA", "Ação desconhecida.");
}

function abaSegura(nome) {
  if (ABAS.indexOf(nome) < 0) falhar("ABA_INVALIDA", "Aba não permitida.");
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var aba = planilha.getSheetByName(nome);
  if (!aba)
    falhar("ABA_AUSENTE", "Execute setupSpreadsheet() para criar as abas.");
  return aba;
}

function conferirEstrutura(aba, colunas) {
  var cabecalhos = aba.getRange(1, 1, 1, colunas.length).getValues()[0];
  for (var i = 0; i < colunas.length; i++) {
    if (cabecalhos[i] !== colunas[i])
      falhar(
        "ESTRUTURA_INVALIDA",
        "Execute setupSpreadsheet() para atualizar os cabeçalhos.",
      );
  }
}

function linhas(nome, usuarioId) {
  var aba = abaSegura(nome);
  var colunas = COLUNAS[nome];
  conferirEstrutura(aba, colunas);

  var total = aba.getLastRow();
  if (total < 2) return [];

  var filtro = String(usuarioId || "");
  var resultado = [];
  var valores = aba.getRange(2, 1, total - 1, colunas.length).getValues();
  for (var i = 0; i < valores.length; i++) {
    var objeto = {};
    for (var j = 0; j < colunas.length; j++) objeto[colunas[j]] = valores[i][j];
    if (String(objeto.id || "").length === 0) continue;
    if (
      filtro &&
      ABAS_COM_USUARIO.indexOf(nome) >= 0 &&
      String(objeto.usuarioId || "") !== filtro
    )
      continue;
    resultado.push(objeto);
  }
  return resultado;
}

function primeiraLinha(nome) {
  var itens = linhas(nome);
  return itens.length ? itens[0] : null;
}

function usuarioPublico(usuario) {
  if (!usuario) return null;
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    criadoEm: usuario.criadoEm,
  };
}

function bootstrap(usuarioId) {
  return {
    usuario: usuarioPublico(primeiraLinha("Usuarios")),
    categorias: linhas("Categorias", usuarioId),
    lancamentos: linhas("Lancamentos", usuarioId),
    orcamentos: linhas("Orcamentos", usuarioId),
    config: primeiraLinha("Config"),
  };
}

function autenticar(email, senha) {
  garantirJwtSecret();
  var alvo = String(email || "")
    .trim()
    .toLowerCase();
  var informada = String(senha || "");
  if (!alvo || !informada) return { valido: false };

  var usuarios = linhas("Usuarios");
  for (var i = 0; i < usuarios.length; i++) {
    var cadastrado = String(usuarios[i].email || "")
      .trim()
      .toLowerCase();
    if (cadastrado !== alvo) continue;
    var salvo = String(usuarios[i].senhaHash || "");
    if (!salvo) return { valido: false };
    var calculado = hashSenha(String(usuarios[i].senhaSalt || ""), informada);
    if (calculado !== salvo) return { valido: false };
    return { valido: true, token: assinarJwt(usuarios[i]) };
  }
  return { valido: false };
}

function listar(nome, usuarioId) {
  var itens = linhas(nome, usuarioId);
  if (nome !== "Usuarios") return itens;
  return itens.map(function (item) {
    return usuarioPublico(item);
  });
}

function localizarLinha(aba, id) {
  var total = aba.getLastRow();
  if (total < 2) return 2;
  var colunaId = COLUNAS[aba.getName()].indexOf("id") + 1;
  var ids = aba.getRange(2, colunaId, total - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === id) return i + 2;
  }
  return total + 1;
}

function aplicarFormatos(aba, nome, linha) {
  var colunas = COLUNAS[nome];
  COLUNAS_TEXTO[nome].forEach(function (coluna) {
    var indice = colunas.indexOf(coluna);
    if (indice >= 0) aba.getRange(linha, indice + 1, 1, 1).setNumberFormat("@");
  });
  (COLUNAS_NUMERO[nome] || []).forEach(function (coluna) {
    var indice = colunas.indexOf(coluna);
    if (indice >= 0) aba.getRange(linha, indice + 1, 1, 1).setNumberFormat("0");
  });
}

function gravar(nome, registro) {
  var aba = abaSegura(nome);
  var colunas = COLUNAS[nome];
  conferirEstrutura(aba, colunas);

  if (!registro || typeof registro !== "object")
    falhar("REGISTRO_INVALIDO", "Registro inválido.");
  var id = String(registro.id || "");
  if (!id) falhar("ID_OBRIGATORIO", "Todo registro precisa de id.");

  var dados = copiarRegistro(registro);
  if (ABAS_COM_USUARIO.indexOf(nome) >= 0 && !String(dados.usuarioId || "")) {
    dados.usuarioId = USUARIO_ID;
  }

  var linha = localizarLinha(aba, id);
  if (nome === "Usuarios" && linha <= aba.getLastRow()) {
    var anterior = aba.getRange(linha, 1, 1, colunas.length).getValues()[0];
    var colunaSalt = colunas.indexOf("senhaSalt");
    var colunaHash = colunas.indexOf("senhaHash");
    if (!String(dados.senhaSalt || "")) dados.senhaSalt = anterior[colunaSalt];
    if (!String(dados.senhaHash || "")) dados.senhaHash = anterior[colunaHash];
  }

  var valores = colunas.map(function (coluna) {
    var valor = dados[coluna];
    if (valor === null || valor === undefined) return "";
    if ((COLUNAS_NUMERO[nome] || []).indexOf(coluna) >= 0)
      return Number(valor) || 0;
    return String(valor);
  });

  aba.getRange(linha, 1, 1, colunas.length).setValues([valores]);
  aplicarFormatos(aba, nome, linha);
  return { id: id, aba: nome, linha: linha };
}

function remover(nome, id) {
  var aba = abaSegura(nome);
  var colunas = COLUNAS[nome];
  conferirEstrutura(aba, colunas);

  var alvo = String(id || "");
  if (!alvo) falhar("ID_OBRIGATORIO", "Informe o id do registro.");

  var total = aba.getLastRow();
  if (total >= 2) {
    var colunaId = colunas.indexOf("id") + 1;
    var ids = aba.getRange(2, colunaId, total - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === alvo) {
        aba.deleteRow(i + 2);
        return { id: alvo, aba: nome, removido: true };
      }
    }
  }
  falhar("NAO_ENCONTRADO", "Registro não encontrado.");
}
