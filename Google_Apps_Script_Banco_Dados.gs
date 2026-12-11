// =========================================================================
// BACKEND OFICIAL - MARACANAÚ MASTER VÔLEI MASCULINO (GOOGLE SHEETS + DRIVE)
// =========================================================================
var FOLDER_NAME = "Maracanau_Master_Arquivos_Portal";

function getOrCreateFolder_() {
  var folders = DriveApp.getFoldersByName(FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(FOLDER_NAME);
}

function saveBase64ToDrive_(dataUrl, fileName) {
  if (!dataUrl || typeof dataUrl !== "string" || dataUrl.indexOf("data:") !== 0) {
    return dataUrl || "";
  }
  try {
    var parts = dataUrl.split(",");
    var mimeMatch = parts[0].match(/data:([^;]+);base64/);
    var mimeType = mimeMatch ? mimeMatch[1] : "application/octet-stream";
    var bytes = Utilities.base64Decode(parts[1]);
    var blob = Utilities.newBlob(bytes, mimeType, fileName || ("arquivo_" + Date.now()));
    var folder = getOrCreateFolder_();
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    if (mimeType.indexOf("image/") === 0) {
      return "https://drive.google.com/uc?export=view&id=" + file.getId();
    }
    return file.getUrl();
  } catch (err) {
    return "";
  }
}

function getOrCreateSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length) sheet.appendRow(headers);
  }
  return sheet;
}

function readSheetObjects_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var list = [];
  for (var i = 1; i < values.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var key = String(headers[j]);
      var val = values[i][j];
      if (key === "inHero" || key === "available" || key === "imagemAutorizada") {
        obj[key] = (val === true || String(val).toLowerCase() === "true");
      } else if (key === "tags" || key === "history" || key === "achievements") {
        try { obj[key] = val ? JSON.parse(val) : []; } catch (e) { obj[key] = val ? String(val).split(" | ") : []; }
      } else if (key === "valorNum") {
        obj[key] = Number(val) || 0;
      } else {
        obj[key] = val;
      }
    }
    list.push(obj);
  }
  return list;
}

function upsertRow_(sheet, headers, obj) {
  var values = sheet.getDataRange().getValues();
  var idCol = headers.indexOf("id");
  var rowData = headers.map(function(h) {
    var v = obj[h];
    if (Array.isArray(v)) return JSON.stringify(v);
    return (v === undefined || v === null) ? "" : v;
  });
  if (idCol >= 0 && obj.id !== undefined && obj.id !== "") {
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][idCol]) === String(obj.id)) {
        sheet.getRange(i + 1, 1, 1, headers.length).setValues([rowData]);
        return;
      }
    }
  }
  sheet.appendRow(rowData);
}

function deleteRowById_(sheet, id) {
  if (!sheet || sheet.getLastRow() < 2) return;
  var values = sheet.getDataRange().getValues();
  var idCol = values[0].indexOf("id");
  if (idCol < 0) return;
  for (var i = values.length - 1; i >= 1; i--) {
    if (String(values[i][idCol]) === String(id)) {
      sheet.deleteRow(i + 1);
    }
  }
}

