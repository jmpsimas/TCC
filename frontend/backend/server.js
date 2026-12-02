import { createServer } from "node:http";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const backendDir = dirname(fileURLToPath(import.meta.url));
const dataDir = join(backendDir, "data");
const dbPath = join(dataDir, "equimanejo.json");
const port = Number(process.env.API_PORT || 8081);
const host = process.env.API_HOST || "127.0.0.1";
const tokenLifetimeMs = 12 * 60 * 60 * 1000;
const sessions = new Map();

const collections = [
  "users", "propriedades", "animais", "examesReprodutivos", "coberturas",
  "gestacoes", "checkups", "partos", "atendimentos", "medicacoes", "racas", "insumos",
];

function emptyDatabase() {
  return Object.fromEntries(collections.map((name) => [name, []]));
}

function saveDatabase() {
  const temporaryPath = `${dbPath}.tmp`;
  writeFileSync(temporaryPath, JSON.stringify(database, null, 2), "utf8");
  renameSync(temporaryPath, dbPath);
}

mkdirSync(dataDir, { recursive: true });
let database = existsSync(dbPath) ? JSON.parse(readFileSync(dbPath, "utf8")) : emptyDatabase();
for (const collection of collections) database[collection] ??= [];

const seedBreeds = ["Quarto de Milha", "Mangalarga Marchador", "Crioulo", "Árabe", "Paint Horse", "Puro-Sangue Inglês", "Sem raça definida"];
if (!database.racas.length) {
  database.racas = seedBreeds.map((nome, index) => ({ id: index + 1, nome }));
  saveDatabase();
}

const seedSupplies = [
  { nome: "Anti-inflamatório", nomeComercial: "Flunixin", tipo: "MEDICAMENTO" },
  { nome: "Ocitocina", nomeComercial: "Ocitocina", tipo: "HORMONIO" },
  { nome: "Vacina antitetânica", nomeComercial: "Vacina antitetânica", tipo: "VACINA" },
  { nome: "Vermífugo", nomeComercial: "Ivermectina", tipo: "VERMIFUGO" },
];
if (!database.insumos.length) {
  database.insumos = seedSupplies.map((item, index) => ({ id: index + 1, ...item }));
  saveDatabase();
}

function makePasswordRecord(password, salt = randomBytes(16).toString("hex")) {
  return { salt, hash: scryptSync(password, salt, 64).toString("hex") };
}

const adminEmail = (process.env.EQUIMANEJO_ADMIN_EMAIL || "admin@equimanejo.local").trim().toLowerCase();
const adminPassword = process.env.EQUIMANEJO_ADMIN_PASSWORD || "EquiManejo@2026";
const createdInitialAccount = database.users.length === 0;
if (createdInitialAccount) {
  const password = makePasswordRecord(adminPassword);
  database.users.push({ id: 1, nome: "Administrador EquiManejo", email: adminEmail, ...password, createdAt: new Date().toISOString() });
  saveDatabase();
}

function send(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "http://localhost:8080",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  });
  response.end(body === undefined ? "" : JSON.stringify(body));
}

async function readBody(request) {
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 1_000_000) throw Object.assign(new Error("A solicitação excede o limite permitido."), { status: 413 });
  }
  if (!raw) return {};
  try { return JSON.parse(raw); }
  catch { throw Object.assign(new Error("O corpo da solicitação precisa ser JSON válido."), { status: 400 }); }
}

function nextId(collection) {
  return database[collection].reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1;
}

function nameOf(collection, id) {
  return database[collection].find((row) => Number(row.id) === Number(id))?.nome ?? null;
}

