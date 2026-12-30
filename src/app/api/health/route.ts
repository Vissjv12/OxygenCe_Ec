import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { obtenerDb } from "@/core/db";

export const dynamic = "force-dynamic";

/**
 * Healthcheck liviano para Railway / Docker / balanceadores (sin exponer secretos ni versiones).
 */
export async function GET() {
  try {
    if (process.env.DATABASE_URL) {
      const db = obtenerDb();
      await db.execute(sql`SELECT 1`);
    }
    return NextResponse.json(
      { status: "ok", timestamp: new Date().toISOString() },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { status: "degraded" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
