const http = require("http");
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const PORT = Number(process.env.PORT || 4000);

// Every claim the UI shows, newest first. ?status= narrows it.
async function listClaims(status) {
  const where = status ? "WHERE c.status = $1" : "";
  const args = status ? [status] : [];
  const { rows } = await pool.query(
    `SELECT c.id, c.kind, c.amount_cents, c.currency, c.status, c.note, c.submitted_at,
            p.holder_name, p.country, p.plan
     FROM claims c JOIN policies p ON p.id = c.policy_id
     ${where}
     ORDER BY c.submitted_at DESC`,
    args
  );
  return rows;
}

async function stats() {
  const { rows } = await pool.query(
    `SELECT status, COUNT(*)::int AS count, SUM(amount_cents)::int AS total_cents
     FROM claims GROUP BY status ORDER BY status`
  );
  return rows;
}

async function createClaim(body) {
  const { policy_id, kind, amount_cents, currency, note } = body;
  const { rows } = await pool.query(
    `INSERT INTO claims (policy_id, kind, amount_cents, currency, note)
     VALUES ($1, $2, $3, COALESCE($4, 'EUR'), $5) RETURNING id`,
    [policy_id, kind, amount_cents, currency, note || null]
  );
  return rows[0];
}

async function setStatus(id, status) {
  const { rows } = await pool.query(
    `UPDATE claims SET status = $2 WHERE id = $1 RETURNING id, status`,
    [id, status]
  );
  return rows[0];
}

function send(res, code, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(code, { "content-type": "application/json", "content-length": Buffer.byteLength(body) });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/api/health") {
      return send(res, 200, { ok: true });
    }
    if (req.method === "GET" && url.pathname === "/api/claims") {
      return send(res, 200, await listClaims(url.searchParams.get("status")));
    }
    if (req.method === "GET" && url.pathname === "/api/stats") {
      return send(res, 200, await stats());
    }
    if (req.method === "GET" && url.pathname === "/api/policies") {
      const { rows } = await pool.query("SELECT id, holder_name, country, plan FROM policies ORDER BY id");
      return send(res, 200, rows);
    }
    if (req.method === "POST" && url.pathname === "/api/claims") {
      return send(res, 201, await createClaim(await readBody(req)));
    }
    const decide = url.pathname.match(/^\/api\/claims\/(\d+)\/(approve|reject|pay)$/);
    if (req.method === "POST" && decide) {
      const next = { approve: "approved", reject: "rejected", pay: "paid" }[decide[2]];
      return send(res, 200, await setStatus(Number(decide[1]), next));
    }
    send(res, 404, { error: "not found" });
  } catch (err) {
    console.error(err);
    send(res, 500, { error: String(err.message || err) });
  }
});

server.listen(PORT, () => console.log(`claims api listening on :${PORT}`));