function enrich(collection, row) {
  const item = { ...row };
  if (collection === "propriedades") {
    item.tipoPropriedade ??= item.tipo_propriedade ?? "Haras";
    item.celular ??= item.telefone ?? null;
    item.ativo ??= true;
  }
  if (collection === "animais") {
    item.nomeRaca ??= database.racas.find((breed) => Number(breed.id) === Number(item.racaId))?.nome ?? null;
    item.nomePropriedade ??= nameOf("propriedades", item.propriedadeId);
  }
  if (collection === "examesReprodutivos" || collection === "atendimentos") {
    item.animalNome ??= nameOf("animais", item.animalId);
    item.propriedadeNome ??= nameOf("propriedades", item.propriedadeId);
    if (item.insumoId) item.insumoNome ??= nameOf("insumos", item.insumoId);
  }
  if (collection === "coberturas") {
    item.doadoraNome ??= nameOf("animais", item.doadoraAnimalId ?? item.doadoraId);
    item.produtorNome ??= nameOf("animais", item.produtorAnimalId ?? item.produtorId);
    item.propriedadeNome ??= nameOf("propriedades", item.propriedadeId);
  }
  if (collection === "gestacoes") {
    const coverage = database.coberturas.find((entry) => Number(entry.id) === Number(item.coberturaId));
    item.doadoraId ??= coverage?.doadoraAnimalId ?? coverage?.doadoraId ?? null;
    item.doadoraNome ??= nameOf("animais", item.doadoraId);
    item.animalNome ??= item.doadoraNome;
    item.coberturaDataHora ??= coverage?.dataHora ?? null;
    item.status ??= item.resultado === "PRENHE" ? "EM_ANDAMENTO" : "FINALIZADA";
  }
  if (collection === "partos") {
    const gestation = database.gestacoes.find((entry) => Number(entry.id) === Number(item.gestacaoId));
    item.propriedadeNome ??= nameOf("propriedades", item.propriedadeId);
    item.doadoraNome ??= nameOf("animais", gestation?.doadoraId);
    item.animalNome ??= item.doadoraNome;
    item.potros ??= [];
    item.quantidadePotros ??= item.potros.length;
  }
  if (collection === "checkups") item.gestacaoId ??= item.gestacaoId;
  if (collection === "medicacoes") {
    const supply = database.insumos.find((entry) => Number(entry.id) === Number(item.insumoId));
    item.insumoNome ??= supply?.nome ?? null;
    item.insumoNomeComercial ??= supply?.nomeComercial ?? null;
    item.nomeComercial ??= item.insumoNomeComercial;
  }
  return item;
}

function filterRows(collection, rows, params) {
  let result = rows.map((row) => enrich(collection, row));
  const exactKeys = [
    "categoria", "status", "propriedadeId", "tipoAtendimento", "resultado", "gestacaoId", "coberturaId",
    "tipoPropriedade", "ativo", "animalId", "atendimentoId", "doadoraId", "produtorId",
  ];
  for (const key of exactKeys) {
    if (params.has(key)) {
      const expected = params.get(key);
      result = result.filter((row) => {
        const aliases = {
          doadoraId: ["doadoraId", "doadoraAnimalId"],
          produtorId: ["produtorId", "produtorAnimalId"],
          tipoPropriedade: ["tipoPropriedade", "tipo_propriedade"],
        }[key] ?? [key];
        return aliases.some((alias) => String(row[alias] ?? "") === expected);
      });
    }
  }
  if (params.has("idPropriedade")) {
    const propertyId = params.get("idPropriedade");
    result = result.filter((row) => String(row.propriedadeId ?? "") === propertyId);
  }
  for (const key of ["nome", "cidade", "estado", "tipoProcedimento", "edemaUterino", "corpoLuteo"]) {
    const value = params.get(key);
    if (value) result = result.filter((row) => String(row[key] ?? "").toLocaleLowerCase("pt-BR").includes(value.toLocaleLowerCase("pt-BR")));
  }
  const start = params.get("dataInicio");
  const end = params.get("dataFim");
  if (start || end) {
    result = result.filter((row) => {
      const date = String(row.dataHora ?? row.dataDiagnosticoInicial ?? "").slice(0, 10);
      return (!start || date >= start) && (!end || date <= end);
    });
  }
  const sort = params.get("sort");
  if (sort) {
    const [field, direction] = sort.split(",");
    result.sort((a, b) => String(a[field] ?? "").localeCompare(String(b[field] ?? ""), "pt-BR", { numeric: true }) * (direction?.toLowerCase() === "desc" ? -1 : 1));
  } else result.sort((a, b) => Number(b.id) - Number(a.id));
  const page = Math.max(0, Number(params.get("page") || 0));
  const size = Math.min(100, Math.max(1, Number(params.get("size") || 100)));
  const totalElements = result.length;
  const content = result.slice(page * size, (page + 1) * size);
  return { content, number: page, size, totalElements, totalPages: Math.ceil(totalElements / size), first: page === 0, last: (page + 1) * size >= totalElements };
}

function requireSession(request) {
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, "");
  const session = token && sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (token) sessions.delete(token);
    throw Object.assign(new Error("Sessão inválida ou expirada. Faça login novamente."), { status: 401 });
  }
  return session.user;
}