function jsonOut_(payload, callback) {
  var raw = JSON.stringify(payload);
  if (callback && /^[a-zA-Z0-9_$.]+$/.test(String(callback))) {
    return ContentService.createTextOutput(callback + "(" + raw + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(raw)
    .setMimeType(ContentService.MimeType.JSON);
}

// LEITURA PÚBLICA DO PORTAL (SUPORTA JSON E JSONP SEM BLOQUEIO CORS)
function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var params = (e && e.parameter) ? e.parameter : {};
  var action = params.action ? params.action : "public";
  var callback = params.callback ? params.callback : "";

  if (action === "public") {
    var coachList = readSheetObjects_(ss, "Treinador");
    var pixList = readSheetObjects_(ss, "Config_PIX");
    return jsonOut_({
      ok: true,
      events: readSheetObjects_(ss, "Eventos"),
      photos: readSheetObjects_(ss, "Fotos_Videos"),
      sponsors: readSheetObjects_(ss, "Patrocinadores"),
      materials: readSheetObjects_(ss, "Materiais"),
      coach: coachList.length ? coachList[0] : null,
      pix: pixList.length ? pixList[0] : null
    }, callback);
  }
  return jsonOut_({ ok: false, error: "Ação inválida" }, callback);
}

// GRAVAÇÃO E CONSULTA AUTENTICADA (CADASTRO ATLETAS, COMPROVANTES E PAINEL DIRETORIA)
function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var body = JSON.parse(e.postData.contents || "{}");
  var action = body.action || "";

  // 1. Inscrição pública de atleta (grava na aba Atletas_Master)
  if (action === "register_athlete") {
    var headers = ["id", "dataHora", "protocolo", "nome", "cpf", "categoria", "posicao", "telefone", "emergencia", "saude", "imagemAutorizada", "status"];
    var sheet = getOrCreateSheet_(ss, "Atletas_Master", headers);
    var item = body.data || {};
    item.dataHora = new Date().toLocaleString("pt-BR");
    upsertRow_(sheet, headers, item);
    return jsonOut_({ ok: true });
  }

  // 2. Envio público de comprovante PIX (salva arquivo no Drive e grava na aba Mensalidades_PIX)
  if (action === "register_payment") {
    var headers = ["id", "dataEnvio", "atleta", "mes", "valor", "valorNum", "comprovanteNome", "comprovanteData", "status"];
    var sheet = getOrCreateSheet_(ss, "Mensalidades_PIX", headers);
    var item = body.data || {};
    if (item.comprovanteData && String(item.comprovanteData).indexOf("data:") === 0) {
      item.comprovanteData = saveBase64ToDrive_(item.comprovanteData, item.comprovanteNome || ("PIX_" + item.atleta));
    }
    upsertRow_(sheet, headers, item);
    return jsonOut_({ ok: true, item: item });
  }

  // 3. Proposta de patrocínio
  if (action === "register_sponsor_lead") {
    var headers = ["id", "dataHora", "empresa", "contato", "cota"];
    var sheet = getOrCreateSheet_(ss, "Interessados_Patrocinio", headers);
    var item = body.data || {};
    item.id = Date.now();
    item.dataHora = new Date().toLocaleString("pt-BR");
    upsertRow_(sheet, headers, item);
    return jsonOut_({ ok: true });
  }

  // 4. Autenticação e sincronização restrita da Diretoria
  if (action === "admin_login") {
    var dirHeaders = ["id", "name", "roleKey", "role", "username", "password"];
    var dirSheet = getOrCreateSheet_(ss, "Diretoria_Acessos", dirHeaders);
    var dirs = readSheetObjects_(ss, "Diretoria_Acessos");
    if (dirs.length === 0 && Array.isArray(body.seedDirectors)) {
      body.seedDirectors.forEach(function(d) { upsertRow_(dirSheet, dirHeaders, d); });
      dirs = readSheetObjects_(ss, "Diretoria_Acessos");
    }
    var u = String(body.username || "").toLowerCase().trim();
    var p = String(body.password || "").trim();
    var found = null;
    for (var i = 0; i < dirs.length; i++) {
      if (String(dirs[i].username).toLowerCase().trim() === u && String(dirs[i].password).trim() === p) {
        found = dirs[i];
        break;
      }
    }
    if (!found) return jsonOut_({ ok: false, error: "Credenciais inválidas" });

    var resp = { ok: true, user: found };
    if (found.roleKey === "adm_site" || found.roleKey === "presidente" || found.roleKey === "secretario") {
      resp.athletes = readSheetObjects_(ss, "Atletas_Master");
    }
    if (found.roleKey === "adm_site" || found.roleKey === "presidente" || found.roleKey === "tesoureiro") {
      resp.payments = readSheetObjects_(ss, "Mensalidades_PIX");
      resp.expenses = readSheetObjects_(ss, "Despesas_Caixa");
    }
    if (found.roleKey === "adm_site") {
      resp.directors = dirs;
    }
    return jsonOut_(resp);
  }

  // 5. Salvamento administrativo (exige credenciais válidas da Diretoria)
  if (action === "admin_save") {
    var dirs = readSheetObjects_(ss, "Diretoria_Acessos");
    var auth = body.auth || {};
    var valid = dirs.some(function(d) {
      return String(d.username).toLowerCase().trim() === String(auth.username || "").toLowerCase().trim() &&
             String(d.password).trim() === String(auth.password || "").trim();
    });
    if (!valid && dirs.length > 0) return jsonOut_({ ok: false, error: "Não autorizado" });

    var entity = body.entity;
    var op = body.op || "upsert";
    var item = body.data || {};

    var schemas = {
      events: { sheet: "Eventos", headers: ["id", "type", "financeMode", "feeLabel", "feeValue", "title", "date", "time", "location", "mapsUrl", "bannerUrl", "description", "observations"], fileField: "bannerUrl" },
      photos: { sheet: "Fotos_Videos", headers: ["id", "mediaType", "title", "category", "description", "url", "inHero"], fileField: "url" },
      sponsors: { sheet: "Patrocinadores", headers: ["id", "nome", "tier", "descricao", "tags", "logo", "available"], fileField: "logo" },
      materials: { sheet: "Materiais", headers: ["id", "titulo", "categoria", "descricao", "formato", "data", "fileData", "fileName"], fileField: "fileData" },
      coach: { sheet: "Treinador", headers: ["id", "name", "role", "photo", "bio", "history", "achievements"], fileField: "photo" },
      pix: { sheet: "Config_PIX", headers: ["id", "key", "value", "holder"] },
      athletes: { sheet: "Atletas_Master", headers: ["id", "dataHora", "protocolo", "nome", "cpf", "categoria", "posicao", "telefone", "emergencia", "saude", "imagemAutorizada", "status"] },
      payments: { sheet: "Mensalidades_PIX", headers: ["id", "dataEnvio", "atleta", "mes", "valor", "valorNum", "comprovanteNome", "comprovanteData", "status"] },
      expenses: { sheet: "Despesas_Caixa", headers: ["id", "data", "categoria", "descricao", "valorNum", "comprovanteNome", "comprovanteData", "lancadoPor"], fileField: "comprovanteData" },
      directors: { sheet: "Diretoria_Acessos", headers: ["id", "name", "roleKey", "role", "username", "password"] }
    };

    var cfg = schemas[entity];
    if (!cfg) return jsonOut_({ ok: false, error: "Entidade desconhecida" });
    var sheet = getOrCreateSheet_(ss, cfg.sheet, cfg.headers);

    if (op === "delete") {
      deleteRowById_(sheet, item.id);
      return jsonOut_({ ok: true });
    }

    if (cfg.fileField && item[cfg.fileField] && String(item[cfg.fileField]).indexOf("data:") === 0) {
      item[cfg.fileField] = saveBase64ToDrive_(item[cfg.fileField], item.fileName || item.title || item.nome || item.name || (entity + "_" + Date.now()));
    }
    if (entity === "coach" || entity === "pix") item.id = "singleton";
    upsertRow_(sheet, cfg.headers, item);
    return jsonOut_({ ok: true, item: item });
  }

  return jsonOut_({ ok: false, error: "Comando não reconhecido" });
}