import sql from "mssql";

import { getSqlServerPool } from "@/lib/sqlserver";

export type HhvRecordInput = {
  recordDate: string;
  recordTime: string;
  tank124hhv: number;
  tank35hhv: number;
};

export type CreateHhvRecordInput = HhvRecordInput & {
  createdByUserId: number;
  createdByName: string;
};

export type HhvRecord = {
  id: number;
  recordDate: string;
  recordTime: string;
  tank124hhv: number;
  tank35hhv: number;
  createdByUserId: number | null;
  createdByName: string;
  createdAt: string | null;
};

export type HhvRecordsSummary = {
  totalRecords: number;
  latestCreatedAt: string | null;
  averageTank124hhv: number | null;
  averageTank35hhv: number | null;
};

type HhvRecordRow = {
  id: number;
  record_date: string;
  record_time: string;
  tank124_hhv: number | string;
  tank35_hhv: number | string;
  created_by_user_id: number | null;
  created_by_name: string;
  created_at: Date | null;
};

type HhvRecordsSummaryRow = {
  total_records: number;
  latest_created_at: Date | null;
  average_tank124_hhv: number | null;
  average_tank35_hhv: number | null;
};

type ListHhvRecordsOptions = {
  search?: string;
  limit?: number;
};

function parseNumericValue(value: number | string | null | undefined) {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsedValue = Number(value);
    return Number.isFinite(parsedValue) ? parsedValue : null;
  }

  return null;
}

function toIsoString(value: Date | null) {
  return value instanceof Date ? value.toISOString() : null;
}

function mapHhvRecordRow(row: HhvRecordRow): HhvRecord {
  return {
    id: row.id,
    recordDate: row.record_date,
    recordTime: row.record_time,
    tank124hhv: parseNumericValue(row.tank124_hhv) ?? 0,
    tank35hhv: parseNumericValue(row.tank35_hhv) ?? 0,
    createdByUserId: row.created_by_user_id,
    createdByName: row.created_by_name,
    createdAt: toIsoString(row.created_at),
  };
}

export async function ensureHhvRecordsSchema() {
  const pool = await getSqlServerPool();

  await pool.request().batch(`
    IF OBJECT_ID(N'dbo.hhv_records', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.hhv_records (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        record_date DATE NOT NULL,
        record_time TIME(0) NOT NULL,
        tank124_hhv DECIMAL(18,4) NOT NULL,
        tank35_hhv DECIMAL(18,4) NOT NULL,
        created_by_user_id INT NULL,
        created_by_name NVARCHAR(150) NOT NULL,
        created_at DATETIMEOFFSET NOT NULL
          CONSTRAINT DF_hhv_records_created_at DEFAULT SYSDATETIMEOFFSET()
      );
    END

    IF NOT EXISTS (
      SELECT 1
      FROM sys.indexes
      WHERE name = 'IX_hhv_records_record_date_time'
        AND object_id = OBJECT_ID(N'dbo.hhv_records')
    )
    BEGIN
      CREATE INDEX IX_hhv_records_record_date_time
      ON dbo.hhv_records (record_date DESC, record_time DESC);
    END
  `);
}

export async function createHhvRecord(input: CreateHhvRecordInput) {
  await ensureHhvRecordsSchema();

  const pool = await getSqlServerPool();

  await pool
    .request()
    .input("recordDate", sql.NVarChar(10), input.recordDate)
    .input("recordTime", sql.NVarChar(5), input.recordTime)
    .input("tank124hhv", sql.Decimal(18, 4), input.tank124hhv)
    .input("tank35hhv", sql.Decimal(18, 4), input.tank35hhv)
    .input("createdByUserId", sql.Int, input.createdByUserId)
    .input("createdByName", sql.NVarChar(150), input.createdByName)
    .query(`
      INSERT INTO dbo.hhv_records (
        record_date,
        record_time,
        tank124_hhv,
        tank35_hhv,
        created_by_user_id,
        created_by_name
      )
      VALUES (
        CONVERT(date, @recordDate, 23),
        CONVERT(time(0), @recordTime),
        @tank124hhv,
        @tank35hhv,
        @createdByUserId,
        @createdByName
      )
    `);
}