function createRecord(collection, payload) {
  const record = { ...payload, id: nextId(collection) };
  if (collection === "propriedades") {
    record.tipoPropriedade ??= record.tipo_propriedade ?? "Haras";
    record.celular ??= record.telefone ?? null;
    record.ativo ??= true;
  }
  if (collection === "gestacoes") {
    const coverage = database.coberturas.find((entry) => Number(entry.id) === Number(record.coberturaId));
    record.doadoraId ??= coverage?.doadoraAnimalId ?? coverage?.doadoraId ?? null;
    record.status ??= record.resultado === "PRENHE" ? "EM_ANDAMENTO" : "FINALIZADA";
  }
  if (collection === "partos") record.potros = [];
  database[collection].push(record);
  saveDatabase();
  return enrich(collection, record);
}

function updateRecord(collection, id, payload) {
  const index = database[collection].findIndex((row) => Number(row.id) === Number(id));
  if (index < 0) throw Object.assign(new Error("Registro não encontrado."), { status: 404 });
  database[collection][index] = { ...database[collection][index], ...payload, id: Number(id) };
  if (collection === "propriedades") {
    database[collection][index].tipoPropriedade ??= database[collection][index].tipo_propriedade;
    database[collection][index].celular ??= database[collection][index].telefone;
  }
  if (collection === "gestacoes" && payload.resultado) database[collection][index].status = payload.resultado === "PRENHE" ? "EM_ANDAMENTO" : "FINALIZADA";
  saveDatabase();
  return enrich(collection, database[collection][index]);
}

function findRecord(collection, id) {
  const row = database[collection].find((item) => Number(item.id) === Number(id));
  if (!row) throw Object.assign(new Error("Registro não encontrado."), { status: 404 });
  return enrich(collection, row);
}

function listCollection(collection, params) {
  return filterRows(collection, database[collection], params);
}

const resourceRoutes = new Map([
  ["propriedades", "propriedades"], ["animais", "animais"], ["exames-reprodutivos", "examesReprodutivos"],
  ["coberturas", "coberturas"], ["gestacoes", "gestacoes"], ["checkups-gestacionais", "checkups"],
  ["partos", "partos"], ["atendimentos", "atendimentos"], ["insumos", "insumos"], ["racas", "racas"],
]);

