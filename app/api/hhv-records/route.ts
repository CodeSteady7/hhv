import { NextResponse } from "next/server";

import { isValidHhvApiToken } from "@/lib/api-token";
import { getHhvRecordsSummary, listHhvRecords } from "@/lib/hhv-records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseLimit(value: string | null) {
  if (!value) {
    return 100;
  }

  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return null;
  }

  return Math.min(parsedValue, 500);
}

export async function GET(request: Request) {
  const isDevelopment = process.env.NODE_ENV !== "production";
  const { searchParams } = new URL(request.url);
  const limit = parseLimit(searchParams.get("limit"));
  const search = searchParams.get("q")?.trim() ?? "";

  if (!isValidHhvApiToken(request)) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Unauthorized. Gunakan header Authorization: Bearer <token> atau x-api-token.",
      },
      {
        status: 401,
      },
    );
  }

  if (limit === null) {
    return NextResponse.json(
      {
        success: false,
        error: "Parameter limit harus berupa bilangan bulat positif.",
      },
      {
        status: 400,
      },
    );
  }

  try {
    const [records, summary] = await Promise.all([
      listHhvRecords({ limit, search }),
      getHhvRecordsSummary(),
    ]);

    return NextResponse.json({
      success: true,
      filters: {
        q: search || null,
        limit,
      },
      meta: {
        returned: records.length,
        requestedAt: new Date().toISOString(),
      },
      summary,
      data: records,
    });
  } catch (error) {
    console.error("HHV records API failed.", error);

    const message =
      error instanceof Error ? error.message : "Gagal mengambil data HHV records.";

    return NextResponse.json(
      {
        success: false,
        error: isDevelopment ? message : "Failed to fetch HHV records.",
      },
      {
        status: 500,
      },
    );
  }
}
