const fs = require("fs");
const path = require("path");

const dataDir = path.join(process.cwd(), "data");
const filePath = path.join(dataDir, "submissions.json");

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
    // backup do arquivo corrompido e recria um novo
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

function readAll() {
  ensure();
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = safeParseJson(raw);
  if (!parsed.items || !Array.isArray(parsed.items)) return { items: [] };
  return parsed;
}

function writeAll(data) {
  ensure();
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

module.exports = { createSubmission, getSubmission, updateSubmission };