async function handleRequest(request, response) {
  if (request.method === "OPTIONS") return send(response, 204);
  const url = new URL(request.url, `http://${request.headers.host || `${host}:${port}`}`);
  const path = url.pathname.replace(/\/$/, "") || "/";
  const method = request.method || "GET";
  try {
    if (method === "GET" && path === "/health") return send(response, 200, { status: "ok", service: "EquiManejo API" });

    if (method === "POST" && path === "/auth/login") {
      const { email, password } = await readBody(request);
      if (!email || !password) return send(response, 400, { message: "Informe e-mail e senha." });
      const user = database.users.find((entry) => entry.email === String(email).trim().toLowerCase());
      const attemptedHash = scryptSync(String(password), user?.salt ?? "equimanejo-invalid-salt", 64);
      const valid = user && timingSafeEqual(attemptedHash, Buffer.from(user.hash, "hex"));
      if (!valid) return send(response, 401, { message: "E-mail ou senha inválidos." });
      const token = randomBytes(32).toString("base64url");
      sessions.set(token, { user: { id: user.id, nome: user.nome, email: user.email }, expiresAt: Date.now() + tokenLifetimeMs });
      return send(response, 200, { token, tokenType: "Bearer", id: user.id, veterinarioId: user.id, nome: user.nome });
    }

    if (method === "GET" && path === "/auth/me") {
      const user = requireSession(request);
      return send(response, 200, user);
    }

    if (!path.startsWith("/api/v1/")) return send(response, 404, { message: "Rota não encontrada." });
    requireSession(request);
    const segments = path.split("/").filter(Boolean).slice(2);

    if (segments[0] === "dashboard" && method === "GET") {
      const activeHorses = database.animais.filter((animal) => animal.status === "ATIVO" || animal.status === "ativo");
      const mares = activeHorses.filter((animal) => ["EGUA", "Egua"].includes(animal.categoria));
      const pregnant = database.gestacoes.filter((gestation) => gestation.resultado === "PRENHE" && (gestation.status ?? "EM_ANDAMENTO") === "EM_ANDAMENTO");
      return send(response, 200, {
        plantelAtivo: { total: activeHorses.length },
        taxaPrenhez: { prenhes: pregnant.length, totalMatrizes: mares.length },
        alertasEstoque: { total: 0 }, agendaLembretes: [], statusReprodutivoAtual: [],
      });
    }

    // Child records stored under their parent: clinical prescriptions, pregnancy check-ups, and foals.
    const parent = segments[0];
    const parentId = segments[1];
    const child = segments[2];
    if (["atendimentos", "gestacoes", "partos"].includes(parent) && parentId && child) {
      const parentCollection = resourceRoutes.get(parent);
      const parentRecord = findRecord(parentCollection, parentId);
      if (parent === "atendimentos" && child === "medicacoes") {
        const nestedId = segments[3];
        if (method === "GET" && !nestedId) return send(response, 200, listCollection("medicacoes", new URLSearchParams(`atendimentoId=${parentId}`)).content);
        if (method === "POST" && !nestedId) {
          const payload = await readBody(request);
          const record = createRecord("medicacoes", { ...payload, atendimentoId: Number(parentId) });
          return send(response, 201, record);
        }
        if (method === "DELETE" && nestedId) {
          const index = database.medicacoes.findIndex((row) => Number(row.id) === Number(nestedId) && Number(row.atendimentoId) === Number(parentId));
          if (index < 0) throw Object.assign(new Error("Medicação não encontrada."), { status: 404 });
          database.medicacoes.splice(index, 1); saveDatabase();
          return send(response, 204);
        }
      }
      if (parent === "gestacoes" && child === "checkups") {
        const nestedId = segments[3];
        if (method === "GET" && !nestedId) return send(response, 200, listCollection("checkups", new URLSearchParams(`gestacaoId=${parentId}`)).content);
        if (method === "POST" && !nestedId) return send(response, 201, createRecord("checkups", { ...(await readBody(request)), gestacaoId: Number(parentId) }));
        if (method === "PUT" && nestedId) return send(response, 200, updateRecord("checkups", nestedId, await readBody(request)));
      }
      if (parent === "partos" && child === "potros") {
        const nestedId = segments[3];
        parentRecord.potros ??= [];
        if (method === "GET" && !nestedId) return send(response, 200, parentRecord.potros);
        if (method === "POST" && !nestedId) {
          const foal = { ...(await readBody(request)), id: parentRecord.potros.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1 };
          parentRecord.potros.push(foal); saveDatabase(); return send(response, 201, foal);
        }
        if (method === "PUT" && nestedId) {
          const index = parentRecord.potros.findIndex((foal) => Number(foal.id) === Number(nestedId));
          if (index < 0) throw Object.assign(new Error("Potro não encontrado."), { status: 404 });
          parentRecord.potros[index] = { ...parentRecord.potros[index], ...(await readBody(request)), id: Number(nestedId) };
          saveDatabase(); return send(response, 200, parentRecord.potros[index]);
        }
      }
      return send(response, 404, { message: "Rota relacionada não encontrada." });
    }

    if (segments[0] === "gestacoes" && segments[1] && segments[2] === "resultado" && method === "PATCH") {
      return send(response, 200, updateRecord("gestacoes", segments[1], await readBody(request)));
    }

    const collection = resourceRoutes.get(segments[0]);
    if (!collection) return send(response, 404, { message: "Recurso não encontrado." });
    const id = segments[1];
    if (method === "GET" && !id) return send(response, 200, listCollection(collection, url.searchParams));
    if (method === "GET" && id) return send(response, 200, findRecord(collection, id));
    if (method === "POST" && !id) return send(response, 201, createRecord(collection, await readBody(request)));
    if (method === "POST" && collection === "propriedades" && id === "v2") return send(response, 201, createRecord(collection, await readBody(request)));
    if ((method === "PUT" || method === "PATCH") && id) return send(response, 200, updateRecord(collection, id, await readBody(request)));
    return send(response, 405, { message: "Método não permitido." });
  } catch (error) {
    const status = Number(error.status) || 500;
    if (status >= 500) console.error("Erro na API EquiManejo:", error);
    return send(response, status, { message: error.message || "Erro interno do servidor." });
  }
}

const server = createServer((request, response) => { void handleRequest(request, response); });
server.listen(port, host, () => {
  console.log(`EquiManejo API disponível em http://${host}:${port}`);
  if (createdInitialAccount) console.log(`Conta local criada: ${adminEmail} / ${adminPassword}`);
  else console.log(`Conta local já cadastrada: ${database.users[0]?.email ?? "consulte o arquivo de dados"}`);
  console.log(`Dados salvos em: ${dbPath}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
