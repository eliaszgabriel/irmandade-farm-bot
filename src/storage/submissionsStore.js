const fs = require("fs");
const path = require("path");

const dataDir = path.join(process.cwd(), "data");
const filePath = path.join(dataDir, "submissions.json");

// ✅ configurações de retenção
const RETENTION_DAYS = Number(process.env.SUBMISSIONS_RETENTION_DAYS || 10);
const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000;

// opcional: limite máximo de registros (garantia extra)
const MAX_ITEMS = Number(process.env.SUBMISSIONS_MAX_ITEMS || 5000);

function ensure() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({ items: [] }, null, 2), "utf8");
  }
}

function safeParseJson(raw) {
  try {
    if (!raw || !raw.trim()) return { items: [] };
    return JSON.parse(raw);
  } catch {
    // backup do arquivo quebrado
    try {
      const brokenPath = path.join(
        dataDir,
        `submissions.broken.${Date.now()}.json`
      );
      fs.copyFileSync(filePath, brokenPath);
    } catch {}
    return { items: [] };
  }
}

function normalizeDB(parsed) {
  if (!parsed || typeof parsed !== "object") return { items: [] };
  if (!Array.isArray(parsed.items)) return { items: [] };
  return parsed;
}

// ✅ limpeza: remove expirados + limita tamanho
function prune(db) {
  const now = Date.now();
  const before = db.items.length;

  // garante createdAt válido e remove expirados
  db.items = db.items
    .filter((x) => x && typeof x === "object")
    .filter((x) => {
      const t = Number(x.createdAt || 0);
      // se não tiver createdAt, mantém por segurança (ou você pode remover)
      if (!t) return true;
      return now - t <= RETENTION_MS;
    });

  // ordena por createdAt (mais recente no final)
  db.items.sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0));

  // limita quantidade (mantém os mais recentes)
  if (db.items.length > MAX_ITEMS) {
    db.items = db.items.slice(db.items.length - MAX_ITEMS);
  }

  const after = db.items.length;
  const changed = before !== after;
  return changed;
}

function readAll() {
  ensure();
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = normalizeDB(safeParseJson(raw));

  // ✅ limpa automaticamente na leitura
  const changed = prune(parsed);
  if (changed) writeAll(parsed);

  return parsed;
}

function writeAll(data) {
  ensure();
  // ✅ limpa também antes de salvar
  prune(data);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

function createSubmission(payload) {
  const db = readAll();
  db.items.push(payload);
  writeAll(db);
  return payload;
}

function getSubmission(submissionId) {
  const db = readAll();
  return db.items.find((x) => x.submissionId === submissionId) ?? null;
}

function updateSubmission(submissionId, patch) {
  const db = readAll();
  const idx = db.items.findIndex((x) => x.submissionId === submissionId);
  if (idx === -1) return null;

  db.items[idx] = { ...db.items[idx], ...patch };
  writeAll(db);
  return db.items[idx];
}

// (opcional) se quiser chamar manualmente de algum lugar
function pruneNow() {
  const db = readAll();
  writeAll(db);
  return true;
}

module.exports = {
  createSubmission,
  getSubmission,
  updateSubmission,
  pruneNow,
};
