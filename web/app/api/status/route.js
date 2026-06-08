import pg from "pg";

export const dynamic = "force-dynamic";

const { Pool } = pg;

let pool;

function getPool() {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false },
    });
  }

  return pool;
}

export async function GET() {
  const database = getPool();

  if (!database) {
    return Response.json({ status: "unknown", label: "Status unavailable" });
  }

  try {
    const result = await database.query(
      "select data, updated_at from bot_status where service = 'discord-worker'",
    );

    if (!result.rows.length) {
      return Response.json({ status: "offline", label: "Bot not reporting yet" });
    }

    const updatedAt = new Date(result.rows[0].updated_at).getTime();
    const online = Date.now() - updatedAt < 90_000;

    return Response.json({
      status: online ? "online" : "offline",
      label: online ? "Bot online" : "Bot stale/offline",
      updatedAt,
      data: result.rows[0].data,
    });
  } catch {
    return Response.json({ status: "unknown", label: "Status unavailable" });
  }
}

