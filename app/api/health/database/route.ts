import { NextResponse } from "next/server";

import { getSqlServerPool } from "@/lib/sqlserver";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type DatabaseHealthRow = {
  database_name: string;
  server_name: string | null;
  server_time: Date;
};

export async function GET() {
  const isDevelopment = process.env.NODE_ENV !== "production";

  try {
    const pool = await getSqlServerPool();
    const result = await pool.request().query<DatabaseHealthRow>(`
      SELECT
        DB_NAME() AS database_name,
        CAST(SERVERPROPERTY('ServerName') AS nvarchar(128)) AS server_name,
        SYSDATETIMEOFFSET() AS server_time
    `);
    const row = result.recordset[0];

    return NextResponse.json({
      connected: true,
      database: row?.database_name ?? null,
      ...(isDevelopment
        ? {
            server: row?.server_name ?? null,
            serverTime:
              row?.server_time instanceof Date
                ? row.server_time.toISOString()
                : null,
          }
        : {}),
    });
  } catch (error) {
    console.error("SQL Server health check failed.", error);

    const message =
      error instanceof Error ? error.message : "Gagal terhubung ke SQL Server.";

    return NextResponse.json(
      {
        connected: false,
        error: isDevelopment ? message : "Database connection check failed.",
      },
      {
        status: 500,
      },
    );
  }
}