export async function getHhvRecordById(id: number) {
  await ensureHhvRecordsSchema();

  const pool = await getSqlServerPool();
  const result = await pool.request().input("id", sql.Int, id).query<HhvRecordRow>(`
      SELECT TOP (1)
        id,
        CONVERT(varchar(10), record_date, 23) AS record_date,
        LEFT(CONVERT(varchar(8), record_time, 108), 5) AS record_time,
        tank124_hhv,
        tank35_hhv,
        created_by_user_id,
        created_by_name,
        CAST(created_at AS datetimeoffset) AS created_at
      FROM dbo.hhv_records
      WHERE id = @id
    `);

  const row = result.recordset[0];

  return row ? mapHhvRecordRow(row) : null;
}

export async function updateHhvRecord(id: number, input: HhvRecordInput) {
  await ensureHhvRecordsSchema();

  const pool = await getSqlServerPool();
  const result = await pool
    .request()
    .input("id", sql.Int, id)
    .input("recordDate", sql.NVarChar(10), input.recordDate)
    .input("recordTime", sql.NVarChar(5), input.recordTime)
    .input("tank124hhv", sql.Decimal(18, 4), input.tank124hhv)
    .input("tank35hhv", sql.Decimal(18, 4), input.tank35hhv)
    .query(`
      UPDATE dbo.hhv_records
      SET
        record_date = CONVERT(date, @recordDate, 23),
        record_time = CONVERT(time(0), @recordTime),
        tank124_hhv = @tank124hhv,
        tank35_hhv = @tank35hhv
      WHERE id = @id
    `);

  return (result.rowsAffected[0] ?? 0) > 0;
}

export async function deleteHhvRecord(id: number) {
  await ensureHhvRecordsSchema();

  const pool = await getSqlServerPool();
  const result = await pool.request().input("id", sql.Int, id).query(`
      DELETE FROM dbo.hhv_records
      WHERE id = @id
    `);

  return (result.rowsAffected[0] ?? 0) > 0;
}

export async function listHhvRecords(options: ListHhvRecordsOptions = {}) {
  await ensureHhvRecordsSchema();

  const pool = await getSqlServerPool();
  const normalizedSearch = options.search?.trim() ?? "";
  const limit = Math.min(Math.max(options.limit ?? 100, 1), 500);
  const result = await pool
    .request()
    .input("limit", sql.Int, limit)
    .input("search", sql.NVarChar(150), normalizedSearch)
    .query<HhvRecordRow>(`
      SELECT TOP (@limit)
        id,
        CONVERT(varchar(10), record_date, 23) AS record_date,
        LEFT(CONVERT(varchar(8), record_time, 108), 5) AS record_time,
        tank124_hhv,
        tank35_hhv,
        created_by_user_id,
        created_by_name,
        CAST(created_at AS datetimeoffset) AS created_at
      FROM dbo.hhv_records
      WHERE
        @search = ''
        OR created_by_name LIKE '%' + @search + '%'
        OR CONVERT(varchar(10), record_date, 23) LIKE '%' + @search + '%'
      ORDER BY record_date DESC, record_time DESC, id DESC
    `);

  return result.recordset.map(mapHhvRecordRow);
}

export async function getHhvRecordsSummary() {
  await ensureHhvRecordsSchema();

  const pool = await getSqlServerPool();
  const result = await pool.request().query<HhvRecordsSummaryRow>(`
    SELECT
      COUNT(*) AS total_records,
      MAX(CAST(created_at AS datetimeoffset)) AS latest_created_at,
      AVG(CAST(tank124_hhv AS float)) AS average_tank124_hhv,
      AVG(CAST(tank35_hhv AS float)) AS average_tank35_hhv
    FROM dbo.hhv_records
  `);
  const row = result.recordset[0];

  return {
    totalRecords: row?.total_records ?? 0,
    latestCreatedAt: toIsoString(row?.latest_created_at ?? null),
    averageTank124hhv: row?.average_tank124_hhv ?? null,
    averageTank35hhv: row?.average_tank35_hhv ?? null,
  } satisfies HhvRecordsSummary;
}
